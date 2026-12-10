import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { CalendarDays, Users } from 'lucide-react'

const defaultData = [
  { name: 'Present', value: 252, color: '#16a34a' },
  { name: 'On Leave', value: 8, color: '#f59e0b' },
]

const defaultUpcomingLeaves: UpcomingLeave[] = [
  {
    name: 'Rohan Mehta',
    department: 'Engineering',
    dates: 'Jun 20 – Jun 21, 2025',
    type: 'Sick Leave',
  },
  { name: 'Priya Das', department: 'HR', dates: 'Jun 22, 2025', type: 'Casual Leave' },
  {
    name: 'Arjun Singh',
    department: 'Finance',
    dates: 'Jun 24 – Jun 26, 2025',
    type: 'Earned Leave',
  },
  { name: 'Sneha Roy', department: 'Design', dates: 'Jun 26, 2025', type: 'Annual Leave' },
  { name: 'Rahul Mehta', department: 'Operations', dates: 'Jun 28, 2025', type: 'Casual Leave' },
  { name: 'Pooja Nair', department: 'Product', dates: 'Jul 1, 2025', type: 'Sick Leave' },
]

export type TeamLeaveSummary = {
  teamMembers: number
  available: number
  onLeave: number
}

export type UpcomingLeave = {
  id?: string
  name: string
  department: string
  dates: string
  type: string
}

type TeamLeaveOverviewProps = {
  summary?: TeamLeaveSummary
  upcomingLeaves?: UpcomingLeave[]
}

const TeamLeaveOverview: React.FC<TeamLeaveOverviewProps> = ({ summary, upcomingLeaves }) => {
  const presentCount = summary?.available ?? defaultData[0].value
  const onLeaveCount = summary?.onLeave ?? defaultData[1].value
  const totalTeamMembers = summary?.teamMembers ?? presentCount + onLeaveCount
  const availabilityPercent = totalTeamMembers === 0 ? 0 : (presentCount / totalTeamMembers) * 100
  const chartData = [
    { name: 'Present', value: presentCount, color: '#16a34a' },
    { name: 'On Leave', value: onLeaveCount, color: '#f59e0b' },
  ]
  const upcomingRows = upcomingLeaves ?? defaultUpcomingLeaves

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Users className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">Team Leave Overview</h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Today's Team Status</h3>

          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-4 text-xs">
            {chartData.map((item) => (
              <span key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}: {item.value}
              </span>
            ))}
          </div>

          <div className="mx-auto mt-2.5 flex w-full max-w-[250px] flex-1 flex-col justify-between rounded-xl border border-blue-200 bg-gradient-to-br from-white to-[#EFF4FF] p-3 shadow-sm">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
                  <Users size={14} />
                </span>
                <p className="text-xs font-bold text-[#14226B]">Team availability</p>
              </div>
              <span className="rounded-full bg-blue-100 px-2 py-1 text-[11px] font-extrabold text-blue-800">
                {availabilityPercent.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-700 to-indigo-500"
                style={{ width: `${availabilityPercent}%` }}
              />
            </div>
            <div className="mt-1 text-[11px] leading-4 font-medium text-slate-600">
              <p>
                {presentCount} present out of {totalTeamMembers}
              </p>
              <p>{onLeaveCount} on leave today</p>
            </div>
          </div>
        </div>

        <section className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-[0_8px_24px_rgba(29,78,216,0.12)]">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#14226B]">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-700">
              <CalendarDays size={16} />
            </span>
            Upcoming Leaves
          </h3>

          <div
            aria-label="Upcoming leaves"
            className="leave-requests-scrollbar -mr-2 h-[270px] space-y-3 overflow-y-auto pr-1"
          >
            {upcomingRows.map((leave, index) => (
              <div
                key={leave.id ?? `${leave.name}-${index}`}
                className="rounded-xl border border-blue-100 bg-white p-3 shadow-sm transition hover:border-blue-300"
              >
                <p className="text-sm font-semibold text-slate-900">{leave.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {leave.department} · {leave.type}
                </p>
                <p className="mt-0.5 text-xs font-medium text-blue-700">{leave.dates}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default TeamLeaveOverview
