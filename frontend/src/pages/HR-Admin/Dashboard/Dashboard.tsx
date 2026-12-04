import React from 'react'
import UpcomingEvents from './UpcomingEvents'
import DashboardRecentActivities from './DashboardRecentActivities'
import DashboardQuickActions from './DashboardQuickActions'
import OrganizationOverview from './OrganizationOverview'
import Announcements from './Announcements'
import { Users, CheckCircle2, CalendarClock, UserRoundPlus } from 'lucide-react'
import AttendanceOverview from './AttendanceOverview'
import LeaveSummary from './LeaveSummary'
import AdminStatCard from '../AdminStatCard'
import MyAttendance from './MyAttendance'

const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Total Employees',
      value: '248',
      change: '+2%',
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Present Today',
      value: '221',
      change: '+1%',
      icon: CheckCircle2,
      color: 'green',
    },
    {
      title: 'Pending Leave Requests',
      value: '12',
      change: 'View',
      icon: CalendarClock,
      color: 'orange',
    },
    {
      title: 'New Joiners',
      value: '08',
      change: '+3%',
      icon: UserRoundPlus,
      color: 'purple',
    },
  ] as const

  return (
    <div className="space-y-5">
      <section className="relative flex min-h-[104px] flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-5 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative">
          <h1 className="text-2xl font-extrabold text-[#14226B]">
            Good morning, HR Administrator!
          </h1>
          <p className="mt-2 text-sm font-medium text-[#1D2A78]">
            Here's your organization overview for this month.
          </p>
        </div>
        <span className="relative rounded-full border border-blue-300/70 bg-gradient-to-r from-[#3478FF] to-[#173DA8] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-md ring-1 ring-white/70">
          HR Administrator
        </span>
      </section>

      <MyAttendance />

      <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <AdminStatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                icon={Icon}
                tone={stat.color}
                detail={stat.change}
              />
            )
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <AttendanceOverview />
        <LeaveSummary />
      </section>
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UpcomingEvents />
        <DashboardRecentActivities />
      </section>
      <section>
        <DashboardQuickActions />
      </section>
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <OrganizationOverview />
        <Announcements />
      </section>
    </div>
  )
}

export default Dashboard
