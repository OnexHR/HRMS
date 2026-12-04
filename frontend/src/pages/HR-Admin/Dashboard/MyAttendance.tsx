import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import TodayAttendance from "../../EmployeeDashboard/components/TodayAttendance";
import AttendanceDetails from "../../EmployeeDashboard/components/AttendanceDetails";
import {
  applyHrAdminAttendanceAction,
  getHrAdminAttendanceMonth,
  getHrAdminAttendanceToday,
} from "../../../lib/hrAdminAttendanceStore";

const MyAttendance: React.FC = () => {
  const navigate = useNavigate();
  const [attendanceState, setAttendanceState] = useState(() => {
    try {
      return { attendanceToday: getHrAdminAttendanceToday(), error: null as string | null };
    } catch (loadError) {
      return {
        attendanceToday: undefined,
        error: loadError instanceof Error ? loadError.message : "Could not load your attendance.",
      };
    }
  });

  const refresh = useCallback(async () => {
    try {
      setAttendanceState({ attendanceToday: getHrAdminAttendanceToday(), error: null });
    } catch (loadError) {
      setAttendanceState({
        attendanceToday: undefined,
        error: loadError instanceof Error ? loadError.message : "Could not load your attendance.",
      });
    }
  }, []);

  const loadMonth = useCallback((date: Date) => getHrAdminAttendanceMonth(date), []);

  return (
    <section className="space-y-3">
      {attendanceState.error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {attendanceState.error}
        </p>
      )}
      <TodayAttendance
        attendanceToday={attendanceState.attendanceToday}
        onRefresh={refresh}
        onLeaveRequest={() => navigate("/admin/leave-request")}
        onAttendanceAction={(action) => applyHrAdminAttendanceAction(action)}
      />
      <AttendanceDetails
        title="My Attendance Details"
        loadMonth={loadMonth}
        refreshEvent="hr-admin-attendance-status-change"
      />
      <p className="text-xs text-slate-500">
        HR Admin attendance is saved in this browser for the current demo.
      </p>
    </section>
  );
};

export default MyAttendance;
