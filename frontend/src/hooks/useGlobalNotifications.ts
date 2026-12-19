import { useEffect, useState } from "react";
import {
  GLOBAL_NOTIFICATIONS_CHANGED_EVENT,
  readGlobalNotificationStore,
} from "../lib/globalNotificationStore";
import type { GlobalNotification } from "../pages/SystemAdmin/systemAdminData";

export type GlobalNotificationRecipientRole = "Employee" | "Manager" | "Organization Admin" | "HR Admin";

function matchesAudience(audience: string, role: GlobalNotificationRecipientRole) {
  const normalizedAudience = audience.trim().toLowerCase();
  if (normalizedAudience === "all organizations") return true;
  if (role === "Manager" && normalizedAudience === "managers") return true;
  if (
    role === "Organization Admin" &&
    (normalizedAudience === "organization admins" ||
      normalizedAudience === "new organizations" ||
      normalizedAudience.endsWith(" — organization admins"))
  ) return true;
  return false;
}

export function useGlobalNotifications(role: GlobalNotificationRecipientRole) {
  const [storedNotifications, setStoredNotifications] = useState<GlobalNotification[]>(
    () => readGlobalNotificationStore() ?? [],
  );

  useEffect(() => {
    const refresh = () => setStoredNotifications(readGlobalNotificationStore() ?? []);
    window.addEventListener(GLOBAL_NOTIFICATIONS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(GLOBAL_NOTIFICATIONS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return storedNotifications.filter(
    (notification) =>
      (notification.channel === "In-app" || notification.channel === "Both") &&
      matchesAudience(notification.audience, role),
  );
}
