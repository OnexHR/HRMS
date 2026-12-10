import React from "react";
import attendanceApi, { attendanceErrorMessage } from "../lib/attendanceApi";
import type { AttendanceToday } from "../types/Employee";

const ATTENDANCE_STATUS_KEY = "employee_attendance_status";
const ATTENDANCE_STATUS_EVENT = "employee-attendance-status-change";

// Check in/out is shared with the employee dashboard: the stored status is a
// hint for headers, while /attendance/today remains the source of truth.
const broadcastStatus = (status: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(ATTENDANCE_STATUS_KEY, status);
  window.dispatchEvent(new Event(ATTENDANCE_STATUS_EVENT));
};

export function useMyAttendance() {
  const [attendanceToday, setAttendanceToday] = React.useState<AttendanceToday | undefined>();
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const response = await attendanceApi.get<{ data: { attendance: AttendanceToday } }>("/attendance/today");
      const attendance = response.data?.data?.attendance;
      if (!attendance || typeof attendance !== "object") {
        throw new Error("Attendance API returned an invalid response.");
      }
      setAttendanceToday(attendance);
      setError(null);
    } catch (requestError: unknown) {
      setError(attendanceErrorMessage(requestError, "Could not load your attendance."));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  React.useEffect(() => {
    const sync = () => void refresh();
    window.addEventListener(ATTENDANCE_STATUS_EVENT, sync);
    return () => window.removeEventListener(ATTENDANCE_STATUS_EVENT, sync);
  }, [refresh]);

  const runAction = React.useCallback(
    async (endpoint: string, status: string) => {
      setBusy(true);
      setError(null);
      try {
        await attendanceApi.post(endpoint);
        broadcastStatus(status);
        await refresh();
      } catch (requestError: unknown) {
        setError(attendanceErrorMessage(requestError, "That action could not be completed."));
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const checkIn = React.useCallback(() => runAction("/attendance/check-in", "online"), [runAction]);
  const checkOut = React.useCallback(() => runAction("/attendance/check-out", "offline"), [runAction]);

  const checkedIn = Boolean(attendanceToday?.checkIn && !attendanceToday?.checkOut);
  const onBreak = attendanceToday?.status === "on_break";

  return { attendanceToday, loading, busy, error, refresh, checkIn, checkOut, checkedIn, onBreak };
}

export default useMyAttendance;
