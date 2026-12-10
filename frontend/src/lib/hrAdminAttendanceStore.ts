import type { DemoAttendanceAction } from "./employeeDashboardDemo";
import type { AttendanceToday } from "../types/Employee";

const STORAGE_KEY = "hrms_hr_admin_attendance_demo_v1";
const STANDARD_DAY_MINUTES = 540;
export const HR_ADMIN_ATTENDANCE_UPDATED_EVENT = "hr-admin-attendance-status-change";

type AttendanceDay = {
  checkIn: string | null;
  checkOut: string | null;
  breakStart: string | null;
  breakMinutes: number;
};

type AttendanceStore = {
  days: Record<string, AttendanceDay>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAttendanceDay(value: unknown): value is AttendanceDay {
  if (!isRecord(value)) return false;
  return (
    (value.checkIn === null || typeof value.checkIn === "string") &&
    (value.checkOut === null || typeof value.checkOut === "string") &&
    (value.breakStart === null || typeof value.breakStart === "string") &&
    typeof value.breakMinutes === "number" &&
    Number.isFinite(value.breakMinutes) &&
    value.breakMinutes >= 0
  );
}

function isAttendanceStore(value: unknown): value is AttendanceStore {
  return (
    isRecord(value) &&
    isRecord(value.days) &&
    Object.entries(value.days).every(
      ([date, day]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && isAttendanceDay(day),
    )
  );
}

function readStore(): AttendanceStore {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { days: {} };

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved HR Admin attendance data is invalid. Clear this browser's local storage to continue.");
  }

  if (!isAttendanceStore(value)) {
    throw new Error("Saved HR Admin attendance data is invalid. Clear this browser's local storage to continue.");
  }
  return value;
}

function dayKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function workingMinutes(day?: AttendanceDay) {
  if (!day?.checkIn) return 0;
  const start = new Date(day.checkIn).getTime();
  const endValue = day.checkOut ?? day.breakStart;
  const end = endValue ? new Date(endValue).getTime() : Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error("Saved HR Admin attendance contains an invalid time.");
  }
  return Math.max(0, Math.floor((end - start - day.breakMinutes * 60000) / 60000));
}

function formatMinutes(minutes: number) {
  const total = Math.max(0, Math.floor(minutes));
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

export function getHrAdminAttendanceToday(): AttendanceToday {
  const today = new Date();
  const day = readStore().days[dayKey(today)];
  const minutes = workingMinutes(day);

  return {
    status: day?.breakStart ? "on_break" : day?.checkIn ? "present" : "absent",
    checkIn: day?.checkIn ?? null,
    checkOut: day?.checkOut ?? null,
    breakStart: day?.breakStart ?? null,
    breakMinutes: day?.breakMinutes ?? 0,
    workingMinutes: minutes,
    overtimeMinutes: Math.max(0, minutes - STANDARD_DAY_MINUTES),
  };
}

export function getHrAdminAttendanceMonth(date: Date) {
  const prefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-`;
  const dayMap = Object.fromEntries(
    Object.entries(readStore().days)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, day]) => {
        const minutes = workingMinutes(day);
        return [
          key,
          {
            date: key,
            status: day.checkIn ? "present" : "absent",
            checkIn: day.checkIn,
            checkOut: day.checkOut,
            workingHours: formatMinutes(minutes),
            breakTime: formatMinutes(day.breakMinutes),
            overtime: formatMinutes(Math.max(0, minutes - STANDARD_DAY_MINUTES)),
            tasksCompleted: 0,
          },
        ];
      }),
  );
  return dayMap;
}

export function applyHrAdminAttendanceAction(action: DemoAttendanceAction) {
  const store = readStore();
  const key = dayKey(new Date());
  const day = store.days[key] ?? {
    checkIn: null,
    checkOut: null,
    breakStart: null,
    breakMinutes: 0,
  };
  const now = new Date().toISOString();

  switch (action) {
    case "check-in":
      if (day.checkIn && !day.checkOut) throw new Error("You are already checked in.");
      day.checkIn = now;
      day.checkOut = null;
      day.breakStart = null;
      day.breakMinutes = 0;
      break;
    case "check-out":
      if (!day.checkIn || day.checkOut) throw new Error("Check in before checking out.");
      if (day.breakStart) {
        day.breakMinutes += Math.max(0, (Date.now() - new Date(day.breakStart).getTime()) / 60000);
        day.breakStart = null;
      }
      day.checkOut = now;
      break;
    case "break-start":
      if (!day.checkIn || day.checkOut || day.breakStart) {
        throw new Error("A break can only start while checked in.");
      }
      day.breakStart = now;
      break;
    case "break-end":
      if (!day.breakStart) throw new Error("There is no active break to end.");
      day.breakMinutes += Math.max(0, (Date.now() - new Date(day.breakStart).getTime()) / 60000);
      day.breakStart = null;
      break;
  }

  store.days[key] = day;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(HR_ADMIN_ATTENDANCE_UPDATED_EVENT));
}
