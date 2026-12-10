import axios from "axios";

export type AttendanceStatus =
  "present" | "absent" | "late" | "half_day" | "leave" | "on_break" | "on_call";

export type AttendancePersonRole = "employee" | "manager" | "hr_admin";

export type AttendanceDirectoryPerson = {
  employeeCode: string;
  name: string;
  department: string;
  role: AttendancePersonRole;
  image?: string;
};

export type AttendanceRecord = {
  _id: string;
  employeeCode: string;
  personRole: AttendancePersonRole;
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  breakMinutes: number;
  workingMinutes: number;
  overtimeMinutes: number;
  manualOverride: boolean;
  manualOvertime?: boolean | null;
  manualUpdatedAt?: string | null;
  note?: string;
  updatedAt?: string;
};

export type AttendanceToday = {
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  isCheckedIn: boolean;
  isOnBreak: boolean;
  breakStart: string | null;
  breakMinutes: number;
  workingMinutes: number;
  overtimeMinutes: number;
};

export type AttendanceNotification = {
  id: string;
  date: string;
  status: AttendanceStatus;
  note: string;
  updatedAt: string;
  unread: boolean;
};

const configuredApiUrl = import.meta.env.VITE_API_URL as string | undefined;
const configuredApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
const origin =
  configuredApiBase ??
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:4000");
const baseURL = (configuredApiUrl ?? `${origin.replace(/\/$/, "")}/api/v1`).replace(/\/$/, "");

const attendanceApi = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

let redirectingAfterUnauthorized = false;

attendanceApi.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("employeeToken") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("hrms.demo.accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

attendanceApi.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      typeof window !== "undefined" &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      window.location.pathname.startsWith("/employee")
    ) {
      localStorage.removeItem("employeeToken");
      localStorage.removeItem("token");
      localStorage.removeItem("employee");
      sessionStorage.removeItem("hrms.demo.accessToken");
      sessionStorage.removeItem("hrms.demo.user");
      if (!redirectingAfterUnauthorized) {
        redirectingAfterUnauthorized = true;
        window.location.replace("/");
      }
    }
    return Promise.reject(error);
  },
);

export function attendanceErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ error?: { message?: string }; message?: string }>(error)) {
    return error.response?.data?.error?.message ?? error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export function isAttendanceStorageUnavailable(error: unknown) {
  return (
    axios.isAxiosError<{ error?: { code?: string } }>(error) &&
    error.response?.status === 503 &&
    error.response.data?.error?.code === "DATABASE_UNAVAILABLE"
  );
}

export default attendanceApi;
