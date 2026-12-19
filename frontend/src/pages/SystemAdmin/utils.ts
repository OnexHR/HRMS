import type { Registration, RequestStatus, ReviewableRequestStatus } from "./systemAdminData";

export const dateLabel = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
export const shortDate = (value: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value));
export const idFor = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}`;

export function canReviewRegistration(status: RequestStatus): status is ReviewableRequestStatus {
  return status === "Pending Verification"
    || status === "Under Review"
    || status === "Awaiting Applicant Response";
}

export function updateRegistrationStatus(request: Registration, status: RequestStatus): Registration {
  return { ...request, registrationStatus: status };
}

export function reverseRegistrationDecision(): ReviewableRequestStatus {
  return "Pending Verification";
}

export function organizationMonogram(name: string) {
  return name.split(/\s+/).filter((word) => /[a-z0-9]/i.test(word)).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}
