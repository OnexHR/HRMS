import type { DemoEmployeeTask } from "./employeeTaskDemo";
import type { OrgData, OrgEvent, OrgTask } from "../pages/OrgDashboard/data";

export const ORG_DEMO_STORAGE_KEY = "onexhr.org.demo.v2";

function isOrgEvent(value: unknown): value is OrgEvent {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const event = value as Record<string, unknown>;
  return (
    typeof event.id === "string" &&
    typeof event.title === "string" &&
    typeof event.date === "string" &&
    typeof event.startTime === "string" &&
    typeof event.endTime === "string" &&
    typeof event.location === "string" &&
    typeof event.status === "string"
  );
}

export function readOrgDashboardEvents(): OrgEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORG_DEMO_STORAGE_KEY);
    if (!raw) return [];
    const stored: unknown = JSON.parse(raw);
    if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return [];
    const events = (stored as Record<string, unknown>).events;
    return Array.isArray(events) ? events.filter(isOrgEvent) : [];
  } catch (error) {
    console.error("Could not read Organization Dashboard events.", error);
    return [];
  }
}

function storedActor(): Record<string, unknown> | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.sessionStorage.getItem("hrms.demo.user") ??
    window.localStorage.getItem("employee");
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch (error) {
    console.error("Could not read the signed-in HR Admin identity.", error);
    return null;
  }
}

function actorText(actor: Record<string, unknown>, key: string): string {
  return typeof actor[key] === "string" ? (actor[key] as string).trim() : "";
}

export function readOrgTaskAssignments(): OrgTask[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORG_DEMO_STORAGE_KEY);
    if (!raw) return [];
    const stored = JSON.parse(raw) as Partial<OrgData>;
    if (!Array.isArray(stored.tasks)) return [];

    const actor = storedActor();
    if (!actor || !Array.isArray(stored.admins)) return [];
    const ids = [
      actorText(actor, "id"),
      actorText(actor, "_id"),
      actorText(actor, "employeeCode"),
    ].filter(Boolean);
    const email = actorText(actor, "email").toLowerCase();
    const name =
      actorText(actor, "name") ||
      actorText(actor, "fullName") ||
      [actorText(actor, "firstName"), actorText(actor, "lastName")]
        .filter(Boolean)
        .join(" ");
    const matchedAdmin = stored.admins.find(
      (admin) =>
        ids.includes(admin.id) ||
        (email && admin.email.toLowerCase() === email) ||
        (name && admin.name.toLowerCase() === name.toLowerCase()),
    );
    if (!matchedAdmin || !matchedAdmin.role.startsWith("HR")) return [];
    return stored.tasks.filter((task) => task.assignedTo === matchedAdmin.id);
  } catch (error) {
    console.error("Could not read Organization Admin task assignments.", error);
    return [];
  }
}

export function persistOrgTaskStatuses(tasks: ReadonlyArray<{ _id?: string; status: DemoEmployeeTask["status"] }>): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(ORG_DEMO_STORAGE_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw) as Partial<OrgData>;
    if (!Array.isArray(stored.tasks)) return;
    const statuses = new Map<string, DemoEmployeeTask["status"]>();
    tasks.forEach((task) => {
      if (task._id) statuses.set(task._id, task.status);
    });
    const updated = stored.tasks.map((task) => {
      const status = statuses.get(task.id);
      return status ? { ...task, status } : task;
    });
    window.localStorage.setItem(ORG_DEMO_STORAGE_KEY, JSON.stringify({ ...stored, tasks: updated }));
  } catch (error) {
    console.error("Could not save Organization Admin task progress.", error);
  }
}
