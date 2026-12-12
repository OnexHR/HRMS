import type { EmployeeUser } from "../types/Employee";

export type SessionIdentity = {
  id?: string;
  _id?: string;
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
};

export type ProfileIdRole = "employee" | "manager" | "admin";

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function formatProfileId(value: string | null | undefined, role?: string): string {
  const id = text(value);
  if (!id) return "—";

  const normalizedRole = text(role).toLowerCase().replace(/[^a-z]/g, "");
  const prefix =
    normalizedRole === "manager"
      ? "MGR"
      : normalizedRole === "employee"
        ? "EMP"
        : ["admin", "hradmin", "hradministrator"].includes(normalizedRole)
          ? "ADM"
          : "";
  if (!prefix) return id;

  const prefixedId = id.match(/^(?:EMP|MGR|ADM)[-_]?(\d+)$/i);
  if (prefixedId) return `${prefix}${prefixedId[1]}`;
  if (/^\d+$/.test(id)) return `${prefix}${id}`;
  return id;
}

export function readSessionIdentity(): SessionIdentity {
  if (typeof window === "undefined") return {};
  let user: Record<string, unknown> = {};
  try {
    const raw = window.sessionStorage.getItem("hrms.demo.user");
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        user = parsed as Record<string, unknown>;
      }
    }
  } catch (error) {
    console.error("Could not read the signed-in session user.", error);
  }

  let claims: Record<string, unknown> = {};
  try {
    const token =
      window.localStorage.getItem("employeeToken") ||
      window.localStorage.getItem("token") ||
      window.sessionStorage.getItem("hrms.demo.accessToken");
    const payload = token?.split(".")[1];
    if (payload) {
      const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
      const parsedClaims: unknown = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(decoded, (character) => character.charCodeAt(0))),
      );
      if (typeof parsedClaims === "object" && parsedClaims !== null && !Array.isArray(parsedClaims)) {
        claims = parsedClaims as Record<string, unknown>;
      }
    }
  } catch (error) {
    console.error("Could not read the signed-in session token claims.", error);
  }

  const role = text(user.role) || text(claims.role);
  return {
    id: text(user.id),
    _id: text(user._id),
    employeeCode:
      text(user.employeeCode) ||
      text(claims.employeeCode) ||
      (role === "admin" ? "ADM001" : ""),
    firstName: text(user.firstName),
    lastName: text(user.lastName),
    name: text(user.name),
    fullName: text(user.fullName),
    email: text(user.email),
    role,
  };
}

export function profileDisplayName(
  profile: EmployeeUser | null,
  session: SessionIdentity,
  fallback: string,
): string {
  const profileName = `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`.trim();
  const sessionName =
    session.fullName ||
    session.name ||
    `${session.firstName ?? ""} ${session.lastName ?? ""}`.trim();
  const email = profile?.email || session.email || "";
  const emailName = email.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  return profileName || sessionName || emailName || fallback;
}

export function profileId(
  profile: EmployeeUser | null,
  session: SessionIdentity,
  role?: ProfileIdRole,
): string {
  return formatProfileId(
    profile?.employeeCode || session.employeeCode,
    role || profile?.role || session.role,
  );
}
