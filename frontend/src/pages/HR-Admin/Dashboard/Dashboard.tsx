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
import {
  getHrAdminAttendanceToday,
  HR_ADMIN_ATTENDANCE_UPDATED_EVENT,
} from '../../../lib/hrAdminAttendanceStore'

type AttendancePresence = 'online' | 'offline' | 'unavailable'

function readAttendancePresence(): AttendancePresence {
  try {
    const today = getHrAdminAttendanceToday()
    return today.checkIn && !today.checkOut ? 'online' : 'offline'
  } catch (error) {
    console.error('Could not load HR Admin attendance presence.', error)
    return 'unavailable'
  }
}

const Dashboard: React.FC = () => {
  const [attendancePresence, setAttendancePresence] = React.useState(readAttendancePresence)

  React.useEffect(() => {
    const refreshPresence = () => setAttendancePresence(readAttendancePresence())
    window.addEventListener(HR_ADMIN_ATTENDANCE_UPDATED_EVENT, refreshPresence)
    return () => window.removeEventListener(HR_ADMIN_ATTENDANCE_UPDATED_EVENT, refreshPresence)
  }, [])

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
        <div className="relative flex shrink-0 flex-col items-center gap-2">
          <span className="rounded-full border border-blue-300/70 bg-gradient-to-r from-[#3478FF] to-[#173DA8] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-md ring-1 ring-white/70">
            HR Administrator
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
              attendancePresence === 'online'
                ? 'bg-green-100/80 text-green-700'
                : attendancePresence === 'offline'
                  ? 'bg-gray-100 text-gray-600'
                  : 'bg-amber-50 text-amber-700'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                attendancePresence === 'online'
                  ? 'bg-green-500'
                  : attendancePresence === 'offline'
                    ? 'bg-gray-400'
                    : 'bg-amber-500'
              }`}
            />
            {attendancePresence === 'unavailable' ? 'Attendance unavailable' : attendancePresence === 'online' ? 'Online' : 'Offline'}
          </span>
        </div>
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
