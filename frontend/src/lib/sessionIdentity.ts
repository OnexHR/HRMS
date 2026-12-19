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
  sourceRole?: string;
  designation?: string;
  title?: string;
  organizationName?: string;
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
    sourceRole: text(user.sourceRole) || text(claims.role) || role,
    designation: text(user.designation) || text(claims.designation),
    title: text(user.title) || text(claims.title),
    organizationName: text(user.organizationName),
  };
}

export function isOrganizationFounder(profile: { name: string; email: string }): boolean {
  const identity = readSessionIdentity();
  const role = (identity.sourceRole || identity.role || "").toLowerCase().replace(/[^a-z]/g, "");
  if (role === "organization") return true;
  if (["founder", "founderceo", "founderandceo"].includes(role)) return true;
  if (["organizationadmin", "orgadmin", "cofounder", "admin", "hradmin", "manager", "employee"].includes(role)) {
    return false;
  }

  const designation = (identity.designation || identity.title || "").toLowerCase().replace(/[^a-z]/g, "");
  const email = identity.email?.trim().toLowerCase();
  if (email && email === profile.email.trim().toLowerCase()) return true;

  const identityNames = [
    identity.fullName,
    identity.name,
    `${identity.firstName ?? ""} ${identity.lastName ?? ""}`,
  ];
  const name = identityNames.find((candidate) => {
    const normalized = candidate?.trim().toLowerCase();
    return normalized && !["organization", "organization admin"].includes(normalized);
  });
  if (name?.trim().toLowerCase() === profile.name.trim().toLowerCase()) return true;
  if (designation.startsWith("founder") && !designation.startsWith("cofounder")) return true;

  return false;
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
