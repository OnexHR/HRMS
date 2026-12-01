import React from "react";
import AttendanceStats from "./AttendanceStats";
import AttendanceOverview from "./AttendanceOverview";
import QuickActions from "./QuickActions";
import ShiftOverview from "./ShiftOverview";
import AttendanceCalendar from "./AttendanceCalendar";
import AttendanceRecords from "./AttendanceRecords";
import LateArrivals from "./LateArrivals";
import AttendanceInsights from "./AttendanceInsights";

const Attendance: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Attendance Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor employee attendance, shifts and working hours
        </p>
      </div>

      <AttendanceStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AttendanceOverview />
        </div>
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ShiftOverview />
        <AttendanceCalendar />
      </div>

      <AttendanceRecords />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <LateArrivals />
        <AttendanceInsights />
      </div>
    </div>
  );
};

export default Attendance;