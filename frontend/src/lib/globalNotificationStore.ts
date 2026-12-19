import type { GlobalNotification } from "../pages/SystemAdmin/systemAdminData";

const STORAGE_KEY = "hrms.system-admin.global-notifications.v1";
export const GLOBAL_NOTIFICATIONS_CHANGED_EVENT = "hrms:global-notifications-changed";

function isGlobalNotification(value: unknown): value is GlobalNotification {
  if (typeof value !== "object" || value === null) return false;
  const notification = value as Record<string, unknown>;
  return (
    typeof notification.id === "string" &&
    typeof notification.title === "string" &&
    typeof notification.message === "string" &&
    typeof notification.audience === "string" &&
    typeof notification.createdAt === "string" &&
    (notification.channel === "In-app" || notification.channel === "Email" || notification.channel === "Both") &&
    (notification.status === "Sent" || notification.status === "Scheduled")
  );
}

export function readGlobalNotificationStore(): GlobalNotification[] | null {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) return null;

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isGlobalNotification)) {
    throw new Error("Saved global notifications have an invalid format.");
  }
  return parsed;
}

export function writeGlobalNotificationStore(notifications: GlobalNotification[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new Event(GLOBAL_NOTIFICATIONS_CHANGED_EVENT));
}
