import React from 'react'
import { AlarmClock, CalendarDays, ChevronLeft, ChevronRight, Timer } from 'lucide-react'
import { ATTENDANCE_TIMEZONE, SHIFT_START_MINUTES } from '@hrms/shared'
import attendanceApi, {
  attendanceErrorMessage,
  isAttendanceStorageUnavailable,
  type AttendanceRecord,
  type AttendanceDirectoryPerson,
} from '../../../lib/attendanceApi'
import { readLocalAttendanceRecords } from '../../../lib/localAttendanceStorage'
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from '../directoryData'

const defaultDirectoryPeople: AttendanceDirectoryPerson[] = [
  ...INITIAL_EMPLOYEES.map((person) => ({
    employeeCode: person.employeeCode,
    name: person.name,
    department: person.department,
    role: 'employee' as const,
  })),
  ...INITIAL_MANAGERS.map((person) => ({
    employeeCode: person.employeeCode,
    name: person.name,
    department: person.department,
    role: 'manager' as const,
  })),
]

const dateKey = (year: number, month: number, day: number) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const readAllLocalRecords = (people: AttendanceDirectoryPerson[]) =>
  people.flatMap((person) =>
    Object.values(readLocalAttendanceRecords(person.employeeCode, person.role)),
  )

const recordIdentity = (record: AttendanceRecord) =>
  `${record.personRole}:${record.employeeCode}:${record.date}`

const mergeRecords = (...groups: AttendanceRecord[][]) => {
  const records = new Map<string, AttendanceRecord>()
  for (const group of groups) {
    for (const record of group) records.set(recordIdentity(record), record)
  }
  return Array.from(records.values())
}

