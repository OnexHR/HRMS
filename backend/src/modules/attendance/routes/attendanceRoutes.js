import express from 'express'
import mongoose from 'mongoose'
import {
  ATTENDANCE_TIMEZONE,
  STANDARD_DAY_MINUTES,
  computeDayStatus,
  kolkataDateKey,
  kolkataMinutesOfDay,
  liveStatusFor,
  minutesBetween,
} from '@hrms/shared'
import { requireAuth, requireRoles } from '../../../middleware/requireAuth.js'
import { AttendanceRecord } from '../models/AttendanceRecord.js'

const router = express.Router()
const manualStatuses = new Set(['present', 'late', 'absent', 'half_day', 'leave'])
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function fail(res, status, code, message) {
  return res.status(status).json({ success: false, error: { code, message } })
}

function validDateKey(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isDatabaseReady(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return fail(
      res,
      503,
      'DATABASE_UNAVAILABLE',
      'Attendance storage is unavailable. Try again later.',
    )
  }
  return next()
}

function handleErrors(operation, fallback) {
  return async (req, res) => {
    try {
      await operation(req, res)
    } catch (error) {
      console.error(`Attendance ${fallback}:`, error)
      if (!res.headersSent) fail(res, 500, 'ATTENDANCE_ERROR', fallback)
    }
  }
}

function recordFilter(organizationId, employeeCode, personRole, date) {
  return { organizationId, employeeCode, personRole, date }
}

async function findOrCreateRecord(organizationId, employeeCode, personRole, date) {
  const filter = recordFilter(organizationId, employeeCode, personRole, date)
  try {
    return await AttendanceRecord.findOneAndUpdate(
      filter,
      { $setOnInsert: filter },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    )
  } catch (error) {
    if (error?.code === 11000) return AttendanceRecord.findOne(filter)
    throw error
  }
}

function activeSession(record) {
  const latest = record?.sessions?.[record.sessions.length - 1]
  return latest && !latest.checkOut ? latest : null
}

function activeBreak(record) {
  const latest = record?.breaks?.[record.breaks.length - 1]
  return latest && !latest.end ? latest : null
}

function updateTotals(record, now = new Date()) {
  const grossMinutes = record.sessions.reduce(
    (total, session) => total + minutesBetween(session.checkIn, session.checkOut ?? now),
    0,
  )
  const breakMinutes = record.breaks.reduce(
    (total, entry) => total + minutesBetween(entry.start, entry.end ?? now),
    0,
  )
  record.breakMinutes = Math.min(grossMinutes, breakMinutes)
  record.workingMinutes = Math.max(0, grossMinutes - record.breakMinutes)
  record.overtimeMinutes = Math.max(0, record.workingMinutes - STANDARD_DAY_MINUTES)
}

function attendanceToday(record, date) {
  if (!record) {
    return {
      date,
      status: 'absent',
      checkIn: null,
      checkOut: null,
      isCheckedIn: false,
      isOnBreak: false,
      breakStart: null,
      breakMinutes: 0,
      workingMinutes: 0,
      overtimeMinutes: 0,
      sessions: [],
      breaks: [],
    }
  }

  const openBreak = activeBreak(record)
  return {
    date,
    status: openBreak ? 'on_break' : record.status,
    checkIn: record.checkIn,
    checkOut: record.checkOut,
    isCheckedIn: Boolean(activeSession(record)),
    isOnBreak: Boolean(openBreak),
    breakStart: openBreak?.start ?? null,
    breakMinutes: record.breakMinutes,
    workingMinutes: record.workingMinutes,
    overtimeMinutes: record.overtimeMinutes,
    sessions: record.sessions,
    breaks: record.breaks,
  }
}

function employeeCodeFor(req, res) {
  if (!req.auth.employeeCode) {
    fail(res, 403, 'EMPLOYEE_ID_REQUIRED', 'This account is not linked to an employee code.')
    return null
  }
  return req.auth.employeeCode
}

function monthRange(yearValue, monthValue) {
  if (!/^\d{4}$/.test(String(yearValue)) || !/^\d{1,2}$/.test(String(monthValue))) return null
  const year = Number(yearValue)
  const month = Number(monthValue)
  if (!Number.isInteger(year) || year < 2000 || year > 2100 || month < 1 || month > 12) return null
  const prefix = `${year}-${String(month).padStart(2, '0')}`
  const lastDay = new Date(year, month, 0).getDate()
  return { from: `${prefix}-01`, to: `${prefix}-${String(lastDay).padStart(2, '0')}` }
}

function personRoleFor(req) {
  return req.auth.role === 'manager' ? 'manager' : 'employee'
}

router.use(requireAuth)

