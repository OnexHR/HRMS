import type { EmployeeUser } from "../../types/Employee";
import { readSessionIdentity } from "../../lib/sessionIdentity";

export type ManagerProfileEdits = Partial<{
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  emergencyContact: string;
  address: string;
  skills: string;
}>;

export const getManagerProfileStorageKey = (employee: EmployeeUser | null) => {
  const session = readSessionIdentity();
  const identity =
    session.id ??
    session._id ??
    session.employeeCode ??
    session.email ??
    employee?._id ??
    employee?.employeeCode ??
    employee?.email ??
    "current";
  return `manager-profile-local:${identity}`;
};

export const readManagerProfileEdits = (key: string): ManagerProfileEdits => {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const record = parsed as Record<string, unknown>;
    return {
      ...(typeof record.firstName === "string" ? { firstName: record.firstName } : {}),
      ...(typeof record.lastName === "string" ? { lastName: record.lastName } : {}),
      ...(typeof record.email === "string" ? { email: record.email } : {}),
      ...(typeof record.dateOfBirth === "string" ? { dateOfBirth: record.dateOfBirth } : {}),
      ...(typeof record.emergencyContact === "string" ? { emergencyContact: record.emergencyContact } : {}),
      ...(typeof record.address === "string" ? { address: record.address } : {}),
      ...(typeof record.skills === "string" ? { skills: record.skills } : {}),
    };
  } catch (error) {
    console.error("Could not read local manager profile edits.", error);
    return {};
  }
};
