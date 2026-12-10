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

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function readSessionIdentity(): SessionIdentity {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem("hrms.demo.user");
    let user: Record<string, unknown> = {};
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        user = parsed as Record<string, unknown>;
      }
    }

    const token =
      window.localStorage.getItem("employeeToken") ||
      window.localStorage.getItem("token") ||
      window.sessionStorage.getItem("hrms.demo.accessToken");
    let claims: Record<string, unknown> = {};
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
  } catch (error) {
    console.error("Could not read the signed-in session identity.", error);
    return {};
  }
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

export function profileId(profile: EmployeeUser | null, session: SessionIdentity): string {
  return profile?.employeeCode || session.employeeCode || "—";
}
