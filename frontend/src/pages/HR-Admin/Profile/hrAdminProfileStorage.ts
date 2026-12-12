import type { EmployeeUser } from "../../../types/Employee";
import { readSessionIdentity } from "../../../lib/sessionIdentity";

export const getHrAdminProfileCacheKey = (employee: EmployeeUser | null) => {
  const session = readSessionIdentity();
  const identity =
    session.id ??
    session._id ??
    session.email ??
    session.employeeCode ??
    employee?._id ??
    employee?.email ??
    employee?.employeeCode ??
    "current";
  return `hrms_hr_admin_profile_v1:${encodeURIComponent(identity.toLowerCase())}`;
};

export const readHrAdminProfileName = (employee: EmployeeUser | null) => {
  try {
    const cached = localStorage.getItem(getHrAdminProfileCacheKey(employee));
    if (!cached) return "";
    const parsed: unknown = JSON.parse(cached);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return "";
    const profile = parsed as Record<string, unknown>;
    const firstName = typeof profile.firstName === "string" ? profile.firstName : "";
    const lastName = typeof profile.lastName === "string" ? profile.lastName : "";
    return `${firstName} ${lastName}`.trim();
  } catch (error) {
    console.error("Could not read the cached HR Admin profile name.", error);
    return "";
  }
};
