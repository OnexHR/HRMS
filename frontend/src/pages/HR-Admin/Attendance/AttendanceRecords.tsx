import React from 'react'
import { CalendarDays, Check, ChevronLeft, ChevronRight, Search, UsersRound } from 'lucide-react'
import attendanceApi, {
  attendanceErrorMessage,
  isAttendanceStorageUnavailable,
  type AttendanceRecord,
  type AttendanceStatus,
  type AttendanceDirectoryPerson,
} from '../../../lib/attendanceApi'
import {
  readLocalAttendanceRecords,
  writeLocalAttendanceRecord,
} from '../../../lib/localAttendanceStorage'
import StyledSelect from '../../EmployeeDashboard/components/StyledSelect'
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from '../directoryData'
import { formatProfileId } from '../../../lib/sessionIdentity'

type AttendancePerson = AttendanceDirectoryPerson
type CalendarDay = { day: number; inMonth: boolean }
type DisplayStatus = AttendanceStatus | 'none'

const personRoleLabel = (role: AttendancePerson['role']) =>
  role === 'manager' ? 'Manager' : role === 'hr_admin' ? 'HR Admin' : 'Employee'

const defaultPeople: AttendancePerson[] = [
  ...INITIAL_MANAGERS.map((person) => ({
    employeeCode: person.employeeCode,
    name: person.name,
    department: person.department,
    image: person.image,
    role: 'manager' as const,
  })),
  ...INITIAL_EMPLOYEES.map((person) => ({
    employeeCode: person.employeeCode,
    name: person.name,
    department: person.department,
    image: person.image,
    role: 'employee' as const,
  })),
]

const manualAttendanceOptions = [
  {
    value: 'present',
    status: 'present',
    overtime: false,
    label: 'Present',
    dot: 'bg-green-500',
    marker: 'bg-green-100',
  },
  {
    value: 'late',
    status: 'late',
    overtime: false,
    label: 'Late',
    dot: 'bg-orange-500',
    marker: 'bg-orange-100',
  },
  {
    value: 'half_day',
    status: 'half_day',
    overtime: false,
    label: 'Half Day',
    dot: 'bg-yellow-400',
    marker: 'bg-yellow-100',
  },
  {
    value: 'leave',
    status: 'leave',
    overtime: false,
    label: 'Leave',
    dot: 'bg-blue-500',
    marker: 'bg-blue-100',
  },
  {
    value: 'absent',
    status: 'absent',
    overtime: false,
    label: 'Absent',
    dot: 'bg-red-500',
    marker: 'bg-red-100',
  },
  {
    value: 'present_overtime',
    status: 'present',
    overtime: true,
    label: 'Present + Overtime',
    dot: 'bg-green-500',
    marker: 'border-2 border-green-400 bg-white',
  },
  {
    value: 'late_overtime',
    status: 'late',
    overtime: true,
    label: 'Late + Overtime',
    dot: 'bg-orange-500',
    marker: 'border-2 border-orange-400 bg-white',
  },
  {
    value: 'half_day_overtime',
    status: 'half_day',
    overtime: true,
    label: 'Half Day + Overtime',
    dot: 'bg-yellow-400',
    marker: 'border-2 border-yellow-400 bg-white',
  },
  {
    value: 'leave_overtime',
    status: 'leave',
    overtime: true,
    label: 'Leave + Overtime',
    dot: 'bg-blue-500',
    marker: 'border-2 border-blue-400 bg-white',
  },
  {
    value: 'absent_overtime',
    status: 'absent',
    overtime: true,
    label: 'Absent + Overtime',
    dot: 'bg-red-500',
    marker: 'border-2 border-red-400 bg-white',
  },
] as const

type ManualAttendanceSelection = (typeof manualAttendanceOptions)[number]['value'] | ''

const manualStatusOptions = manualAttendanceOptions.map(({ value, label }) => ({ value, label }))
const attendanceLegend = [
  ...manualAttendanceOptions,
  { label: 'No record', dot: 'bg-slate-300', marker: 'bg-slate-100' },
]

