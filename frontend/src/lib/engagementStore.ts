import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from "../pages/HR-Admin/directoryData";

export const TEAM_ASSIGNMENTS_STORAGE_KEY =
  "hrms.employee-management.team-assignments.v1";
export const APPRECIATIONS_STORAGE_KEY = "hrms.engagement.appreciations.v1";
export const FEEDBACK_STORAGE_KEY = "hrms.engagement.feedback.v1";
export const ENGAGEMENT_DATA_EVENT = "hrms:engagement-data-changed";

export type EngagementPersonType = "employee" | "manager";

export type EngagementPerson = {
  employeeCode: string;
  name: string;
  department: string;
  designation: string;
  type: EngagementPersonType;
  image?: string;
  email?: string;
};

export type TeamAssignment = {
  managerId: string;
  teamName: string;
  projectName: string;
  employeeCodes: string[];
  updatedAt: string | null;
};

export type AppreciationRecord = {
  id: string;
  recipientEmployeeCode: string;
  recipientName: string;
  recipientType: EngagementPersonType;
  recipientDepartment: string;
  recipientDesignation: string;
  senderName: string;
  senderRole: string;
  reason: string;
  message: string;
  createdAt: string;
  likedAt?: string | null;
  replyText?: string;
  repliedAt?: string | null;
};

export type EmployeeFeedbackRecord = {
  id: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  rating: number;
  regarding: string;
  message: string;
  createdAt: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEngagementPersonType(value: unknown): value is EngagementPersonType {
  return value === "employee" || value === "manager";
}

function isTeamAssignment(value: unknown): value is TeamAssignment {
  if (!isRecord(value)) return false;
  return (
    typeof value.managerId === "string" &&
    typeof value.teamName === "string" &&
    typeof value.projectName === "string" &&
    Array.isArray(value.employeeCodes) &&
    value.employeeCodes.every((code) => typeof code === "string") &&
    (value.updatedAt === null || typeof value.updatedAt === "string")
  );
}

function isAppreciationRecord(value: unknown): value is AppreciationRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.recipientEmployeeCode === "string" &&
    typeof value.recipientName === "string" &&
    isEngagementPersonType(value.recipientType) &&
    typeof value.recipientDepartment === "string" &&
    typeof value.recipientDesignation === "string" &&
    typeof value.senderName === "string" &&
    typeof value.senderRole === "string" &&
    typeof value.reason === "string" &&
    typeof value.message === "string" &&
    typeof value.createdAt === "string" &&
    (value.likedAt === undefined ||
      value.likedAt === null ||
      typeof value.likedAt === "string") &&
    (value.replyText === undefined || typeof value.replyText === "string") &&
    (value.repliedAt === undefined ||
      value.repliedAt === null ||
      typeof value.repliedAt === "string")
  );
}

function isFeedbackRecord(value: unknown): value is EmployeeFeedbackRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.employeeCode === "string" &&
    typeof value.employeeName === "string" &&
    typeof value.department === "string" &&
    typeof value.rating === "number" &&
    value.rating >= 1 &&
    value.rating <= 5 &&
    typeof value.regarding === "string" &&
    typeof value.message === "string" &&
    typeof value.createdAt === "string"
  );
}

function readList<T>(
  key: string,
  label: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error(`Saved ${label} data is invalid.`);
  }

  if (!Array.isArray(value) || !value.every(isItem)) {
    throw new Error(`Saved ${label} data is invalid.`);
  }
  return value;
}

export function saveTeamAssignments(assignments: TeamAssignment[]) {
  window.localStorage.setItem(
    TEAM_ASSIGNMENTS_STORAGE_KEY,
    JSON.stringify(assignments),
  );
  window.dispatchEvent(new Event(ENGAGEMENT_DATA_EVENT));
}

