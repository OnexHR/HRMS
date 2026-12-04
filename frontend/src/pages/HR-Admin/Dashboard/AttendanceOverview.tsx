import React from 'react'
import { BarChart3, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const AttendanceOverview: React.FC = () => {
  const [selectedDate, setSelectedDate] = React.useState(() => new Date())

  const weekStart = new Date(selectedDate)
  weekStart.setDate(selectedDate.getDate() - ((selectedDate.getDay() + 6) % 7))
  weekStart.setHours(0, 0, 0, 0)

  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const weekSeed = Math.floor(
    Date.UTC(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate()) /
      (7 * 24 * 60 * 60 * 1000),
  )
  const present = [100, 118, 108, 92, 118, 128, 0].map((value, index) =>
    index === 6 ? value : value + ((weekSeed + index * 3) % 7) - 3,
  )
  const absent = [38, 42, 49, 43, 52, 50, 0].map((value, index) =>
    index === 6 ? value : value + ((weekSeed + index * 2) % 5) - 2,
  )
  const leave = [11, 9, 14, 10, 8, 7, 0].map((value, index) =>
    index === 6 ? value : value + ((weekSeed + index) % 3) - 1,
  )
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart)
    day.setDate(weekStart.getDate() + index)
    return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(day)
  })
  // Sunday is treated as a holiday; any present count is shown as overtime.
  const sundayOvertime = present[6] ?? 0
  const regularPresent = present.map((value, index) => (index === 6 ? 0 : value))
  const regularAbsent = absent.map((value, index) => (index === 6 ? 0 : value))
  const regularLeave = leave.map((value, index) => (index === 6 ? 0 : value))
  const overtime = days.map((_, index) => (index === 6 ? sundayOvertime : 0))

  const ordinal = (value: number) => {
    const suffix =
      value % 100 >= 11 && value % 100 <= 13
        ? 'th'
        : (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[value % 10] ?? 'th')
    return `${value}${suffix}`
  }

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(selectedDate)
  const weekNumber = Math.ceil(selectedDate.getDate() / 7)
  const formatRangeDate = (date: Date) =>
    new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
  const weekRange = `${formatRangeDate(weekStart)} – ${formatRangeDate(weekEnd)}`

  const changeWeek = (amount: number) => {
    setSelectedDate((current) => {
      const next = new Date(current)
      next.setDate(current.getDate() + amount * 7)
      return next
    })
  }

  const changeMonth = (amount: number) => {
    setSelectedDate((current) => {
      const next = new Date(current.getFullYear(), current.getMonth() + amount, 1)
      const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
      next.setDate(Math.min(current.getDate(), lastDay))
      return next
    })
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="text-blue-600" size={23} />
          <h2 className="font-bold text-blue-950">Attendance Overview</h2>
        </div>

        <Link to="/admin/attendance" className="text-sm font-semibold text-blue-600">
          View Details →
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-[#EEF3FF] px-3 py-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:bg-blue-50"
          >
            <ChevronLeft size={17} />
          </button>
          <span className="min-w-0 flex-1 text-center text-sm font-bold text-blue-950">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:bg-blue-50"
          >
            <ChevronRight size={17} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-[#EEF3FF] px-3 py-2">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => changeWeek(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:bg-blue-50"
          >
            <ChevronLeft size={17} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="text-sm font-bold text-blue-950">{ordinal(weekNumber)} week</p>
            <p className="text-[11px] font-medium text-slate-500">{weekRange}</p>
          </div>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => changeWeek(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:bg-blue-50"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="w-full flex-1 overflow-hidden">
        <svg
          viewBox="0 0 560 230"
          className="h-56 w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Weekly attendance chart for ${weekRange}`}
        >
          {[0, 50, 100, 150].map((value) => {
            const y = 180 - value

            return (
              <g key={value}>
                <line x1="50" y1={y} x2="545" y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
                <text x="38" y={y + 4} fontSize="11" textAnchor="end" fill="#64748b">
                  {value}
                </text>
              </g>
            )
          })}

          {regularPresent.map((value, index) => (
            <rect
              key={`present-${index}`}
              x={71 + index * 70}
              y={180 - value}
              width="8"
              height={value}
              rx="3"
              fill="#3b82f6"
            />
          ))}

          {regularAbsent.map((value, index) => (
            <rect
              key={`absent-${index}`}
              x={81 + index * 70}
              y={180 - value}
              width="8"
              height={value}
              rx="3"
              fill="#a78bfa"
            />
          ))}

          {regularLeave.map((value, index) => (
            <rect
              key={`leave-${index}`}
              x={91 + index * 70}
              y={180 - value}
              width="8"
              height={value}
              rx="3"
              fill="#22c55e"
            />
          ))}

          {overtime.map((value, index) => (
            <rect
              key={`overtime-${index}`}
              x={101 + index * 70}
              y={180 - value}
              width="8"
              height={value}
              rx="3"
              fill="#f59e0b"
            />
          ))}

          {days.map((day, index) => (
            <text
              key={day}
              x={90 + index * 70}
              y="205"
              fontSize="11"
              textAnchor="middle"
              fill="#64748b"
            >
              {day}
            </text>
          ))}
        </svg>
      </div>

      <div className="mt-auto flex flex-wrap justify-center gap-x-4 gap-y-2 pt-3 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          Present
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
          Absent
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Leave
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Overtime
        </span>
      </div>
    </div>
  )
}

export default AttendanceOverview
