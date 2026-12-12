import React from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatProfileId } from '../../../lib/sessionIdentity'

export type AttendanceCalendarPerson = {
  employeeCode: string
  name: string
  role: 'Manager' | 'Employee' | 'HR Admin'
  image?: string
}

type AttendanceCalendarProps = {
  person?: AttendanceCalendarPerson
  initialDate?: string
}

type DayStatus =
  'present' | 'late' | 'halfDay' | 'leave' | 'absent' | 'none' | 'on_break' | 'on_call'
type DayAttendance = { status: DayStatus; overtime: boolean }
type CalendarDay = { day: number; currentMonth: boolean }

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const statusStyles: Record<
  DayStatus,
  { label: string; dot: string; halo: string; ring: string; badge: string }
> = {
  present: {
    label: 'Present',
    dot: 'bg-green-500',
    halo: 'bg-green-100',
    ring: 'border-green-400',
    badge: 'bg-green-100 text-green-700',
  },
  late: {
    label: 'Late',
    dot: 'bg-orange-500',
    halo: 'bg-orange-100',
    ring: 'border-orange-400',
    badge: 'bg-orange-100 text-orange-700',
  },
  halfDay: {
    label: 'Half Day',
    dot: 'bg-yellow-400',
    halo: 'bg-yellow-100',
    ring: 'border-yellow-400',
    badge: 'bg-yellow-100 text-yellow-700',
  },
  leave: {
    label: 'Leave',
    dot: 'bg-blue-500',
    halo: 'bg-blue-100',
    ring: 'border-blue-400',
    badge: 'bg-blue-100 text-blue-700',
  },
  absent: {
    label: 'Absent',
    dot: 'bg-red-500',
    halo: 'bg-red-100',
    ring: 'border-red-400',
    badge: 'bg-red-100 text-red-700',
  },
  none: {
    label: 'No record',
    dot: 'bg-slate-300',
    halo: 'bg-slate-100',
    ring: 'border-slate-300',
    badge: 'bg-slate-100 text-slate-600',
  },
  on_break: {
    label: 'On Break',
    dot: 'bg-amber-500',
    halo: 'bg-amber-100',
    ring: 'border-amber-400',
    badge: 'bg-amber-100 text-amber-700',
  },
  on_call: {
    label: 'On Call',
    dot: 'bg-violet-500',
    halo: 'bg-violet-100',
    ring: 'border-violet-400',
    badge: 'bg-violet-100 text-violet-700',
  },
}
const regularLegendStatuses: DayStatus[] = ['present', 'late', 'halfDay', 'leave', 'absent', 'none']
const overtimeLegendStatuses: Exclude<DayStatus, 'none' | 'on_break' | 'on_call'>[] = [
  'present',
  'late',
  'halfDay',
  'leave',
  'absent',
]

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ person, initialDate }) => {
  const parsedInitialDate = initialDate ? new Date(`${initialDate}T00:00:00`) : new Date()
  const startingDate = Number.isNaN(parsedInitialDate.getTime()) ? new Date() : parsedInitialDate
  const [currentDate, setCurrentDate] = React.useState(() => startingDate)
  const [selectedDay, setSelectedDay] = React.useState<number | null>(() => startingDate.getDate())
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7
  const calendarDays: CalendarDay[] = Array.from({ length: totalCells }, (_, index) => {
    const day = index - firstWeekday + 1
    if (day < 1) {
      return { day: new Date(year, month, 0).getDate() + day, currentMonth: false }
    }
    if (day > daysInMonth) return { day: day - daysInMonth, currentMonth: false }
    return { day, currentMonth: true }
  })

  const getDayAttendance = (day: number): DayAttendance => {
    const seed = (person?.employeeCode ?? '')
      .split('')
      .reduce((total, character) => total + character.charCodeAt(0), year + month + day)
    if (!person || new Date(year, month, day) > new Date()) {
      return { status: 'none', overtime: false }
    }
    return {
      status: (['present', 'late', 'halfDay', 'leave', 'absent'] as const)[seed % 5],
      overtime: seed % 9 === 0,
    }
  }

  const moveMonth = (amount: number) => {
    setSelectedDay(null)
    setCurrentDate((date) => new Date(date.getFullYear(), date.getMonth() + amount, 1))
  }
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(currentDate)
  const selectedAttendance = selectedDay ? getDayAttendance(selectedDay) : null
  const selectedDateLabel = selectedDay
    ? new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(year, month, selectedDay))
    : 'Select a date'

  return (
    <section className="w-full min-w-0 rounded-2xl border border-white/80 bg-white/90 p-4 shadow-[0_8px_30px_rgba(37,70,170,0.10)] backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {person?.image ? (
            <img
              src={person.image}
              alt=""
              className="h-11 w-11 shrink-0 rounded-full border-2 border-blue-100 object-cover"
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
              <CalendarDays size={21} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-[#14226B]">Attendance Calendar</h2>
            <p className="break-words text-xs font-medium leading-4 text-slate-500">
              {person
                ? `${person.name} · ${person.role} · ${formatProfileId(person.employeeCode, person.role)}`
                : 'Select a person'}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-[#EEF3FF] px-3 py-3">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => moveMonth(-1)}
            className="employee-primary-action flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none"
          >
            <ChevronLeft size={16} />
          </button>
          <h3 className="min-w-32 text-center text-sm font-bold text-[#14226B]">{monthLabel}</h3>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => moveMonth(1)}
            className="employee-primary-action flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="min-w-0">
          <div className="grid grid-cols-7 text-center">
            {weekdays.map((day) => (
              <span key={day} className="py-2 text-xs font-semibold text-[#14226B]">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {calendarDays.map(({ day, currentMonth: isCurrentMonth }, index) => {
              if (!isCurrentMonth) {
                return (
                  <div key={`outside-${index}`} className="flex h-12 items-center justify-center">
                    <span className="text-sm font-medium text-slate-300">{day}</span>
                  </div>
                )
              }
              const attendance = getDayAttendance(day)
              const style = statusStyles[attendance.status]
              const isSelected = selectedDay === day
              const accessibleStatus = attendance.overtime
                ? `${style.label}, overtime`
                : style.label
              return (
                <button
                  key={day}
                  type="button"
                  aria-label={`${monthLabel} ${day}: ${accessibleStatus}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(day)}
                  className="flex h-12 flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition ${
                      isSelected
                        ? 'bg-[#1D5BFF] text-white shadow-md shadow-blue-200'
                        : 'text-[#14226B] hover:bg-blue-50'
                    }`}
                  >
                    {day}
                  </span>
                  <span
                    className={`mt-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                      attendance.overtime ? `border-2 ${style.ring} bg-white` : style.halo
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F9FF] px-3 py-2.5">
            <span className="text-xs font-semibold text-[#14226B]">{selectedDateLabel}</span>
            {selectedAttendance && (
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[selectedAttendance.status].badge}`}
              >
                {selectedAttendance.overtime
                  ? `${statusStyles[selectedAttendance.status].label} · Overtime`
                  : statusStyles[selectedAttendance.status].label}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-blue-100 pt-3">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5">
          {regularLegendStatuses.map((status) => (
            <span key={status} className="flex items-center gap-1.5">
              <span
                className={`flex h-[22px] w-[22px] items-center justify-center rounded-full ${statusStyles[status].halo}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${statusStyles[status].dot}`} />
              </span>
              <span className="text-[11px] font-medium leading-4 text-slate-600">
                {statusStyles[status].label}
              </span>
            </span>
          ))}
          {overtimeLegendStatuses.map((status) => (
            <span key={`${status}-overtime`} className="flex items-center gap-1.5">
              <span
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 bg-white ${statusStyles[status].ring}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${statusStyles[status].dot}`} />
              </span>
              <span className="text-[11px] font-medium leading-4 text-slate-600">
                {statusStyles[status].label} + Overtime
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AttendanceCalendar