const statusColor: Record<DisplayStatus, { dot: string; badge: string; ring: string }> = {
  present: { dot: 'bg-green-500', badge: 'bg-green-100 text-green-700', ring: 'border-green-400' },
  late: { dot: 'bg-orange-500', badge: 'bg-orange-100 text-orange-700', ring: 'border-orange-400' },
  half_day: {
    dot: 'bg-yellow-400',
    badge: 'bg-yellow-100 text-yellow-700',
    ring: 'border-yellow-400',
  },
  leave: { dot: 'bg-blue-500', badge: 'bg-blue-100 text-blue-700', ring: 'border-blue-400' },
  absent: { dot: 'bg-red-500', badge: 'bg-red-100 text-red-700', ring: 'border-red-400' },
  on_break: { dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-700', ring: 'border-amber-400' },
  on_call: {
    dot: 'bg-violet-500',
    badge: 'bg-violet-100 text-violet-700',
    ring: 'border-violet-400',
  },
  none: { dot: 'bg-slate-300', badge: 'bg-slate-100 text-slate-600', ring: 'border-slate-300' },
}

const recordOption = (record: AttendanceRecord | undefined) => {
  if (!record) return undefined
  const overtime = record.manualOvertime ?? record.overtimeMinutes > 0
  return manualAttendanceOptions.find(
    (option) => option.status === record.status && option.overtime === overtime,
  )
}

const dayKey = (year: number, month: number, day: number) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

const displayStatus = (status: AttendanceStatus | undefined): DisplayStatus => status ?? 'none'

const formatStatus = (status: string) =>
  status.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())