router.get(
  '/today',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const date = kolkataDateKey(new Date(), ATTENDANCE_TIMEZONE)
    const record = await AttendanceRecord.findOne(
      recordFilter(req.auth.organizationId, employeeCode, personRoleFor(req), date),
    )
    return res.json({ success: true, data: { attendance: attendanceToday(record, date) } })
  }, 'could not load today'),
)

router.get(
  '/month',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const range = monthRange(req.query.year, req.query.month)
    if (!range) return fail(res, 400, 'INVALID_MONTH', 'A valid year and month are required.')
    const records = await AttendanceRecord.find({
      organizationId: req.auth.organizationId,
      employeeCode,
      personRole: personRoleFor(req),
      date: { $gte: range.from, $lte: range.to },
    })
      .sort({ date: 1 })
      .lean()
    const summary = records.reduce(
      (result, record) => {
        if (['present', 'on_call'].includes(record.status)) result.presentDays += 1
        if (record.status === 'absent') result.absentDays += 1
        if (record.status === 'late') result.lateDays += 1
        if (record.status === 'half_day') result.halfDays += 1
        if (record.status === 'leave') result.leaveDays += 1
        result.totalWorkingMinutes += record.workingMinutes
        result.totalOvertimeMinutes += record.overtimeMinutes
        return result
      },
      {
        presentDays: 0,
        absentDays: 0,
        lateDays: 0,
        halfDays: 0,
        leaveDays: 0,
        totalWorkingMinutes: 0,
        totalOvertimeMinutes: 0,
      },
    )
    return res.json({
      success: true,
      data: {
        year: Number(req.query.year),
        month: Number(req.query.month),
        days: records,
        summary,
      },
    })
  }, 'could not load the attendance month'),
)

router.post(
  '/check-in',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const now = new Date()
    const date = kolkataDateKey(now, ATTENDANCE_TIMEZONE)
    const record = await findOrCreateRecord(
      req.auth.organizationId,
      employeeCode,
      personRoleFor(req),
      date,
    )
    if (activeSession(record))
      return fail(res, 409, 'ALREADY_CHECKED_IN', 'You are already checked in.')

    record.sessions.push({ checkIn: now, checkOut: null })
    if (!record.checkIn) record.checkIn = now
    record.checkOut = null
    updateTotals(record, now)
    if (!record.manualOverride) {
      record.status =
        liveStatusFor({
          isOpen: true,
          onBreak: Boolean(activeBreak(record)),
          checkInMin: kolkataMinutesOfDay(now, ATTENDANCE_TIMEZONE),
        }) ?? 'present'
    }
    await record.save()
    return res.json({ success: true, data: { attendance: attendanceToday(record, date) } })
  }, 'could not check in'),
)

router.post(
  '/check-out',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const now = new Date()
    const date = kolkataDateKey(now, ATTENDANCE_TIMEZONE)
    const record = await AttendanceRecord.findOne(
      recordFilter(req.auth.organizationId, employeeCode, personRoleFor(req), date),
    )
    if (!record || !activeSession(record))
      return fail(res, 409, 'NOT_CHECKED_IN', 'Check in before checking out.')

    activeSession(record).checkOut = now
    record.checkOut = now
    updateTotals(record, now)
    if (!record.manualOverride) {
      record.status = computeDayStatus({
        hasCheckIn: true,
        checkInMin: kolkataMinutesOfDay(record.sessions[0].checkIn, ATTENDANCE_TIMEZONE),
        checkOutMin: kolkataMinutesOfDay(now, ATTENDANCE_TIMEZONE),
        hasLeave: false,
      })
    }
    await record.save()
    return res.json({ success: true, data: { attendance: attendanceToday(record, date) } })
  }, 'could not check out'),
)

router.post(
  '/break/start',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const now = new Date()
    const date = kolkataDateKey(now, ATTENDANCE_TIMEZONE)
    const record = await AttendanceRecord.findOne(
      recordFilter(req.auth.organizationId, employeeCode, personRoleFor(req), date),
    )
    if (!record || !activeSession(record))
      return fail(res, 409, 'NOT_CHECKED_IN', 'Check in before starting a break.')
    if (activeBreak(record))
      return fail(res, 409, 'BREAK_ALREADY_STARTED', 'A break is already in progress.')

    record.breaks.push({ start: now, end: null })
    updateTotals(record, now)
    await record.save()
    return res.json({ success: true, data: { attendance: attendanceToday(record, date) } })
  }, 'could not start the break'),
)

router.post(
  '/break/end',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const now = new Date()
    const date = kolkataDateKey(now, ATTENDANCE_TIMEZONE)
    const record = await AttendanceRecord.findOne(
      recordFilter(req.auth.organizationId, employeeCode, personRoleFor(req), date),
    )
    if (!record || !activeBreak(record))
      return fail(res, 409, 'NO_ACTIVE_BREAK', 'There is no active break to end.')

    activeBreak(record).end = now
    updateTotals(record, now)
    await record.save()
    return res.json({ success: true, data: { attendance: attendanceToday(record, date) } })
  }, 'could not end the break'),
)

