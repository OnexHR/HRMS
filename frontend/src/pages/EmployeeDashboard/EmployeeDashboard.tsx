import React from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Footer2 from "../../components/Footer2";
import Calendar from "./Calendar";
import TodayAttendance from "./components/TodayAttendance";
import ApplyLeave from "./Sections/ApplyForLeave";
import WorkSummary from "./components/WorkSummary";
import AttendanceDetails from "./components/AttendanceDetails";
import RecentActivity from "./components/RecentActivity";
import MeetingSummary from "./components/MeetingSummary";
import { getDemoDashboard } from "../../lib/employeeDashboardDemo";
import {
  EMPLOYEE_ATTENDANCE_UPDATED_EVENT,
  getEmployeeAttendanceMonth,
} from "../../lib/employeeAttendanceStore";
import type { EmployeeDashboardData } from "../../types/Employee";
import useMyAttendance from "../../hooks/useMyAttendance";

const EmployeeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activePage, setActivePage] = React.useState("dashboard");
  const [dashboard, setDashboard] = React.useState<EmployeeDashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = React.useState(true);
  const [dashboardError, setDashboardError] = React.useState<string | null>(null);
  const {
    attendanceToday,
    loading: attendanceLoading,
    error: attendanceError,
    refresh: refreshAttendance,
    applyAction: applyAttendanceAction,
  } = useMyAttendance({ localOnly: true });
  const loadAttendanceMonth = React.useCallback(
    (date: Date) => getEmployeeAttendanceMonth(date),
    [],
  );
  const loading = dashboardLoading || attendanceLoading;

  const fetchDashboard = React.useCallback(async () => {
    try {
      setDashboardError(null);
      setDashboard(getDemoDashboard());
    } catch (demoError) {
      setDashboard(null);
      setDashboardError(demoError instanceof Error ? demoError.message : "Could not load demo dashboard data.");
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active="dashboard" />

      <main className="ml-60">
        <Header
          variant="dashboard"
          attendanceToday={attendanceToday}
          loading={loading}
          onRefresh={refreshAttendance}
        />

        <div className="space-y-6 p-6">
          {dashboardError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {dashboardError}
            </div>
          )}
          {attendanceError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {attendanceError}
            </div>
          )}

          {activePage === "dashboard" && (
            <>
              <TodayAttendance
                attendanceToday={attendanceToday}
                loading={loading}
                onRefresh={refreshAttendance}
                onAttendanceAction={applyAttendanceAction}
                onLeaveRequest={() => {
                  setActivePage("applyLeave");
                  navigate("/employee/apply-leave");
                }}
              />
              <WorkSummary
                summary={dashboard?.summary}
                taskSummary={dashboard?.taskSummary}
                attendanceToday={attendanceToday}
                loading={loading}
              />
              <AttendanceDetails
                loadMonth={loadAttendanceMonth}
                refreshEvent={EMPLOYEE_ATTENDANCE_UPDATED_EVENT}
              />

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <RecentActivity activities={dashboard?.recentActivity} loading={loading} />
                <MeetingSummary meetings={dashboard?.meetings} loading={loading} />
              </div>
            </>
          )}

          {activePage === "calendar" && <Calendar />}
          {activePage === "applyLeave" && <ApplyLeave />}
        </div>
        <Footer2 />
      </main>
    </div>
  );
};

export default EmployeeDashboard;