const PersonRow: React.FC<{
  person: AttendancePerson
  selected: boolean
  onSelect: () => void
}> = ({ person, selected, onSelect }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    className={`group flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
      selected
        ? 'border-[#C9D8FF] bg-gradient-to-r from-[#EDF3FF] to-white shadow-[0_6px_18px_rgba(37,70,170,0.10)]'
        : 'border-transparent hover:border-blue-100 hover:bg-white'
    }`}
  >
    {person.image ? (
      <img
        src={person.image}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full border-2 border-blue-100 object-cover"
      />
    ) : (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-blue-100 bg-white text-xs font-bold text-blue-700">
        {person.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-[#14226B]">{person.name}</span>
      <span className="mt-0.5 block truncate text-[11px] text-slate-500">
        {person.role === 'manager' || person.role === 'hr_admin' ? personRoleLabel(person.role) : person.department} · {formatProfileId(person.employeeCode, person.role)}
      </span>
    </span>
    {selected ? (
      <span className="employee-primary-action flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white">
        <Check size={13} />
      </span>
    ) : (
      <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-700">
        {personRoleLabel(person.role)}
      </span>
    )}
  </button>
)

type ManualAttendancePanelProps = {
  people?: AttendancePerson[]
  initialRecords?: AttendanceRecord[]
  localOnly?: boolean
  initialDate?: string
  employeeOnly?: boolean
}

const ManualAttendancePanel: React.FC<ManualAttendancePanelProps> = ({
  people: providedPeople,
  initialRecords = [],
  localOnly = false,
  initialDate,
  employeeOnly = false,
}) => {
  const people = providedPeople ?? defaultPeople
  const [selectedPerson, setSelectedPerson] = React.useState<AttendancePerson>()
  const [search, setSearch] = React.useState('')
  const parsedInitialDate = initialDate ? new Date(`${initialDate}T00:00:00`) : new Date()
  const startingDate = Number.isNaN(parsedInitialDate.getTime()) ? new Date() : parsedInitialDate
  const [currentDate, setCurrentDate] = React.useState(() => startingDate)
  const [selectedDate, setSelectedDate] = React.useState('')
  const [records, setRecords] = React.useState<Record<string, AttendanceRecord>>({})
  const [status, setStatus] = React.useState<ManualAttendanceSelection>('')
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [loadError, setLoadError] = React.useState('')
  const [saveError, setSaveError] = React.useState('')
  const [savedMessage, setSavedMessage] = React.useState('')
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const searchTerm = search.trim().toLowerCase()
  const filteredPeople = people.filter((person) =>
    `${person.name} ${person.employeeCode} ${person.department} ${person.role}`
      .toLowerCase()
      .includes(searchTerm),
  )
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const calendarDays: CalendarDay[] = Array.from(
    {
      length: Math.ceil((firstDay + daysInMonth) / 7) * 7,
    },
    (_, index) => {
      const day = index - firstDay + 1
      if (day < 1) return { day: new Date(year, month, 0).getDate() + day, inMonth: false }
      if (day > daysInMonth) return { day: day - daysInMonth, inMonth: false }
      return { day, inMonth: true }
    },
  )
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(currentDate)
  const selectedRecord = records[selectedDate]
  const canEditAttendance = Boolean(selectedPerson && selectedDate)
  const currentStatusOption = recordOption(selectedRecord)
  const statusSelection = status || currentStatusOption?.value || ''
  const selectedStatusOption = manualAttendanceOptions.find(
    (option) => option.value === statusSelection,
  )
  const hasAttendanceChanged = statusSelection !== (currentStatusOption?.value ?? '')
  const selectedDateLabel = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : ''
  const selectedPersonDateLabel =
    selectedPerson && selectedDate
      ? `${selectedPerson.name} · ${selectedDateLabel}`
      : 'Select a person and date to enable updates.'
  let currentStatusLabel = 'Select a person and date'
  let attendancePlaceholder = 'Select person and date'
  if (selectedPerson && selectedDate) {
    currentStatusLabel =
      currentStatusOption?.label ??
      (selectedRecord ? formatStatus(selectedRecord.status) : 'No record')
    attendancePlaceholder =
      currentStatusOption?.label ??
      (selectedRecord ? formatStatus(selectedRecord.status) : 'No record')
  }

  const employeeCode = selectedPerson?.employeeCode
  const personRole = selectedPerson?.role
  React.useEffect(() => {
    if (!employeeCode || !personRole) return
    let active = true
    const refresh = async () => {
      setLoading(true)
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`
      const seededRecords = Object.fromEntries(
        initialRecords
          .filter(
            (record) =>
              record.employeeCode === employeeCode &&
              record.personRole === personRole &&
              record.date.startsWith(`${monthKey}-`),
          )
          .map((record) => [record.date, record]),
      )
      const readLocalRecords = () => ({
        ...seededRecords,
        ...readLocalAttendanceRecords(employeeCode, personRole),
      })
      try {
        if (localOnly || personRole === 'hr_admin') {
          setRecords(readLocalRecords())
          setLoadError('')
          return
        }
        const response = await attendanceApi.get<{ data: { records: AttendanceRecord[] } }>(
          '/attendance/admin/records',
          { params: { month: monthKey, employeeCode, personRole } },
        )
        const serverRecords = Object.fromEntries(
          response.data.data.records.map((record) => [record.date, record]),
        )
        let localRecords: Record<string, AttendanceRecord> = {}
        let localReadError = ''
        try {
          localRecords = readLocalRecords()
        } catch (storageError: unknown) {
          localReadError =
            storageError instanceof Error
              ? storageError.message
              : 'Could not read locally saved attendance.'
        }
        if (active) {
          setRecords(localReadError ? { ...seededRecords, ...serverRecords } : { ...localRecords, ...serverRecords })
          setLoadError(localReadError)
        }
      } catch (requestError: unknown) {
        if (active) {
          if (isAttendanceStorageUnavailable(requestError)) {
            try {
              setRecords(readLocalRecords())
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
            setLoadError(
              attendanceErrorMessage(requestError, "Could not load this person's attendance."),
            )
          }
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void Promise.resolve().then(refresh)
    const intervalId = window.setInterval(() => void refresh(), 30_000)
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refresh)
    }
  }, [employeeCode, initialRecords, localOnly, month, personRole, year])

  const selectPerson = (person: AttendancePerson) => {
    setSelectedPerson(person)
    setSelectedDate('')
    setCurrentDate(startingDate)
    setRecords({})
    setStatus('')
    setSaveError('')
    setSavedMessage('')
  }

  const selectDay = (day: number) => {
    const date = dayKey(year, month, day)
    setSelectedDate(date)
    setStatus('')
    setSaveError('')
    setSavedMessage('')
  }

  const moveMonth = (amount: number) => {
    setSelectedDate('')
    setStatus('')
    setCurrentDate((date) => new Date(date.getFullYear(), date.getMonth() + amount, 1))
  }

  const cancelUpdate = () => {
    setSelectedDate('')
    setStatus('')
    setSaveError('')
    setSavedMessage('')
  }

  const saveUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedPerson || !selectedDate || !selectedStatusOption || !hasAttendanceChanged) return
    setSaving(true)
    setSaveError('')
    setSavedMessage('')
    const localRecord: AttendanceRecord = {
      _id: `local-${selectedPerson.role}-${selectedPerson.employeeCode}-${selectedDate}`,
      employeeCode: selectedPerson.employeeCode,
      personRole: selectedPerson.role,
      date: selectedDate,
      status: selectedStatusOption.status,
      checkIn: null,
      checkOut: null,
      breakMinutes: 0,
      workingMinutes: 0,
      overtimeMinutes: 0,
      manualOverride: true,
      manualOvertime: selectedStatusOption.overtime,
      manualUpdatedAt: new Date().toISOString(),
    }
    const saveLocally = () => {
      writeLocalAttendanceRecord(localRecord)
      setRecords((current) => ({ ...current, [localRecord.date]: localRecord }))
      setSavedMessage('Saved locally.')
      window.dispatchEvent(
        new CustomEvent('attendance-records-updated', {
          detail: { employeeCode: localRecord.employeeCode, personRole: localRecord.personRole },
        }),
      )
    }
    if (localOnly || selectedPerson.role === 'hr_admin') {
      try {
        saveLocally()
      } catch (storageError: unknown) {
        setSaveError(
          storageError instanceof Error
            ? storageError.message
            : 'Could not save attendance in this browser.',
        )
      } finally {
        setSaving(false)
      }
      return
    }
    try {
      const response = await attendanceApi.post<{ data: { record: AttendanceRecord } }>(
        '/attendance/admin/manual',
        {
          employeeCode: selectedPerson.employeeCode,
          personRole: selectedPerson.role,
          date: selectedDate,
          status: selectedStatusOption.status,
          overtime: selectedStatusOption.overtime,
        },
      )
      const record = response.data.data.record
      setRecords((current) => ({ ...current, [record.date]: record }))
      setSavedMessage('Attendance updated. A notification has been sent to this person.')
      window.dispatchEvent(
        new CustomEvent('attendance-records-updated', {
          detail: { employeeCode: record.employeeCode, personRole: record.personRole },
        }),
      )
    } catch (requestError: unknown) {
      if (isAttendanceStorageUnavailable(requestError)) {
        try {
          saveLocally()
        } catch (storageError: unknown) {
          setSaveError(
            storageError instanceof Error
              ? storageError.message
              : 'Could not save attendance in this browser.',
          )
        }
      } else {
        setSaveError(attendanceErrorMessage(requestError, 'Could not save this attendance update.'))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#DCE6FF] bg-white shadow-[0_12px_30px_rgba(37,70,170,0.10)]">
      <div className="flex items-center gap-3 p-5">
        <CalendarDays className="h-6 w-6 shrink-0 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">Manual Attendance</h2>
          <p className="mt-1 text-xs text-slate-500">
            {employeeOnly
              ? 'Choose an employee, select a date, and update their attendance.'
              : 'Choose an employee, manager, or HR Admin, select a date, and update their attendance.'}
          </p>
        </div>
      </div>

      <div className="mx-4 mb-4 rounded-2xl bg-[#EAF0FF] p-3 sm:mx-5 sm:mb-5 sm:p-4">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(210px,0.65fr)_minmax(0,1.35fr)]">
          <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-blue-100 bg-[#F8FAFF]">
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <UsersRound className="h-6 w-6 shrink-0 text-blue-600" />
                  <div className="min-w-0">
                    <h3 className="whitespace-nowrap text-lg font-bold text-slate-900">{employeeOnly ? 'Select an Employee' : 'Select a Person'}</h3>
                    {employeeOnly ? null : <p className="mt-1 text-xs text-slate-500">Employees, managers, and HR Admins</p>}
                  </div>
                </div>
                <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                  {people.length}
                </span>
              </div>
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or employee ID..."
                  aria-label={employeeOnly ? 'Search employees' : 'Search employees, managers, and HR Admins'}
                  className="h-10 w-full rounded-lg border border-blue-100 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-50"
                />
              </label>
            </div>
            <div className="attendance-scrollbar max-h-[440px] space-y-1 overflow-y-auto px-2 pb-1 pt-2">
              {filteredPeople.map((person) => (
                <PersonRow
                  key={`${person.role}-${person.employeeCode}`}
                  person={person}
                  selected={
                    selectedPerson?.role === person.role &&
                    selectedPerson.employeeCode === person.employeeCode
                  }
                  onSelect={() => selectPerson(person)}
                />
              ))}
              {filteredPeople.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-200 px-3 py-8 text-center text-xs text-slate-500">
                  No people match your search.
                </p>
              )}
            </div>
          </section>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {selectedPerson?.image ? (
                    <img
                      src={selectedPerson.image}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-full border-2 border-blue-100 object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EEFF] text-blue-600">
                      <CalendarDays size={20} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-[#14226B]">
                      Attendance Calendar
                    </h3>
                    <p className="truncate text-xs text-slate-500">
                      {selectedPerson
                        ? `${selectedPerson.name} · ${personRoleLabel(selectedPerson.role)} · ${formatProfileId(selectedPerson.employeeCode, selectedPerson.role)}`
                        : 'Select a person to load their attendance'}
                    </p>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-[#EEF3FF] px-3 py-2 sm:w-auto sm:min-w-[220px]">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => moveMonth(-1)}
                    className="employee-primary-action flex h-8 w-8 items-center justify-center rounded-full text-white"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-sm font-bold text-[#14226B]">{monthLabel}</span>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => moveMonth(1)}
                    className="employee-primary-action flex h-8 w-8 items-center justify-center rounded-full text-white"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {selectedPerson && loadError && (
                <p role="alert" className="mb-3 text-xs font-medium text-red-600">
                  {loadError}
                </p>
              )}
              <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_190px]">
                <div className="min-w-0">
                  <div className="grid grid-cols-7 text-center">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                      <span key={day} className="py-2 text-xs font-semibold text-[#14226B]">
                        {day}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1 text-center">
                    {calendarDays.map(({ day, inMonth }, index) => {
                      if (!inMonth) {
                        return (
                          <div
                            key={`outside-${index}`}
                            className="flex h-11 items-center justify-center"
                          >
                            <span className="text-sm text-slate-300">{day}</span>
                          </div>
                        )
                      }
                      const key = dayKey(year, month, day)
                      const currentRecord = records[key]
                      const attendanceStatus = displayStatus(currentRecord?.status)
                      const hasOvertime = currentRecord
                        ? (currentRecord.manualOvertime ?? currentRecord.overtimeMinutes > 0)
                        : false
                      const selected = selectedDate === key
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-label={`${monthLabel} ${day}: ${formatStatus(attendanceStatus)}`}
                          aria-pressed={selected}
                          onClick={() => selectDay(day)}
                          className="flex h-11 flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                        >
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                              selected
                                ? 'bg-[#1D5BFF] text-white shadow-md shadow-blue-200'
                                : 'text-[#14226B] hover:bg-blue-50'
                            }`}
                          >
                            {day}
                          </span>
                          <span
                            className={`mt-0.5 flex items-center justify-center rounded-full ${
                              hasOvertime
                                ? `h-3.5 w-3.5 border-2 ${statusColor[attendanceStatus].ring} bg-white`
                                : `h-1.5 w-1.5 ${statusColor[attendanceStatus].dot}`
                            }`}
                          >
                            {hasOvertime && (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${statusColor[attendanceStatus].dot}`}
                              />
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {selectedPerson && loading && (
                    <p className="mt-2 text-center text-xs text-slate-500">Loading attendance…</p>
                  )}
                </div>
                <aside className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-blue-50 pt-3 sm:grid-cols-3 lg:flex lg:flex-col lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                  {attendanceLegend.map(({ label, dot, marker }) => (
                    <span key={label} className="flex items-center gap-1.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${marker}`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                      </span>
                      <span className="text-[10px] font-medium leading-4 text-slate-600">
                        {label}
                      </span>
                    </span>
                  ))}
                </aside>
              </div>
            </section>

            <section className="min-w-0 flex-1 rounded-xl border border-blue-100 bg-white p-2 sm:p-3">
              <form
                onSubmit={saveUpdate}
                className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-2.5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <UsersRound size={16} className="shrink-0 text-blue-600" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#14226B]">Give Manual Attendance</h3>
                      <p className="truncate text-[11px] text-slate-500">
                        {selectedPersonDateLabel}
                      </p>
                    </div>
                  </div>
                  <span className="max-w-[200px] shrink-0 truncate rounded-lg bg-white px-2.5 py-1 text-[11px] text-slate-600">
                    Current: <strong className="text-[#14226B]">{currentStatusLabel}</strong>
                  </span>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <label className="min-w-0 flex-1">
                    <span className="mb-1 block text-xs font-semibold text-slate-600">
                      Attendance type
                    </span>
                    <StyledSelect
                      ariaLabel="Attendance type"
                      value={statusSelection}
                      disabled={!canEditAttendance || loading}
                      placeholder={attendancePlaceholder}
                      options={manualStatusOptions}
                      triggerClassName="h-9 rounded-lg py-0 text-sm font-medium"
                      onChange={(value) => {
                        const option = manualAttendanceOptions.find(
                          (candidate) => candidate.value === value,
                        )
                        if (!option) return
                        setStatus(option.value)
                        setSavedMessage('')
                      }}
                    />
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={cancelUpdate}
                      disabled={!canEditAttendance || saving}
                      className="h-8 rounded-lg border border-blue-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!canEditAttendance || !hasAttendanceChanged || saving || loading}
                      className="employee-primary-action h-8 rounded-lg px-4 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? 'Updating...' : 'Update attendance'}
                    </button>
                  </div>
                </div>
                {saveError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                    {saveError}
                  </p>
                )}
                {savedMessage && (
                  <p role="status" className="mt-2 text-xs font-medium text-green-700">
                    {savedMessage}
                  </p>
                )}
              </form>
            </section>
          </div>
        </div>
      </div>
    </section>
  )
}

const AttendanceRecords: React.FC<ManualAttendancePanelProps> = (props) => <ManualAttendancePanel {...props} />

export default AttendanceRecords
