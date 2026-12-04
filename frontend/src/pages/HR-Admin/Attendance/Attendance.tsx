import React from 'react'
import AttendanceStats from './AttendanceStats'
import AttendanceOverview from './AttendanceOverview'
import ManagerAttendanceOverview from './ManagerAttendanceOverview'
import QuickActions from './QuickActions'
import AttendanceRecords from './AttendanceRecords'
import LateArrivals from './LateArrivals'
import AttendanceInsights from './AttendanceInsights'

const Attendance: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-800">Attendance Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor employee attendance, shifts and working hours
        </p>
      </div>

      <AttendanceStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 xl:items-stretch">
        <div className="xl:col-span-2">
          <AttendanceOverview />
        </div>
        <div className="flex flex-col space-y-3 xl:h-full xl:min-h-0">
          <QuickActions />
          <AttendanceInsights />
        </div>
      </div>

      <div id="attendance-calendar-select-person" className="scroll-mt-6">
        <ManagerAttendanceOverview />
      </div>

      <div id="manual-attendance" className="scroll-mt-6">
        <AttendanceRecords />
      </div>

      <LateArrivals />
    </div>
  )
}

export default Attendance
