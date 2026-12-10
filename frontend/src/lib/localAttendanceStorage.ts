import type {
  AttendancePersonRole,
  AttendanceRecord,
  AttendanceStatus,
} from './attendanceApi'

const storageKey = (employeeCode: string, personRole: AttendancePersonRole) =>
  `hrms.manual-attendance.v1:${personRole}:${employeeCode}`

const isAttendanceStatus = (value: unknown): value is AttendanceStatus =>
  typeof value === 'string' &&
  ['present', 'absent', 'late', 'half_day', 'leave', 'on_break', 'on_call'].some(
    (status) => status === value,
  )

const isAttendanceRecord = (value: unknown): value is AttendanceRecord => {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record._id === 'string' &&
    typeof record.employeeCode === 'string' &&
    (record.personRole === 'employee' ||
      record.personRole === 'manager' ||
      record.personRole === 'hr_admin') &&
    typeof record.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
    isAttendanceStatus(record.status) &&
    (record.checkIn === null || typeof record.checkIn === 'string') &&
    (record.checkOut === null || typeof record.checkOut === 'string') &&
    typeof record.breakMinutes === 'number' &&
    typeof record.workingMinutes === 'number' &&
    typeof record.overtimeMinutes === 'number' &&
    typeof record.manualOverride === 'boolean' &&
    (record.manualOvertime === undefined ||
      record.manualOvertime === null ||
      typeof record.manualOvertime === 'boolean')
  )
}

export function readLocalAttendanceRecords(
  employeeCode: string,
  personRole: AttendancePersonRole,
): Record<string, AttendanceRecord> {
  const rawRecords = window.localStorage.getItem(storageKey(employeeCode, personRole))
  if (rawRecords === null) return {}

  let parsedRecords: unknown
  try {
    parsedRecords = JSON.parse(rawRecords)
  } catch {
    throw new Error('Locally saved attendance data is invalid.')
  }
  if (typeof parsedRecords !== 'object' || parsedRecords === null || Array.isArray(parsedRecords)) {
    throw new Error('Locally saved attendance data is invalid.')
  }

  const records: Record<string, AttendanceRecord> = {}
  for (const [date, candidate] of Object.entries(parsedRecords)) {
    if (
      !isAttendanceRecord(candidate) ||
      candidate.date !== date ||
      candidate.employeeCode !== employeeCode ||
      candidate.personRole !== personRole
    ) {
      throw new Error('Locally saved attendance data is invalid.')
    }
    records[date] = candidate
  }
  return records
}

export function writeLocalAttendanceRecord(record: AttendanceRecord) {
  const records = readLocalAttendanceRecords(record.employeeCode, record.personRole)
  records[record.date] = record
  window.localStorage.setItem(
    storageKey(record.employeeCode, record.personRole),
    JSON.stringify(records),
  )
}