function writeList<T>(key: string, records: T[]) {
  window.localStorage.setItem(key, JSON.stringify(records));
  window.dispatchEvent(new Event(ENGAGEMENT_DATA_EVENT));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function readAppreciations() {
  return readList(APPRECIATIONS_STORAGE_KEY, "appreciation", isAppreciationRecord);
}

export function ensureDemoAppreciations() {
  const savedRecords = readAppreciations();
  if (savedRecords.length > 0) return savedRecords;

  const demoRecords = [
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Proactive support",
      message: "Thank you for stepping in and helping the team meet an important deadline.",
      hoursAgo: 1,
    },
    {
      recipientEmployeeCode: "EMP002",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Reliable delivery",
      message: "You delivered the sprint work carefully and kept the team updated.",
      hoursAgo: 5,
    },
    {
      recipientEmployeeCode: "EMP004",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Creative problem solving",
      message: "Your solution simplified the workflow and improved the final result.",
      hoursAgo: 18,
    },
    {
      recipientEmployeeCode: "EMP005",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Team collaboration",
      message: "You supported your peers and helped the team stay aligned.",
      hoursAgo: 36,
    },
    {
      recipientEmployeeCode: "EMP006",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Thoughtful communication",
      message: "Your clear updates made the handoff smooth for everyone involved.",
      hoursAgo: 58,
    },
    {
      recipientEmployeeCode: "EMP003",
      senderName: "HR Admin",
      senderRole: "HR Admin",
      reason: "Strong leadership",
      message: "Your leadership helped the team stay focused and confident.",
      hoursAgo: 3,
    },
    {
      recipientEmployeeCode: "EMP003",
      senderName: "Ananya Bose",
      senderRole: "Manager",
      reason: "Excellent mentorship",
      message: "Your guidance helped new team members become productive quickly.",
      hoursAgo: 24,
    },
    {
      recipientEmployeeCode: "EMP003",
      senderName: "Tanya Kapoor",
      senderRole: "Manager",
      reason: "Cross-team support",
      message: "You made time to support another team and kept the work on track.",
      hoursAgo: 72,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "HR Admin",
      senderRole: "HR Admin",
      reason: "Excellent ownership",
      message: "Your ownership and attention to detail made a real difference this week.",
      hoursAgo: 4,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Sneha Roy",
      senderRole: "Employee",
      reason: "Team collaboration",
      message: "Thanks for sharing your knowledge and helping me resolve the deployment issue.",
      hoursAgo: 11,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Arjun Singh",
      senderRole: "Manager",
      reason: "Great presentation",
      message: "You explained the project results clearly and answered every question with confidence.",
      hoursAgo: 20,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Tanya Kapoor",
      senderRole: "Manager",
      reason: "Welcoming a new teammate",
      message: "Your thoughtful help made onboarding easier for our newest colleague.",
      hoursAgo: 48,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Priya Das",
      senderRole: "Employee",
      reason: "Creative problem solving",
      message: "Your design feedback helped us find a simpler solution for the team.",
      hoursAgo: 96,
    },
    {
      recipientEmployeeCode: "EMP001",
      senderName: "Ananya Bose",
      senderRole: "Manager",
      reason: "Going the extra mile",
      message: "Your willingness to support another team was noticed and appreciated.",
      hoursAgo: 168,
    },
    {
      recipientEmployeeCode: "EMP002",
      senderName: "HR Admin",
      senderRole: "HR Admin",
      reason: "Consistent quality",
      message: "Thank you for delivering reliable work and supporting your peers.",
      hoursAgo: 2,
    },
    {
      recipientEmployeeCode: "MGR011",
      senderName: "HR Admin",
      senderRole: "HR Admin",
      reason: "Leadership and mentorship",
      message: "Your guidance helped the team stay focused and confident.",
      hoursAgo: 8,
    },
    {
      recipientEmployeeCode: "EMP015",
      senderName: "Rohan Mehta",
      senderRole: "Manager",
      reason: "Reliable delivery",
      message: "You completed the release work carefully and kept everyone updated.",
      hoursAgo: 30,
    },
    {
      recipientEmployeeCode: "EMP016",
      senderName: "Tanya Kapoor",
      senderRole: "Manager",
      reason: "Thoughtful communication",
      message: "Your clear updates made the handoff smooth for everyone involved.",
      hoursAgo: 72,
    },
    {
      recipientEmployeeCode: "EMP013",
      senderName: "Karan Malhotra",
      senderRole: "Manager",
      reason: "Design excellence",
      message: "Your attention to user needs strengthened the final design.",
      hoursAgo: 120,
    },
  ].map((seed, index): AppreciationRecord => {
    const recipient = [
      ...INITIAL_EMPLOYEES,
      ...INITIAL_MANAGERS,
    ].find((person) => person.employeeCode === seed.recipientEmployeeCode);
    if (!recipient) {
      throw new Error(
        `Could not find demo appreciation recipient ${seed.recipientEmployeeCode}.`,
      );
    }

    return {
      id: `demo-appreciation-${index + 1}`,
      recipientEmployeeCode: recipient.employeeCode,
      recipientName: recipient.name,
      recipientType: recipient.type,
      recipientDepartment: recipient.department,
      recipientDesignation: recipient.designation,
      senderName: seed.senderName,
      senderRole: seed.senderRole,
      reason: seed.reason,
      message: seed.message,
      createdAt: new Date(Date.now() - seed.hoursAgo * 60 * 60 * 1000).toISOString(),
    };
  });

  writeList(APPRECIATIONS_STORAGE_KEY, demoRecords);
  return demoRecords;
}

export function appendAppreciation(
  record: Omit<AppreciationRecord, "id">,
) {
  const next = [{ ...record, id: createId() }, ...readAppreciations()];
  writeList(APPRECIATIONS_STORAGE_KEY, next);
  return next;
}