const hasOvertime = (record: AttendanceRecord) =>
  record.manualOvertime ?? record.overtimeMinutes > 0

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`
}

const formatTime = (value: string | null) => {
  if (!value) return 'Time not recorded'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: ATTENDANCE_TIMEZONE,
  }).format(date)
}

const getLateMinutes = (value: string | null) => {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: ATTENDANCE_TIMEZONE,
  }).formatToParts(date)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value)
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null
  return Math.max(0, hour * 60 + minute - SHIFT_START_MINUTES)
}

type LateArrivalsProps = {
  people?: AttendanceDirectoryPerson[]
  initialRecords?: AttendanceRecord[]
  localOnly?: boolean
  initialDate?: string
}

const LateArrivals: React.FC<LateArrivalsProps> = ({
  people: providedPeople,
  initialRecords = [],
  localOnly = false,
  initialDate,
}) => {
  const directoryPeople = providedPeople ?? defaultDirectoryPeople
  const directoryByKey = new Map(
    directoryPeople.map((person) => [`${person.role}:${person.employeeCode}`, person]),
  )
  const today = new Date()
  const parsedInitialDate = initialDate ? new Date(`${initialDate}T00:00:00`) : today
  const startingDate = Number.isNaN(parsedInitialDate.getTime()) ? today : parsedInitialDate
  const [currentMonth, setCurrentMonth] = React.useState(
    () => new Date(startingDate.getFullYear(), startingDate.getMonth(), 1),
  )
  const [selectedDate, setSelectedDate] = React.useState(() =>
    dateKey(startingDate.getFullYear(), startingDate.getMonth(), startingDate.getDate()),
  )
  const [records, setRecords] = React.useState<AttendanceRecord[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loadError, setLoadError] = React.useState('')

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(currentMonth)
  const selectedDateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: ATTENDANCE_TIMEZONE,
  }).format(new Date(`${selectedDate}T00:00:00`))
  const firstWeekday = currentMonth.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const calendarDays = Array.from(
    { length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 },
    (_, index) => {
      const day = index - firstWeekday + 1
      return day > 0 && day <= daysInMonth ? day : null
    },
  )

  React.useEffect(() => {
    let active = true
    const loadRecords = async () => {
      setLoading(true)
      setLoadError('')
      const seededRecords = initialRecords.filter((record) => record.date.startsWith(`${monthKey}-`))
      try {
        if (localOnly) {
          const localRecords = readAllLocalRecords(directoryPeople).filter((record) =>
            record.date.startsWith(`${monthKey}-`),
          )
          if (active) setRecords(mergeRecords(seededRecords, localRecords))
          return
        }
        const response = await attendanceApi.get<{ data: { records: AttendanceRecord[] } }>(
          '/attendance/admin/records',
          { params: { month: monthKey } },
        )
        let localRecords: AttendanceRecord[] = []
        let localReadError = ''
        try {
          localRecords = readAllLocalRecords(directoryPeople)
        } catch (storageError: unknown) {
          localReadError =
            storageError instanceof Error
              ? storageError.message
              : 'Could not read locally saved attendance.'
        }
        if (active) {
          setRecords(
            mergeRecords(
              seededRecords,
              localRecords.filter((record) => record.date.startsWith(`${monthKey}-`)),
              response.data.data.records,
            ),
          )
          setLoadError(localReadError)
        }
      } catch (requestError: unknown) {
        if (!active) return
        if (isAttendanceStorageUnavailable(requestError)) {
          try {
            setRecords(
              mergeRecords(
                seededRecords,
                readAllLocalRecords(directoryPeople).filter((record) => record.date.startsWith(`${monthKey}-`)),
              ),
            )
            setLoadError('')
          } catch (storageError: unknown) {
            setRecords(seededRecords)
            setLoadError(
              storageError instanceof Error
                ? storageError.message
                : 'Could not read locally saved attendance.',
            )
          }
        } else {
          setRecords(seededRecords)
          setLoadError(attendanceErrorMessage(requestError, 'Could not load attendance records.'))
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadRecords()
    const refreshRecords = () => void loadRecords()
    window.addEventListener('attendance-records-updated', refreshRecords)
    return () => {
      active = false
      window.removeEventListener('attendance-records-updated', refreshRecords)
    }
  }, [directoryPeople, initialRecords, localOnly, monthKey])

  const selectedRecords = records.filter((record) => record.date === selectedDate)
  const lateRecords = selectedRecords.filter((record) => record.status === 'late')
  const overtimeRecords = selectedRecords.filter(hasOvertime)
  const totalOvertimeMinutes = overtimeRecords.reduce(
    (total, record) => total + record.overtimeMinutes,
    0,
  )

  const moveMonth = (amount: number) => {
    const nextMonth = new Date(year, month + amount, 1)
    setCurrentMonth(nextMonth)
    setSelectedDate(dateKey(nextMonth.getFullYear(), nextMonth.getMonth(), 1))
  }

  const personForRecord = (record: AttendanceRecord) =>
    directoryByKey.get(`${record.personRole}:${record.employeeCode}`) ?? {
      employeeCode: record.employeeCode,
      name: record.employeeCode,
      department: '—',
      role: record.personRole,
    }

  const renderLoadMessage = () =>
    loadError ? (
      <p
        role="alert"
        className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700"
      >
        {loadError}
      </p>
    ) : loading ? (
      <p className="rounded-lg border border-slate-100 p-4 text-sm text-slate-500">
        Loading attendance...
      </p>
    ) : null

  return (
    <section className="rounded-2xl border border-blue-100 bg-[#F7F9FF] p-4 shadow-sm">
      <div className="grid grid-cols-3 gap-5">
        <section className="min-w-0 rounded-2xl border border-white/80 bg-white/90 p-4 shadow-[0_8px_30px_rgba(37,70,170,0.10)] backdrop-blur sm:p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
              <CalendarDays size={18} />
            </span>
            <h2 className="text-base font-extrabold text-[#14226B]">Calendar</h2>
          </div>
          <div className="relative mb-3 flex h-12 items-center justify-between rounded-xl bg-[#EEF3FF] px-3">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => moveMonth(-1)}
              className="employee-primary-action flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-none"
            >
              <ChevronLeft size={16} />
            </button>
            <h3 className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-base font-extrabold text-[#14226B]">
              {monthLabel}
            </h3>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => moveMonth(1)}
              className="employee-primary-action flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-none"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((weekday) => (
              <span key={weekday} className="py-1.5 text-[11px] font-semibold text-[#14226B]">
                {weekday}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {calendarDays.map((day, index) => {
              if (day === null) return <span key={`empty-${index}`} className="h-10" />
              const key = dateKey(year, month, day)
              const isSelected = selectedDate === key
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={key}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDate(key)}
                  className="flex h-9 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold transition ${
                      isSelected
                        ? 'bg-[#1D5BFF] text-white shadow-md shadow-blue-200'
                        : 'text-[#14226B] hover:bg-blue-50'
                    }`}
                  >
                    {day}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 rounded-xl bg-[#F7F9FF] px-3 py-2 text-xs font-semibold text-[#14226B]">
            Selected: {selectedDateLabel}
          </p>
        </section>

        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <AlarmClock className="h-6 w-6 text-orange-500" />
              <h2 className="text-lg font-bold text-slate-900">Late Arrivals</h2>
            </div>

            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
              {lateRecords.length} People
            </span>
          </div>

          <div className="px-5 pb-5">
            {renderLoadMessage() ??
              (lateRecords.length === 0 ? (
                <p className="rounded-lg border border-slate-100 p-4 text-sm text-slate-500">
                  No late arrivals on this date.
                </p>
              ) : (
                <div className="max-h-[456px] space-y-3 overflow-y-auto pr-1">
                  {lateRecords.map((record) => {
                    const person = personForRecord(record)
                    const lateMinutes = getLateMinutes(record.checkIn)
                    return (
                      <div
                        key={`${record.personRole}:${record.employeeCode}:${record.date}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {person.name}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {person.department} ·{' '}
                            {person.role === 'manager' ? 'Manager' : person.role === 'hr_admin' ? 'HR Admin' : 'Employee'}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-700">
                            {formatTime(record.checkIn)}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-red-600">
                            {lateMinutes === null ? 'Late' : `${lateMinutes} min late`}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Timer className="h-6 w-6 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">Overtime</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {overtimeRecords.length} People
            </span>
          </div>

          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-amber-50 px-4 py-3">
            <span className="text-sm font-medium text-slate-600">
              Total overtime · {selectedDateLabel}
            </span>
            <span className="shrink-0 text-lg font-bold text-amber-700">
              {formatDuration(totalOvertimeMinutes)}
            </span>
          </div>

          <div className="max-h-[332px] space-y-2 overflow-y-auto pr-1">
            {renderLoadMessage() ??
              (overtimeRecords.length === 0 ? (
                <p className="rounded-lg border border-slate-100 p-4 text-sm text-slate-500">
                  No overtime on this date.
                </p>
              ) : (
                overtimeRecords.map((record) => {
                  const person = personForRecord(record)
                  return (
                    <div
                      key={`${record.personRole}:${record.employeeCode}:${record.date}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {person.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {person.department} · {person.role === 'manager' ? 'Manager' : person.role === 'hr_admin' ? 'HR Admin' : 'Employee'}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-amber-700">
                        {record.overtimeMinutes > 0
                          ? formatDuration(record.overtimeMinutes)
                          : 'Time pending'}
                      </span>
                    </div>
                  )
                })
              ))}
          </div>
        </section>
      </div>
    </section>
  )
}

export default LateArrivals
