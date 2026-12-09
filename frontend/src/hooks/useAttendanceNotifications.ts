import React from "react";
import attendanceApi, {
  attendanceErrorMessage,
  type AttendanceNotification,
} from "../lib/attendanceApi";

export default function useAttendanceNotifications() {
  const [notifications, setNotifications] = React.useState<AttendanceNotification[]>([]);
  const [error, setError] = React.useState("");

  const refresh = React.useCallback(async () => {
    try {
      const response = await attendanceApi.get<{
        data: { notifications: AttendanceNotification[] };
      }>("/attendance/notifications");
      const loadedNotifications = response.data?.data?.notifications;
      if (!Array.isArray(loadedNotifications)) {
        throw new Error("Attendance notifications API returned an invalid response.");
      }
      setNotifications(loadedNotifications);
      setError("");
    } catch (requestError: unknown) {
      setError(attendanceErrorMessage(requestError, "Could not load attendance notifications."));
    }
  }, []);

  React.useEffect(() => {
    void Promise.resolve().then(refresh);
    const intervalId = window.setInterval(() => void refresh(), 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  const markAllRead = React.useCallback(async () => {
    if (!notifications.some((notification) => notification.unread)) return;
    try {
      await attendanceApi.post("/attendance/notifications/read");
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, unread: false })),
      );
      setError("");
    } catch (requestError: unknown) {
      setError(attendanceErrorMessage(requestError, "Could not update notification status."));
    }
  }, [notifications]);

  return {
    notifications,
    unreadCount: notifications.filter((notification) => notification.unread).length,
    error,
    refresh,
    markAllRead,
  };
}
