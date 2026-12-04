import React from 'react'
import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'

const LeaveSummary: React.FC = () => {
  const leaves = [
    { name: 'Casual Leave', count: 8, color: '#3b82f6' },
    { name: 'Sick Leave', count: 7, color: '#a78bfa' },
    { name: 'Earned Leave', count: 9, color: '#f59e0b' },
  ]

  const total = leaves.reduce((sum, leave) => sum + leave.count, 0)

  let currentAngle = 0

  const segments = leaves.map((leave) => {
    const startAngle = currentAngle
    const angle = (leave.count / total) * 360
    currentAngle += angle

    return `${leave.color} ${startAngle}deg ${currentAngle}deg`
  })

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="text-blue-600" size={23} />
          <h2 className="font-bold text-blue-950">Leave Summary</h2>
        </div>

        <Link to="/admin/leaves" className="text-sm font-semibold text-blue-600">
          View All →
        </Link>
      </div>

      <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
        <div
          className="relative flex h-48 w-48 shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${segments.join(', ')})`,
          }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-3xl font-bold text-blue-950">{total}</span>
            <span className="text-sm font-semibold text-slate-600">Total Leaves</span>
          </div>
        </div>

        <div className="w-full space-y-4 sm:w-auto">
          {leaves.map((leave) => (
            <div key={leave.name} className="flex min-w-40 items-center justify-between gap-5">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: leave.color }} />
                <span className="text-sm text-slate-600">{leave.name}</span>
              </div>

              <span className="text-sm font-bold text-slate-800">{leave.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto w-full pt-5">
        <div className="rounded-2xl border border-blue-100 bg-[#F5F8FF] p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#14226B]">Leave distribution</h3>
            <span className="text-xs font-medium text-slate-500">{total} recorded</span>
          </div>

          <div
            className="mb-3 flex h-2 overflow-hidden rounded-full bg-white"
            role="img"
            aria-label="Leave distribution by type"
          >
            {leaves.map((leave) => (
              <span
                key={leave.name}
                className="h-full"
                style={{
                  width: `${(leave.count / total) * 100}%`,
                  backgroundColor: leave.color,
                }}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {leaves.map((leave) => (
              <div key={leave.name} className="min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-medium text-slate-600">{leave.name}</span>
                  <span className="shrink-0 text-xs font-bold text-[#14226B]">
                    {Math.round((leave.count / total) * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LeaveSummary
