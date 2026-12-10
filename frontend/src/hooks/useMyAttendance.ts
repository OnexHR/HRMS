import React from "react";
import attendanceApi, { attendanceErrorMessage } from "../lib/attendanceApi";
import type { DemoAttendanceAction } from "../lib/employeeDashboardDemo";
import {
  applyEmployeeAttendanceAction,
  EMPLOYEE_ATTENDANCE_UPDATED_EVENT,
  getEmployeeAttendanceToday,
} from "../lib/employeeAttendanceStore";
import type { AttendanceToday } from "../types/Employee";

const ATTENDANCE_STATUS_KEY = "employee_attendance_status";

const broadcastStatus = (status: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(ATTENDANCE_STATUS_KEY, status);
  window.dispatchEvent(new Event(EMPLOYEE_ATTENDANCE_UPDATED_EVENT));
};

type UseMyAttendanceOptions = {
  localOnly?: boolean;
};

const endpoints: Record<DemoAttendanceAction, string> = {
  "check-in": "/attendance/check-in",
  "check-out": "/attendance/check-out",
  "break-start": "/attendance/break/start",
  "break-end": "/attendance/break/end",
};

export function useMyAttendance({ localOnly = false }: UseMyAttendanceOptions = {}) {
  const [attendanceToday, setAttendanceToday] = React.useState<AttendanceToday | undefined>();
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      if (localOnly) {
        setAttendanceToday(getEmployeeAttendanceToday());
      } else {
        const response = await attendanceApi.get<{ data: { attendance: AttendanceToday } }>("/attendance/today");
        setAttendanceToday(response.data.data.attendance);
      }
      setError(null);
    } catch (requestError: unknown) {
      setError(
        localOnly
          ? requestError instanceof Error ? requestError.message : "Could not load your attendance."
          : attendanceErrorMessage(requestError, "Could not load your attendance."),
      );
    } finally {
      setLoading(false);
    }
  }, [localOnly]);

  React.useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  React.useEffect(() => {
    const sync = () => void refresh();
    window.addEventListener(EMPLOYEE_ATTENDANCE_UPDATED_EVENT, sync);
    return () => window.removeEventListener(EMPLOYEE_ATTENDANCE_UPDATED_EVENT, sync);
  }, [refresh]);

  const runAction = React.useCallback(
    async (endpoint: string, status: string, action: DemoAttendanceAction) => {
      setBusy(true);
      setError(null);
      try {
        if (localOnly) {
          applyEmployeeAttendanceAction(action);
        } else {
          await attendanceApi.post(endpoint);
          broadcastStatus(status);
        }
        await refresh();
      } catch (requestError: unknown) {
        setError(attendanceErrorMessage(requestError, "That action could not be completed."));
      } finally {
        setBusy(false);
      }
    },
    [localOnly, refresh],
  );

  const checkIn = React.useCallback(
    () => runAction("/attendance/check-in", "online", "check-in"),
    [runAction],
  );
  const checkOut = React.useCallback(
    () => runAction("/attendance/check-out", "offline", "check-out"),
    [runAction],
  );

  const checkedIn = Boolean(attendanceToday?.checkIn && !attendanceToday?.checkOut);
  const onBreak = attendanceToday?.status === "on_break";

  const applyAction = React.useCallback(
    (action: DemoAttendanceAction) => {
      if (!localOnly) throw new Error("Local attendance storage is not enabled.");
      applyEmployeeAttendanceAction(action);
    },
    [localOnly],
  );

  return { attendanceToday, loading, busy, error, refresh, checkIn, checkOut, checkedIn, onBreak, applyAction };
}

export default useMyAttendance;