router.get(
  '/admin/records',
  requireRoles('admin'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const { date, month, employeeCode, personRole } = req.query
    const filter = { organizationId: req.auth.organizationId }
    if (date !== undefined) {
      if (!validDateKey(date)) return fail(res, 400, 'INVALID_DATE', 'A valid date is required.')
      filter.date = date
    } else if (month !== undefined) {
      const [year, monthNumber] = String(month).split('-')
      const range = monthRange(year, monthNumber)
      if (!range || String(month).length !== 7)
        return fail(res, 400, 'INVALID_MONTH', 'A valid month is required.')
      filter.date = { $gte: range.from, $lte: range.to }
    } else {
      return fail(res, 400, 'DATE_REQUIRED', 'Choose a date or month to load attendance records.')
    }
    if (employeeCode !== undefined) {
      if (typeof employeeCode !== 'string' || !employeeCode.trim() || employeeCode.length > 64) {
        return fail(res, 400, 'INVALID_EMPLOYEE', 'A valid employee code is required.')
      }
      filter.employeeCode = employeeCode.trim()
    }
    if (personRole !== undefined) {
      if (!['employee', 'manager'].includes(personRole)) {
        return fail(res, 400, 'INVALID_PERSON_ROLE', 'Person role must be employee or manager.')
      }
      filter.personRole = personRole
    }
    const records = await AttendanceRecord.find(filter).sort({ date: 1, employeeCode: 1 }).lean()
    return res.json({ success: true, data: { records } })
  }, 'could not load attendance records'),
)

router.post(
  '/admin/manual',
  requireRoles('admin'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const { employeeCode, personRole, date, status, overtime, note } = req.body ?? {}
    if (typeof employeeCode !== 'string' || !employeeCode.trim() || employeeCode.length > 64) {
      return fail(res, 400, 'INVALID_EMPLOYEE', 'Choose a valid employee or manager.')
    }
    if (!['employee', 'manager'].includes(personRole)) {
      return fail(
        res,
        400,
        'INVALID_PERSON_ROLE',
        'Choose whether this person is an employee or manager.',
      )
    }
    if (!validDateKey(date))
      return fail(res, 400, 'INVALID_DATE', 'Choose a valid attendance date.')
    if (!manualStatuses.has(status)) {
      return fail(res, 400, 'INVALID_STATUS', 'Choose a valid attendance type.')
    }
    if (overtime !== undefined && typeof overtime !== 'boolean') {
      return fail(res, 400, 'INVALID_OVERTIME', 'Overtime must be true or false.')
    }
    if (note !== undefined && (typeof note !== 'string' || note.length > 200)) {
      return fail(res, 400, 'INVALID_NOTE', 'Note must be 200 characters or fewer.')
    }

    const record = await findOrCreateRecord(
      req.auth.organizationId,
      employeeCode.trim(),
      personRole,
      date,
    )
    record.status = status
    record.manualOverride = true
    record.manualOvertime = overtime === true
    record.manualUpdatedAt = new Date()
    record.manualNotificationReadAt = null
    record.markedBy = req.auth.userId
    if (note !== undefined) record.note = note.trim()
    await record.save()
    return res.json({ success: true, data: { record } })
  }, 'could not save the manual attendance update'),
)

router.get(
  '/notifications',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    const records = await AttendanceRecord.find({
      organizationId: req.auth.organizationId,
      employeeCode,
      personRole: personRoleFor(req),
      manualOverride: true,
    })
      .sort({ manualUpdatedAt: -1 })
      .limit(30)
      .lean()
    return res.json({
      success: true,
      data: {
        notifications: records.map((record) => ({
          id: String(record._id),
          date: record.date,
          status: record.status,
          note: record.note,
          updatedAt: record.manualUpdatedAt,
          unread: !record.manualNotificationReadAt,
        })),
      },
    })
  }, 'could not load attendance notifications'),
)

router.post(
  '/notifications/read',
  requireRoles('employee', 'manager'),
  isDatabaseReady,
  handleErrors(async (req, res) => {
    const employeeCode = employeeCodeFor(req, res)
    if (!employeeCode) return
    await AttendanceRecord.updateMany(
      {
        organizationId: req.auth.organizationId,
        employeeCode,
        personRole: personRoleFor(req),
        manualOverride: true,
        manualNotificationReadAt: null,
      },
      { $set: { manualNotificationReadAt: new Date() } },
    )
    return res.json({ success: true, data: { markedRead: true } })
  }, 'could not mark attendance notifications as read'),
)

export default router