export function updateAppreciation(
  id: string,
  updates: Pick<AppreciationRecord, "likedAt" | "replyText" | "repliedAt">,
) {
  const records = readAppreciations();
  const existing = records.find((record) => record.id === id);
  if (!existing) throw new Error("This appreciation record no longer exists.");

  const updated = { ...existing, ...updates };
  writeList(
    APPRECIATIONS_STORAGE_KEY,
    records.map((record) => (record.id === id ? updated : record)),
  );
  return updated;
}

export function readFeedbackRecords() {
  return readList(FEEDBACK_STORAGE_KEY, "feedback", isFeedbackRecord);
}

export function appendFeedback(
  record: Omit<EmployeeFeedbackRecord, "id">,
) {
  const next = [{ ...record, id: createId() }, ...readFeedbackRecords()];
  writeList(FEEDBACK_STORAGE_KEY, next);
  return next;
}

export function createDefaultTeamAssignments(): TeamAssignment[] {
  const managerIds = new Set(
    INITIAL_MANAGERS.map((manager) => manager.employeeCode),
  );
  const eligibleEmployees = INITIAL_EMPLOYEES.filter(
    (employee) =>
      !managerIds.has(employee.employeeCode) && employee.status === "Active",
  );

  return INITIAL_MANAGERS.map((manager) => ({
    managerId: manager.employeeCode,
    teamName: `${manager.name}'s team`,
    projectName: "",
    employeeCodes: eligibleEmployees
      .filter(
        (employee) => employee.reportingManagerId === manager.employeeCode,
      )
      .map((employee) => employee.employeeCode),
    updatedAt: null,
  }));
}

export function readTeamAssignments(): TeamAssignment[] {
  const raw = window.localStorage.getItem(TEAM_ASSIGNMENTS_STORAGE_KEY);
  if (!raw) return createDefaultTeamAssignments();

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved team assignments are invalid.");
  }

  if (!Array.isArray(value) || !value.every(isTeamAssignment)) {
    throw new Error("Saved team assignments are invalid.");
  }
  return value;
}

function readDemoUser() {
  const raw = window.sessionStorage.getItem("hrms.demo.user");
  if (!raw) return null;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved sign-in profile is invalid.");
  }
  return isRecord(value) ? value : null;
}

function readTokenClaims() {
  const token =
    window.localStorage.getItem("employeeToken") ??
    window.sessionStorage.getItem("hrms.demo.accessToken") ??
    window.localStorage.getItem("token");
  const payload = token?.split(".")[1];
  if (!payload) return null;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(decoded, (character) =>
      character.charCodeAt(0),
    );
    const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return isRecord(claims) ? claims : null;
  } catch {
    return null;
  }
}

export function resolveEngagementPerson(
  employee: Record<string, unknown> | null,
): EngagementPerson | null {
  const sessionUser = readDemoUser();
  const claims = readTokenClaims();
  const employeeCode = [
    employee?.employeeCode,
    sessionUser?.employeeCode,
    claims?.employeeCode,
  ].find((value): value is string => typeof value === "string" && value !== "");
  const fullName = [
    employee?.name,
    [employee?.firstName, employee?.lastName]
      .filter((part): part is string => typeof part === "string" && part !== "")
      .join(" "),
    [sessionUser?.firstName, sessionUser?.lastName]
      .filter((part): part is string => typeof part === "string" && part !== "")
      .join(" "),
  ].find((value): value is string => typeof value === "string" && value !== "");
  const email = [employee?.email, sessionUser?.email].find(
    (value): value is string => typeof value === "string" && value !== "",
  );

  const directory = [...INITIAL_EMPLOYEES, ...INITIAL_MANAGERS];
  const matchedPerson = directory.find(
    (person) =>
      (employeeCode && person.employeeCode === employeeCode) ||
      (email && person.email.toLowerCase() === email.toLowerCase()) ||
      (fullName && person.name.toLowerCase() === fullName.toLowerCase()),
  );
  if (matchedPerson) return matchedPerson;

  if (!employeeCode) return null;
  const role = employee?.role ?? sessionUser?.role ?? claims?.role;
  return {
    employeeCode,
    name: fullName || employeeCode,
    department:
      typeof employee?.department === "string" ? employee.department : "",
    designation:
      typeof employee?.designation === "string" ? employee.designation : "",
    type: role === "manager" ? "manager" : "employee",
  };
}

export function readCurrentSenderName(fallback = "HR Admin") {
  const user = readDemoUser();
  const name = [
    user?.name,
    [user?.firstName, user?.lastName]
      .filter((part): part is string => typeof part === "string" && part !== "")
      .join(" "),
  ].find((value): value is string => typeof value === "string" && value !== "");
  return name || fallback;
}
