/**
 * Organization dashboard — dummy data and the page list.
 *
 * Front-end only: everything here is sample data for "Acme Technologies".
 * `store.tsx` holds it in state (kept in this browser) and is the one seam to
 * swap for API calls when the backend is connected.
 */
import {
  BarChart3,
  Briefcase,
  Building,
  Building2,
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Megaphone,
  PartyPopper,
  Settings,
  ShieldCheck,
  Trophy,
  UserCheck,
  UserCog,
  UserRound,
  Users2,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* ---------- menu (sidebar, header search and breadcrumbs all read this) ---------- */
export type NavItem = { path: string; label: string; icon: LucideIcon; description: string };
export const ORG_ROOT = "/org";
export const NAV: NavItem[] = [
  { path: "", label: "Overview", icon: LayoutDashboard, description: "Organization overview" },
  { path: "co-founders", label: "Organization Admins", icon: Users2, description: "Manage organization administrators with organization-wide access" },
  { path: "employees", label: "Employee Management", icon: Users2, description: "Directory, onboarding and exits" },
  { path: "admins", label: "HR & Managers", icon: UserCog, description: "Invite and manage HR admins and managers" },
  { path: "tasks", label: "Assign Work", icon: ListChecks, description: "Assign and track work for HR admins" },
  { path: "departments", label: "Departments", icon: Building2, description: "Departments and organization structure" },
  { path: "recruitment", label: "Recruitment & Hiring", icon: Briefcase, description: "Job openings and candidates" },
  { path: "attendance", label: "Attendance", icon: CalendarCheck2, description: "Daily attendance and regularizations" },
  { path: "leaves", label: "Leave Management", icon: ClipboardList, description: "Leave requests and policy" },
  { path: "holidays", label: "Holidays", icon: CalendarDays, description: "Organization holiday calendar" },
  { path: "events", label: "Events", icon: PartyPopper, description: "Schedule and manage organization events" },
  { path: "payroll", label: "Payroll & Compensation", icon: Wallet, description: "Pay runs and salaries" },
  { path: "performance", label: "Performance", icon: Trophy, description: "Review cycles and ratings" },
  { path: "announcements", label: "Announcements", icon: Megaphone, description: "Company-wide updates" },
  { path: "reports", label: "Reports", icon: BarChart3, description: "Workforce reports and exports" },
  { path: "roles", label: "Roles & Permissions", icon: ShieldCheck, description: "Who can do what" },
  { path: "profile", label: "Profile", icon: UserRound, description: "Organization founder profile and contact details" },
  { path: "settings", label: "Settings", icon: Settings, description: "Organization preferences, billing, security and help" },
  { path: "help-support", label: "Help & Support", icon: LifeBuoy, description: "Organization support and frequently asked questions" },
];
/** Deep links that live inside a page's tabs, so the header search can find them. */
export const SHORTCUTS: Array<{ label: string; description: string; to: string; icon: LucideIcon }> = [
  { label: "Onboarding & Exits", description: "Employees → joiners and leavers", to: "/org/employees?tab=transitions", icon: UserCheck },
  { label: "Organization profile", description: "Settings → company details and locations", to: "/org/settings?tab=organization", icon: Building },
  { label: "Plan & billing", description: "Settings → subscription and invoices", to: "/org/settings?tab=billing", icon: Wallet },
  { label: "Audit log", description: "Settings → every change, who and when", to: "/org/settings?tab=audit", icon: ShieldCheck },
  { label: "Regularizations", description: "Attendance → correction requests", to: "/org/attendance?tab=regularizations", icon: CalendarCheck2 },
];
export const orgPath = (path: string) => (path ? `${ORG_ROOT}/${path}` : ORG_ROOT);

/* ---------- types ---------- */
export type AttendanceMark = "Present" | "Late" | "Absent" | "On Leave";
export type Employee = {
  id: string; name: string; email: string; phone: string; department: string; designation: string;
  manager: string; status: "Active" | "On Leave" | "Probation" | "Inactive"; joinDate: string; dateOfBirth?: string; location: string;
  salary: number; attendance: AttendanceMark; checkIn: string; checkOut: string; rating: number;
};
export type Department = { name: string; head: string; budget: number; location: string; color: string; status?: "Active" | "Inactive" };
export type Admin = {
  id: string; name: string; email: string; role: "HR Admin" | "HR Manager" | "Manager" | "Finance Admin";
  department: string; status: "Active" | "Invited" | "Suspended"; lastActive: string;
  phone?: string; designation?: string; gender?: string; joinDate?: string; endDate?: string;
  dateOfBirth?: string; emergencyContact?: string; address?: string; skills?: string; bio?: string;
  reportingTo?: string; reportingAdminId?: string; image?: string; teamSize?: number;
};
export type OrganizationAdminRole = "Founder" | "Co-founder";
export type OrganizationAdminDesignation =
  | "Founder"
  | "Co-Founder"
  | "CEO"
  | "Managing Director"
  | "Director"
  | "Chairman"
  | "Proprietor"
  | "Partner"
  | "Principal"
  | "Trustee"
  | "Other";
export type CoFounder = {
  id: string; name: string; email: string; phone: string; title: string; role: "Co-founder";
  access: "Organization Admin"; addedAt: string;
  secondaryTitle?: string;
  personalEmail?: string; officePhone?: string; companyName?: string; companyEmail?: string; website?: string;
};
export type RequestStatus = "Pending" | "Approved" | "Rejected";
export type LeaveRequest = {
  id: string; employeeId: string; type: "Casual Leave" | "Sick Leave" | "Earned Leave" | "Unpaid Leave";
  from: string; to: string; days: number; reason: string; appliedOn: string; status: RequestStatus;
  dayType?: "Full Day" | "First Half" | "Second Half";
  approvingAuthority?: string; contactWhileOnLeave?: string; attachments?: string[];
};
export type LeaveType = LeaveRequest["type"];
export type LeaveRequesterGroup = "employee" | "hrAdmin" | "manager" | "otherAdmin";
export type LeaveRequesterFilter = "all" | LeaveRequesterGroup;
export const LEAVE_REQUESTER_FILTERS: ReadonlyArray<readonly [LeaveRequesterFilter, string]> = [
  ["all", "All"],
  ["employee", "Employees"],
  ["hrAdmin", "HR Admins"],
  ["manager", "Managers"],
  ["otherAdmin", "Other admins"],
];
export type OrgTaskStatus = "Not Started" | "In Progress" | "On Hold" | "Pending" | "Completed";
export type OrgTaskPriority = "Low" | "Medium" | "High";
export type OrgTask = {
  id: string; taskId: string; title: string; description: string; assignedTo: string; assignedBy: string;
  dueDate: string | null; priority: OrgTaskPriority; status: OrgTaskStatus; createdAt: string;
};
export const adminForPerson = (id: string, admins: Admin[], employees: Employee[]) => {
  const person = employees.find((employee) => employee.id === id);
  return admins.find((admin) => admin.id === id) ?? admins.find((admin) => person?.name === admin.name);
};
export const getLeaveRequesterGroup = (id: string, admins: Admin[], employees: Employee[]): LeaveRequesterGroup => {
  const account = adminForPerson(id, admins, employees);
  if (!account) return "employee";
  if (account.role === "HR Admin") return "hrAdmin";
  if (account.role === "Manager" || account.role === "HR Manager") return "manager";
  return "otherAdmin";
};
export const isHrTeamLeave = (leave: LeaveRequest, admins: Admin[], employees: Employee[]) =>
  adminForPerson(leave.employeeId, admins, employees)?.role.startsWith("HR") ?? false;
export const isManagerLeave = (leave: LeaveRequest, admins: Admin[], employees: Employee[]) =>
  adminForPerson(leave.employeeId, admins, employees)?.role === "Manager";
export const isEmployeeOrManagerLeave = (leave: LeaveRequest, admins: Admin[], employees: Employee[]) => {
  const account = adminForPerson(leave.employeeId, admins, employees);
  return !account || account.role === "Manager";
};
/** Rules for one leave type, editable in Leave Management → Leave Policy → Edit. */
export type LeavePolicy = {
  type: LeaveType; color: string;
  /** Days per year; 0 means "as approved" (no fixed quota). */
  quota: number; carryForward: number; maxConsecutive: number; accrual: "Monthly" | "Quarterly" | "Yearly";
  /** Supporting document needed for requests longer than this many days; 0 = never. */
  docAfterDays: number; paid: boolean; encashable: boolean; duringProbation: boolean;
};
export type LeaveRules = { yearStart: string; approval: string; noticeDays: number; sandwich: boolean; halfDay: boolean };
export type Regularization = { id: string; employeeId: string; date: string; requested: string; reason: string; status: RequestStatus };
export type Job = {
  id: string; title: string; department: string; location: string; type: "Full-time" | "Contract" | "Internship";
  openings: number; status: "Open" | "On Hold" | "Closed"; posted: string;
};
export const STAGES = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"] as const;
export type Stage = (typeof STAGES)[number];
export type Candidate = {
  id: string; name: string; email: string; phone: string; jobId: string; stage: Stage; appliedOn: string; source: string;
  experience: string; currentCompany: string; expectedCtc: number; rating: number; notes: string;
  /** "YYYY-MM-DD hh:mm AM" when an interview is booked. */
  interview?: string;
  rejectReason?: string;
  history: Array<{ stage: Stage; on: string; note?: string }>;
};
export type Step = { label: string; owner: "HR" | "IT" | "Finance" | "Manager"; done: boolean; doneOn?: string };
export type Transition = {
  id: string; employeeId?: string; name: string; designation: string; department: string;
  /** Joining date, or last working day for an exit. */
  date: string; kind: "Joining" | "Exit"; steps: Step[];
};
const JOIN_STEPS: Array<[string, Step["owner"]]> = [
  ["Offer letter signed", "HR"], ["Documents & ID verified", "HR"], ["Laptop & access card issued", "IT"],
  ["Email & tool accounts created", "IT"], ["Bank & payroll details added", "Finance"], ["Buddy assigned & induction done", "Manager"],
];
const EXIT_STEPS: Array<[string, Step["owner"]]> = [
  ["Resignation accepted", "Manager"], ["Knowledge transfer complete", "Manager"], ["Laptop & access card returned", "IT"],
  ["System access revoked", "IT"], ["Full & final settlement", "Finance"], ["Exit interview", "HR"],
];
/** Checklist for a joiner or leaver with the first `done` steps already ticked. */
export const makeSteps = (kind: Transition["kind"], done = 0, doneOn = "2026-11-28"): Step[] =>
  (kind === "Joining" ? JOIN_STEPS : EXIT_STEPS).map(([label, owner], i) => ({ label, owner, done: i < done, doneOn: i < done ? doneOn : undefined }));
export type PayrollRun = {
  id: string; month: string; payDate: string; employees: number; gross: number; deductions: number;
  status: "Paid" | "Processing" | "Draft";
};
export type Review = { employeeId: string; cycle: string; rating: number | null; goals: number; goalsDone: number; status: "Completed" | "In Review" | "Not Started" };
export type Announcement = {
  id: string; title: string; body: string; category: string;
  audience: string; date: string; eventDate?: string; expiresAt?: string; author: string; pinned: boolean;
  status: "Published" | "Scheduled" | "Draft" | "Expired";
  priority?: "High" | "Medium" | "Low"; views?: number; time?: string; attachmentName?: string;
};
export type OrgEventStatus = "Scheduled" | "Published" | "In Progress" | "Completed" | "Cancelled";
export type OrgEvent = {
  id: string; title: string; description: string; date: string; endDate?: string; startTime: string; endTime: string;
  location: string; audience: string; status: OrgEventStatus; createdAt: string; updatedAt?: string;
  link?: string;
};
export const MODULES = ["Dashboard", "Employees", "Attendance", "Leave", "Payroll", "Recruitment", "Performance", "Reports", "Settings"] as const;
export type Role = { name: string; description: string; system: boolean; active: boolean; access: string[] };
export type Holiday = {
  id?: string;
  name: string;
  date: string;
  type: "Public" | "Company" | "Optional";
  description?: string;
  cancelled?: boolean;
  added?: boolean;
  note?: string;
  noticeAt?: string | null;
};
export type Activity = { id: string; text: string; time: string; tone: "blue" | "green" | "orange" | "purple" | "red" };
export type Integration = { name: string; description: string; connected: boolean };
export type OrgRegistrationBranch = {
  branchName: string;
  branchAddress: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  contactNumber: string;
  email: string;
};
export type OrgRegistrationDocumentField =
  | "companyLogo"
  | "registrationCertificate"
  | "gstCertificate"
  | "supportingDocuments"
  | "additionalDocuments"
  | "otherDocument";
export type OrgRegistrationDocument = {
  id: string;
  fieldName: OrgRegistrationDocumentField;
  displayTitle?: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  blobId: string;
  verificationStatus: "Pending Review" | "Verified" | "Rejected";
};

export type OrgData = {
  company: {
    name: string; legalName: string; industry: string; size: string; website: string; email: string;
    phone: string; supportPhone: string; address: string; gstin: string; pan: string; founded: string;
    organizationType: string; registrationNumber: string; taxIdentificationNumber: string;
    country: string; state: string; city: string; postalCode: string; description: string;
    registrationId: string; registrationStatus: string; declarationAccepted: boolean;
    branches: OrgRegistrationBranch[];
    authorizedRepresentative: {
      fullName: string; designation: string; officialEmail: string; mobileNumber: string;
      relationshipWithOrganization: string;
      emailVerified: boolean; mobileVerified: boolean;
    };
    companyLogo: OrgRegistrationDocument | null;
    registrationDocuments: OrgRegistrationDocument[];
  };
  admin: { name: string; email: string; personalEmail: string; phone: string; title: string; secondaryTitle?: string; role: OrganizationAdminRole; image?: string };
  coFounders: CoFounder[];
  locations: Array<{ name: string; address: string; employees: number; primary: boolean }>;
  plan: { name: string; seats: number; price: number; renewal: string };
  invoices: Array<{ id: string; date: string; amount: number; status: "Paid" | "Due" }>;
  employees: Employee[];
  departments: Department[];
  admins: Admin[];
  tasks: OrgTask[];
  leaves: LeaveRequest[];
  regularizations: Regularization[];
  jobs: Job[];
  candidates: Candidate[];
  transitions: Transition[];
  payroll: PayrollRun[];
  reviews: Review[];
  announcements: Announcement[];
  events: OrgEvent[];
  roles: Role[];
  holidays: Holiday[];
  leavePolicy: LeavePolicy[];
  leaveRules: LeaveRules;
  activity: Activity[];
  audit: Array<{ id: string; who: string; action: string; target: string; at: string }>;
  integrations: Integration[];
  preferences: { language: string; timeZone: string; dateFormat: string; currency: string; workWeek: string };
  security: { twoFactor: boolean; sessionTimeout: string; passwordPolicy: string; loginAlerts: boolean };
  notifications: Record<"email" | "push" | "leave" | "payroll" | "joiners" | "weekly", boolean>;
};

/* ---------- formatting ---------- */
export const TODAY = "2026-12-02";
export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const lakh = (n: number) => `₹${(n / 100000).toFixed(2)}L`;
export function fmtDate(iso: string, withYear = true) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", withYear ? { month: "short", day: "2-digit", year: "numeric" } : { month: "short", day: "2-digit" });
}
export function nextBirthdayDate(dateOfBirth: string, from = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  if (!match) return null;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const maxDay = (year: number) => new Date(year, month, 0).getDate();
  if (day > maxDay(2000) && !(month === 2 && day === 29)) return null;
  const forYear = (year: number) => new Date(year, month - 1, Math.min(day, maxDay(year)));
  const todayStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let candidate = forYear(from.getFullYear());
  if (candidate < todayStart) candidate = forYear(from.getFullYear() + 1);
  return `${candidate.getFullYear()}-${String(candidate.getMonth() + 1).padStart(2, "0")}-${String(candidate.getDate()).padStart(2, "0")}`;
}
export const daysBetween = (from: string, to: string) =>
  Math.round((new Date(`${to}T00:00:00`).getTime() - new Date(`${from}T00:00:00`).getTime()) / 86400000) + 1;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------- seed ---------- */
const DEPARTMENTS: Department[] = [
  { name: "Engineering", head: "Rahul Sharma", budget: 12, location: "Bengaluru", color: "#2F6BEA", status: "Active" },
  { name: "Sales", head: "Priya Verma", budget: 6, location: "Mumbai", color: "#22B573", status: "Active" },
  { name: "Marketing", head: "Neha Gupta", budget: 4, location: "Mumbai", color: "#F59E42", status: "Active" },
  { name: "Human Resources", head: "Meera Iyer", budget: 3, location: "Bengaluru", color: "#8B5CF6", status: "Active" },
  { name: "Finance", head: "Amit Singh", budget: 3, location: "Bengaluru", color: "#14B8A6", status: "Active" },
  { name: "Design", head: "Sneha Kapoor", budget: 3, location: "Pune", color: "#EF5B67", status: "Active" },
  { name: "Operations", head: "Karan Mehta", budget: 3, location: "Pune", color: "#6B4EE0", status: "Active" },
];

// [name, department, designation, status, joinDate, salary, attendance, rating]
const PEOPLE: Array<[string, string, string, Employee["status"], string, number, AttendanceMark, number]> = [
  ["Rahul Sharma", "Engineering", "Engineering Manager", "Active", "2021-04-12", 210000, "Present", 4.6],
  ["Aditya Reddy", "Engineering", "Senior Software Engineer", "Active", "2022-01-10", 165000, "Present", 4.3],
  ["Joel Menon", "Engineering", "Software Engineer", "Active", "2023-06-05", 110000, "Late", 3.9],
  ["Ishaan Rao", "Engineering", "Software Engineer", "Probation", "2026-11-17", 98000, "Present", 0],
  ["Farhan Reddy", "Engineering", "DevOps Engineer", "Active", "2022-08-22", 140000, "Present", 4.1],
  ["Tara Verma", "Engineering", "QA Engineer", "Probation", "2026-12-01", 85000, "Present", 0],
  ["Nikhil Bose", "Engineering", "Frontend Engineer", "Active", "2024-02-19", 120000, "Absent", 3.6],
  ["Gauri Patil", "Engineering", "Backend Engineer", "On Leave", "2023-09-11", 125000, "On Leave", 4.0],
  ["Priya Verma", "Sales", "Head of Sales", "Active", "2021-07-01", 190000, "Present", 4.5],
  ["Rohit Jain", "Sales", "Account Executive", "Active", "2023-03-15", 90000, "Present", 3.8],
  ["Divya Nair", "Sales", "Account Executive", "On Leave", "2024-05-06", 88000, "On Leave", 4.2],
  ["Kabir Khanna", "Sales", "Sales Development Rep", "Active", "2025-01-20", 65000, "Late", 3.5],
  ["Neha Gupta", "Marketing", "Marketing Manager", "Active", "2022-02-14", 150000, "Present", 4.4],
  ["Zara Sheikh", "Marketing", "Content Strategist", "Active", "2024-07-08", 80000, "Present", 4.0],
  ["Arjun Das", "Marketing", "Performance Marketer", "Active", "2025-04-02", 78000, "Absent", 3.4],
  ["Meera Iyer", "Human Resources", "HR Manager", "Active", "2021-05-03", 140000, "Present", 4.7],
  ["Sanya Malhotra", "Human Resources", "HR Executive", "Active", "2024-10-14", 62000, "Present", 4.1],
  ["Amit Singh", "Finance", "Finance Manager", "Active", "2021-09-27", 160000, "Present", 4.2],
  ["Pooja Desai", "Finance", "Accountant", "Active", "2023-11-06", 70000, "Late", 3.9],
  ["Sneha Kapoor", "Design", "Design Lead", "Active", "2022-06-20", 150000, "Present", 4.6],
  ["Varun Pillai", "Design", "Product Designer", "Active", "2024-03-25", 105000, "Present", 4.0],
  ["Karan Mehta", "Operations", "Operations Manager", "Active", "2022-04-04", 135000, "Present", 4.1],
  ["Bhavna Naidu", "Operations", "Office Administrator", "Inactive", "2023-01-16", 55000, "Absent", 3.2],
  ["Saanvi Sharma", "Operations", "Operations Executive", "Active", "2025-08-11", 52000, "Present", 3.7],
];
const EMPLOYEE_BIRTHDAYS: Record<string, string> = {
  "Zara Sheikh": "1996-12-12",
  "Joel Menon": "1992-12-14",
  "Rohit Jain": "1994-12-18",
  "Meera Iyer": "1988-12-21",
  "Pooja Desai": "1991-12-25",
  "Rahul Sharma": "1985-01-05",
  "Varun Pillai": "1993-01-10",
  "Sanya Malhotra": "1990-01-15",
  "Ishaan Rao": "2000-02-02",
  "Karan Mehta": "1992-02-10",
};

const HEADS = new Set(DEPARTMENTS.map((d) => d.head));
const employees: Employee[] = PEOPLE.map(([name, department, designation, status, joinDate, salary, attendance, rating], i) => {
  const [first, last] = name.toLowerCase().split(" ");
  const head = DEPARTMENTS.find((d) => d.name === department)?.head ?? "Ananya Rao";
  const late = attendance === "Late";
  const inside = attendance === "Present" || late;
  return {
    id: `EMP${String(i + 1).padStart(3, "0")}`,
    name, email: `${first}.${last}@acmetech.in`, phone: `+91 98${String(45612300 + i * 137).slice(0, 8)}`,
    department, designation, manager: HEADS.has(name) ? "Ananya Rao" : head, status, joinDate,
    dateOfBirth: EMPLOYEE_BIRTHDAYS[name],
    location: DEPARTMENTS.find((d) => d.name === department)?.location ?? "Bengaluru",
    salary, attendance, rating,
    checkIn: inside ? (late ? `09:${String(25 + (i % 20)).padStart(2, "0")} AM` : `08:${String(45 + (i % 14)).padStart(2, "0")} AM`) : "—",
    checkOut: "—",
  };
});
const idOf = (name: string) => employees.find((e) => e.name === name)?.id ?? "EMP001";


// [name, jobId, stage, appliedOn, source, experience, currentCompany, expectedCtc (₹/yr), rating, interview?]
const CANDIDATE_ROWS: Array<[string, string, Stage, string, string, string, string, number, number, string?]> = [
  ["Rhea Kulkarni", "JOB-1", "Interview", "2026-11-08", "LinkedIn", "6 years", "Freshworks", 2800000, 4, "2026-12-03 11:00 AM"],
  ["Siddharth Thomas", "JOB-1", "Screening", "2026-11-15", "Referral", "5 years", "Zoho", 2400000, 3],
  ["Ananya Ghosh", "JOB-2", "Offer", "2026-11-13", "Careers page", "4 years", "Swiggy", 2000000, 5],
  ["Vikram Joshi", "JOB-3", "Interview", "2026-11-02", "Naukri", "3 years", "Byju’s", 1200000, 4, "2026-12-04 03:00 PM"],
  ["Nisha Khan", "JOB-3", "Applied", "2026-11-30", "LinkedIn", "2 years", "Dunzo", 900000, 3],
  ["Aarav Malhotra", "JOB-1", "Applied", "2026-12-01", "Careers page", "7 years", "Razorpay", 3200000, 4],
  ["Kavya Menon", "JOB-2", "Interview", "2026-11-20", "Dribbble", "3 years", "CRED", 1800000, 4, "2026-12-05 12:30 PM"],
  ["Harsh Vardhan", "JOB-4", "Rejected", "2026-10-20", "Campus", "Fresher", "—", 300000, 2],
  ["Tara Verma", "JOB-1", "Hired", "2026-10-05", "Referral", "2 years", "Infosys", 1020000, 4],
  ["Meera Nair", "JOB-1", "Interview", "2026-11-25", "Referral", "4 years", "Infosys", 1800000, 4, "2026-12-09 10:00 AM"],
  ["Arjun Mehta", "JOB-3", "Interview", "2026-11-28", "LinkedIn", "5 years", "Paytm", 1600000, 5, "2026-12-10 02:00 PM"],
  ["Devika Rao", "JOB-2", "Interview", "2026-11-29", "Careers page", "4 years", "Myntra", 1900000, 4, "2026-12-11 11:30 AM"],
  ["Kunal Shah", "JOB-1", "Interview", "2026-11-30", "Agency", "6 years", "Atlassian", 2600000, 5, "2026-12-12 03:00 PM"],
];
const STAGE_ORDER: Stage[] = ["Applied", "Screening", "Interview", "Offer", "Hired"];
const CANDIDATES: Candidate[] = CANDIDATE_ROWS.map(([name, jobId, stage, appliedOn, source, experience, currentCompany, expectedCtc, rating, interview], i) => {
  const [first, last] = name.toLowerCase().split(" ");
  const upto = stage === "Rejected" ? 2 : STAGE_ORDER.indexOf(stage) + 1;
  const history: Candidate["history"] = STAGE_ORDER.slice(0, upto).map((st, k) => ({ stage: st, on: new Date(new Date(appliedOn + "T00:00:00").getTime() + k * 4 * 86400000).toISOString().slice(0, 10) }));
  if (stage === "Rejected") history.push({ stage: "Rejected", on: "2026-10-28", note: "Not enough hands-on accounting experience." });
  return {
    id: `CN-${i + 1}`, name, email: `${first}.${last}@gmail.com`, phone: `+91 9${String(812340000 + i * 7311).slice(0, 9)}`,
    jobId, stage, appliedOn, source, experience, currentCompany, expectedCtc, rating, interview,
    notes: stage === "Offer" ? "Strong portfolio; offer sent at ₹19.5L, awaiting acceptance." : stage === "Interview" ? "Cleared screening call. Panel interview booked." : "",
    rejectReason: stage === "Rejected" ? "Not enough hands-on accounting experience." : undefined,
    history,
  };
});

export function seed(): OrgData {
  return {
    company: {
      name: "Acme Technologies", legalName: "Acme Technologies Pvt. Ltd.", industry: "Software & IT Services",
      size: "51–200 employees", website: "www.acmetech.in", email: "hello@acmetech.in", phone: "+91 80 4567 1200",
      supportPhone: "",
      address: "4th Floor, Prestige Tech Park, Outer Ring Road, Bengaluru, Karnataka 560103",
      gstin: "29ABCDE1234F1Z5", pan: "ABCDE1234F", founded: "2019",
      organizationType: "Private Limited Company",
      registrationNumber: "U72900KA2019PTC123456",
      taxIdentificationNumber: "29ABCDE1234F1Z5",
      country: "India",
      state: "Karnataka",
      city: "Bengaluru",
      postalCode: "560103",
      description: "Technology services and workforce solutions.",
      registrationId: "ONX-DEMO-0001",
      registrationStatus: "Approved",
      declarationAccepted: true,
      branches: [],
      authorizedRepresentative: {
        fullName: "Ananya Rao",
        designation: "Founder",
        relationshipWithOrganization: "Founder",
        officialEmail: "admin@acmetech.in",
        mobileNumber: "+91 98450 12345",
        emailVerified: true,
        mobileVerified: true,
      },
      companyLogo: null,
      registrationDocuments: [],
    },
    admin: { name: "Ananya Rao", email: "admin@acmetech.in", personalEmail: "", phone: "+91 98450 12345", title: "Founder", role: "Founder" },
    coFounders: [
      {
        id: "COF-DEMO-01",
        name: "Kabir Sethi",
        email: "kabir@bluepeak.example",
        phone: "+91 91234 56781",
        title: "Co-Founder",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-02T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-02",
        name: "Meera Iyer",
        email: "meera@acmetech.in",
        phone: "+91 98765 43210",
        title: "CEO",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-05T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-03",
        name: "Rohan Kapoor",
        email: "rohan@acmetech.in",
        phone: "+91 99888 77665",
        title: "Managing Director",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-08T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-04",
        name: "Aditi Verma",
        email: "aditi@acmetech.in",
        phone: "+91 98765 43211",
        title: "Director",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-10T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-05",
        name: "Nikhil Shah",
        email: "nikhil@acmetech.in",
        phone: "+91 98765 43212",
        title: "Chairman",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-11T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-07",
        name: "Sameer Nair",
        email: "sameer@acmetech.in",
        phone: "+91 98765 43214",
        title: "Proprietor",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-13T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-08",
        name: "Tara Bose",
        email: "tara@acmetech.in",
        phone: "+91 98765 43215",
        title: "Partner",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-14T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-09",
        name: "Isha Roy",
        email: "isha@acmetech.in",
        phone: "+91 98765 43216",
        title: "Principal",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-15T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-10",
        name: "Rehan Ali",
        email: "rehan@acmetech.in",
        phone: "+91 98765 43217",
        title: "Trustee",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-16T10:10:00.000Z",
      },
      {
        id: "COF-DEMO-11",
        name: "Anaya Sen",
        email: "anaya@acmetech.in",
        phone: "+91 98765 43218",
        title: "Strategic Advisor",
        role: "Co-founder",
        access: "Organization Admin",
        addedAt: "2026-12-17T10:10:00.000Z",
      },
    ],
    locations: [
      { name: "Bengaluru HQ", address: "Prestige Tech Park, Outer Ring Road", employees: 13, primary: true },
      { name: "Mumbai", address: "One BKC, Bandra Kurla Complex", employees: 7, primary: false },
      { name: "Pune", address: "Magarpatta City, Hadapsar", employees: 4, primary: false },
    ],
    plan: { name: "Business", seats: 50, price: 199, renewal: "2027-03-31" },
    invoices: [
      { id: "INV-2026-011", date: "2026-11-01", amount: 4776, status: "Paid" },
      { id: "INV-2026-010", date: "2026-10-01", amount: 4776, status: "Paid" },
      { id: "INV-2026-009", date: "2026-09-01", amount: 4577, status: "Paid" },
      { id: "INV-2026-012", date: "2026-12-01", amount: 4776, status: "Due" },
      { id: "INV-2026-008", date: "2026-08-01", amount: 4577, status: "Paid" },
      { id: "INV-2026-007", date: "2026-07-01", amount: 4577, status: "Paid" },
    ],
    employees,
    departments: DEPARTMENTS,
    admins: [
      { id: "ADM-1", name: "Meera Iyer", email: "meera.iyer@acmetech.in", role: "HR Admin", department: "Human Resources", status: "Active", lastActive: "Today, 10:42 AM" },
      { id: "ADM-9", name: "Kavita Rao", email: "kavita.rao@acmetech.in", role: "HR Admin", department: "Human Resources", status: "Active", lastActive: "Today, 09:30 AM" },
      { id: "ADM-10", name: "Riya Kapoor", email: "riya.kapoor@acmetech.in", role: "HR Admin", department: "Human Resources", status: "Active", lastActive: "Yesterday" },
      { id: "ADM-2", name: "Sanya Malhotra", email: "sanya.malhotra@acmetech.in", role: "HR Manager", department: "Human Resources", status: "Active", lastActive: "Today, 09:15 AM" },
      { id: "MGR-3", name: "Rahul Sharma", email: "rahul.sharma@acmetech.in", role: "Manager", department: "Engineering", status: "Active", lastActive: "Yesterday" },
      { id: "MGR-4", name: "Priya Verma", email: "priya.verma@acmetech.in", role: "Manager", department: "Sales", status: "Active", lastActive: "Today, 11:05 AM" },
      { id: "MGR-5", name: "Neha Gupta", email: "neha.gupta@acmetech.in", role: "Manager", department: "Marketing", status: "Active", lastActive: "2 days ago" },
      { id: "ADM-6", name: "Amit Singh", email: "amit.singh@acmetech.in", role: "Finance Admin", department: "Finance", status: "Active", lastActive: "Today, 08:50 AM" },
      { id: "MGR-7", name: "Sneha Kapoor", email: "sneha.kapoor@acmetech.in", role: "Manager", department: "Design", status: "Invited", lastActive: "—" },
      { id: "MGR-8", name: "Karan Mehta", email: "karan.mehta@acmetech.in", role: "Manager", department: "Operations", status: "Invited", lastActive: "—" },
    ],
    tasks: [
      { id: "TASK-1", taskId: "ORG-201", title: "Review December leave calendar", description: "Reconcile pending requests and share the coverage plan with department managers.", assignedTo: "ADM-1", assignedBy: "Ananya Rao", dueDate: "2026-12-08", priority: "High", status: "In Progress", createdAt: "2026-11-29" },
      { id: "TASK-2", taskId: "ORG-202", title: "Audit new-joiner documentation", description: "Check outstanding employee documents and report any missing items.", assignedTo: "ADM-2", assignedBy: "Ananya Rao", dueDate: "2026-12-12", priority: "Medium", status: "Not Started", createdAt: "2026-12-01" },
    ],
    leaves: [
      { id: "LV-1", employeeId: idOf("Joel Menon"), type: "Earned Leave", from: "2026-12-20", to: "2026-12-24", days: 5, reason: "Family function in Kochi", appliedOn: "2026-11-25", status: "Pending" },
      { id: "LV-2", employeeId: idOf("Zara Sheikh"), type: "Casual Leave", from: "2026-12-05", to: "2026-12-05", days: 1, reason: "Personal work", appliedOn: "2026-11-29", status: "Pending" },
      { id: "LV-3", employeeId: idOf("Rohit Jain"), type: "Sick Leave", from: "2026-12-03", to: "2026-12-04", days: 2, reason: "Fever", appliedOn: "2026-12-02", status: "Pending" },
      { id: "LV-4", employeeId: idOf("Varun Pillai"), type: "Earned Leave", from: "2026-12-26", to: "2026-12-31", days: 6, reason: "Year-end vacation", appliedOn: "2026-11-20", status: "Pending" },
      { id: "LV-5", employeeId: idOf("Pooja Desai"), type: "Casual Leave", from: "2026-12-08", to: "2026-12-09", days: 2, reason: "Sister's wedding", appliedOn: "2026-11-28", status: "Pending" },
      { id: "LV-6", employeeId: idOf("Gauri Patil"), type: "Sick Leave", from: "2026-12-01", to: "2026-12-04", days: 4, reason: "Recovering from surgery", appliedOn: "2026-11-30", status: "Approved" },
      { id: "LV-7", employeeId: idOf("Divya Nair"), type: "Earned Leave", from: "2026-11-30", to: "2026-12-06", days: 7, reason: "Travel", appliedOn: "2026-11-10", status: "Approved" },
      { id: "LV-8", employeeId: idOf("Arjun Das"), type: "Unpaid Leave", from: "2026-11-18", to: "2026-11-20", days: 3, reason: "Relocation", appliedOn: "2026-11-12", status: "Rejected" },
      { id: "LV-9", employeeId: idOf("Nikhil Bose"), type: "Casual Leave", from: "2026-11-14", to: "2026-11-14", days: 1, reason: "Bank work", appliedOn: "2026-11-12", status: "Approved" },
      { id: "LV-10", employeeId: idOf("Kabir Khanna"), type: "Sick Leave", from: "2026-10-27", to: "2026-10-28", days: 2, reason: "Migraine", appliedOn: "2026-10-27", status: "Approved" },
      { id: "LV-11", employeeId: idOf("Saanvi Sharma"), type: "Casual Leave", from: "2026-10-09", to: "2026-10-10", days: 2, reason: "Festival travel", appliedOn: "2026-10-01", status: "Approved" },
      { id: "LV-12", employeeId: idOf("Aditya Reddy"), type: "Earned Leave", from: "2026-09-21", to: "2026-09-25", days: 5, reason: "Vacation", appliedOn: "2026-09-01", status: "Approved" },
      { id: "LV-13", employeeId: "ADM-1", type: "Casual Leave", from: "2026-12-18", to: "2026-12-18", days: 1, reason: "Personal appointment", appliedOn: "2026-12-01", status: "Pending" },
      { id: "LV-14", employeeId: "ADM-2", type: "Earned Leave", from: "2026-11-24", to: "2026-11-25", days: 2, reason: "Family travel", appliedOn: "2026-11-10", status: "Approved" },
      { id: "LV-15", employeeId: "ADM-2", type: "Sick Leave", from: "2026-12-09", to: "2026-12-10", days: 2, reason: "Follow-up treatment", appliedOn: "2026-12-02", status: "Pending", dayType: "Full Day", approvingAuthority: "Organization Admin", attachments: ["medical-certificate.pdf"] },
      { id: "LV-16", employeeId: "ADM-1", type: "Casual Leave", from: "2026-12-15", to: "2026-12-15", days: 1, reason: "Personal appointment", appliedOn: "2026-12-03", status: "Pending", dayType: "First Half", approvingAuthority: "Organization Admin" },
      { id: "LV-17", employeeId: "ADM-2", type: "Earned Leave", from: "2026-12-22", to: "2026-12-24", days: 3, reason: "Year-end family visit", appliedOn: "2026-12-04", status: "Pending", dayType: "Full Day", approvingAuthority: "Organization Admin" },
      { id: "LV-18", employeeId: "ADM-1", type: "Sick Leave", from: "2026-12-08", to: "2026-12-08", days: 1, reason: "Recovery and rest", appliedOn: "2026-12-05", status: "Pending", dayType: "Full Day", approvingAuthority: "Organization Admin" },
      { id: "LV-19", employeeId: "ADM-2", type: "Casual Leave", from: "2026-12-16", to: "2026-12-16", days: 1, reason: "Family commitment", appliedOn: "2026-12-05", status: "Pending", dayType: "Second Half", approvingAuthority: "Organization Admin" },
      { id: "LV-20", employeeId: "ADM-1", type: "Earned Leave", from: "2026-12-26", to: "2026-12-29", days: 4, reason: "Holiday travel", appliedOn: "2026-12-06", status: "Pending", dayType: "Full Day", approvingAuthority: "Organization Admin" },
      { id: "LV-21", employeeId: "MGR-3", type: "Casual Leave", from: "2026-12-19", to: "2026-12-19", days: 1, reason: "Personal appointment", appliedOn: "2026-12-07", status: "Pending", dayType: "First Half", approvingAuthority: "Organization Admin" },
      { id: "LV-22", employeeId: "MGR-4", type: "Earned Leave", from: "2027-01-04", to: "2027-01-05", days: 2, reason: "Family visit", appliedOn: "2026-12-07", status: "Pending", dayType: "Full Day", approvingAuthority: "Organization Admin" },
    ],
    regularizations: [
      { id: "RG-1", employeeId: idOf("Joel Menon"), date: "2026-11-28", requested: "09:30 AM – 06:40 PM", reason: "Forgot to check in", status: "Pending" },
      { id: "RG-2", employeeId: idOf("Kabir Khanna"), date: "2026-11-27", requested: "10:00 AM – 07:00 PM", reason: "Client visit", status: "Pending" },
      { id: "RG-3", employeeId: idOf("Pooja Desai"), date: "2026-11-25", requested: "09:00 AM – 06:00 PM", reason: "Biometric not working", status: "Approved" },
    ],
    jobs: [
      { id: "JOB-1", title: "Senior Backend Engineer", department: "Engineering", location: "Bengaluru", type: "Full-time", openings: 2, status: "Open", posted: "2026-11-04" },
      { id: "JOB-2", title: "Product Designer", department: "Design", location: "Pune", type: "Full-time", openings: 1, status: "Open", posted: "2026-11-12" },
      { id: "JOB-3", title: "Account Executive", department: "Sales", location: "Mumbai", type: "Full-time", openings: 2, status: "Open", posted: "2026-10-28" },
      { id: "JOB-4", title: "Finance Intern", department: "Finance", location: "Bengaluru", type: "Internship", openings: 1, status: "On Hold", posted: "2026-10-15" },
      { id: "JOB-5", title: "SEO Specialist", department: "Marketing", location: "Remote", type: "Contract", openings: 1, status: "Closed", posted: "2026-09-02" },
    ],
    candidates: CANDIDATES,
    transitions: [
      { id: "TR-1", employeeId: idOf("Tara Verma"), name: "Tara Verma", designation: "QA Engineer", department: "Engineering", date: "2026-12-01", kind: "Joining", steps: makeSteps("Joining", 4) },
      { id: "TR-2", employeeId: idOf("Ishaan Rao"), name: "Ishaan Rao", designation: "Software Engineer", department: "Engineering", date: "2026-11-17", kind: "Joining", steps: makeSteps("Joining", 6, "2026-11-20") },
      { id: "TR-3", name: "Ananya Ghosh", designation: "Product Designer", department: "Design", date: "2026-12-15", kind: "Joining", steps: makeSteps("Joining", 1) },
      { id: "TR-4", employeeId: idOf("Bhavna Naidu"), name: "Bhavna Naidu", designation: "Office Administrator", department: "Operations", date: "2026-12-23", kind: "Exit", steps: makeSteps("Exit", 2) },
      { id: "TR-5", employeeId: idOf("Arjun Das"), name: "Arjun Das", designation: "Performance Marketer", department: "Marketing", date: "2026-12-31", kind: "Exit", steps: makeSteps("Exit", 1) },
    ],
    payroll: [
      { id: "PR-2026-12", month: "December 2026", payDate: "2026-12-31", employees: 23, gross: 2836000, deductions: 341000, status: "Draft" },
      { id: "PR-2026-11", month: "November 2026", payDate: "2026-11-30", employees: 22, gross: 2738000, deductions: 329000, status: "Paid" },
      { id: "PR-2026-10", month: "October 2026", payDate: "2026-10-31", employees: 22, gross: 2716000, deductions: 326000, status: "Paid" },
      { id: "PR-2026-09", month: "September 2026", payDate: "2026-09-30", employees: 21, gross: 2652000, deductions: 318000, status: "Paid" },
      { id: "PR-2026-08", month: "August 2026", payDate: "2026-08-31", employees: 21, gross: 2640000, deductions: 317000, status: "Paid" },
    ],
    reviews: employees.filter((e) => e.status !== "Inactive").map((e, i) => ({
      employeeId: e.id, cycle: "H2 2026",
      rating: e.rating && i % 3 !== 2 ? e.rating : null,
      goals: 5, goalsDone: e.rating ? Math.min(5, Math.round(e.rating)) : 1,
      status: !e.rating ? "Not Started" : i % 3 === 2 ? "In Review" : "Completed",
    })),
    announcements: [
      { id: "AN-1", title: "Year-end appraisal timeline", body: "Self reviews close on 15 December. Managers submit ratings by 22 December; calibration runs the week after.", category: "Policy", audience: "All employees", date: "2026-12-01", author: "Ananya Rao", pinned: true, status: "Published" },
      { id: "AN-2", title: "Annual company offsite — Coorg", body: "Our annual offsite is on 16–17 January. Travel and stay are covered; RSVP on the form shared by HR.", category: "Event", audience: "All employees", date: "2026-11-26", eventDate: "2027-01-16", author: "Meera Iyer", pinned: false, status: "Published" },
      { id: "AN-6", title: "January company town hall", body: "Join the leadership team for the quarterly company update and Q&A.", category: "Event", audience: "All employees", date: "2026-12-02", eventDate: "2027-01-08", author: "Ananya Rao", pinned: false, status: "Published" },
      { id: "AN-7", title: "Wellness afternoon", body: "Take part in a guided wellness session and team activities at the Bengaluru office.", category: "Event", audience: "All employees", date: "2026-12-02", eventDate: "2027-01-22", author: "Sanya Malhotra", pinned: false, status: "Published" },
      { id: "AN-8", title: "Engineering hackathon", body: "Teams will build and demo small improvements to our internal tools.", category: "Event", audience: "Engineering", date: "2026-12-02", eventDate: "2027-02-05", author: "Rahul Sharma", pinned: false, status: "Published" },
      { id: "AN-3", title: "December payroll schedule", body: "December salaries will be credited on 31 December. Submit reimbursements by 24 December.", category: "Payroll", audience: "All employees", date: "2026-11-24", author: "Amit Singh", pinned: false, status: "Published" },
      { id: "AN-4", title: "New hybrid work policy", body: "From January, teams work from office Tuesday to Thursday. Details in the policy document.", category: "Policy", audience: "All employees", date: "2026-12-10", author: "Ananya Rao", pinned: false, status: "Scheduled" },
      { id: "AN-5", title: "Holiday calendar 2027", body: "Draft of next year's holiday calendar for review.", category: "Company", audience: "HR & Managers", date: "2026-12-02", author: "Meera Iyer", pinned: false, status: "Draft" },
      { id: "AN-9", title: "Year-end finance close", body: "Complete outstanding reconciliations and submit final expense reports before the year-end close.", category: "Payroll", audience: "Finance team", date: "2026-12-11", time: "10:00", priority: "High", views: 0, author: "Amit Singh", pinned: false, status: "Scheduled" },
      { id: "AN-10", title: "January HR onboarding briefing", body: "HR and managers will review the January onboarding plan and new-joiner schedule.", category: "Company", audience: "HR & Managers", date: "2026-12-15", time: "09:30", priority: "Medium", views: 0, author: "Meera Iyer", pinned: false, status: "Scheduled" },
      { id: "AN-11", title: "New-year policies overview", body: "A summary of policy updates taking effect in January will be shared with all teams.", category: "Policy", audience: "All employees", date: "2026-12-18", time: "10:00", priority: "High", views: 0, author: "Ananya Rao", pinned: false, status: "Scheduled" },
      { id: "AN-12", title: "Quarterly planning kickoff", body: "Department leads will align on priorities and delivery plans for the first quarter.", category: "Company", audience: "Managers", date: "2027-01-05", time: "11:00", priority: "Medium", views: 0, author: "Ananya Rao", pinned: false, status: "Scheduled" },
      { id: "AN-13", title: "Remote work FAQ", body: "Draft answers to common questions about the updated hybrid work policy.", category: "Policy", audience: "All employees", date: "2026-12-12", priority: "High", views: 0, author: "Ananya Rao", pinned: false, status: "Draft" },
      { id: "AN-14", title: "Learning and development week", body: "A draft schedule of workshops and learning sessions for the new year.", category: "Event", audience: "All employees", date: "2026-12-16", priority: "Low", views: 0, author: "Meera Iyer", pinned: false, status: "Draft" },
      { id: "AN-15", title: "Benefits enrollment reminder", body: "Draft reminder with the enrollment window, provider information, and support contacts.", category: "Payroll", audience: "HR & Managers", date: "2026-12-19", priority: "Medium", views: 0, author: "Amit Singh", pinned: false, status: "Draft" },
    ],
    events: [
      { id: "EV-001", title: "January company town hall", description: "Quarterly company update and leadership Q&A.", date: "2027-01-08", startTime: "10:00", endTime: "12:00", location: "Bengaluru HQ", audience: "All employees", status: "Scheduled", createdAt: "2026-12-02T09:00:00.000Z" },
      { id: "EV-002", title: "Annual company offsite — Coorg", description: "Annual team offsite; travel and stay are covered.", date: "2027-01-16", startTime: "09:00", endTime: "18:00", location: "Coorg", audience: "All employees", status: "Scheduled", createdAt: "2026-11-26T09:00:00.000Z" },
      { id: "EV-003", title: "Wellness afternoon", description: "Guided wellness session and team activities.", date: "2027-01-22", startTime: "14:00", endTime: "16:00", location: "Bengaluru HQ", audience: "All employees", status: "Scheduled", createdAt: "2026-12-02T09:00:00.000Z" },
      { id: "EV-004", title: "Engineering hackathon", description: "Teams will build and demo improvements to internal tools.", date: "2027-02-05", startTime: "09:00", endTime: "17:00", location: "Bengaluru HQ", audience: "Engineering", status: "Scheduled", createdAt: "2026-12-02T09:00:00.000Z" },
      { id: "EV-005", title: "November company town hall", description: "Company updates and open Q&A with the leadership team.", date: "2026-11-18", startTime: "11:00", endTime: "12:30", location: "Online", audience: "All employees", status: "Completed", createdAt: "2026-11-01T09:00:00.000Z" },
      { id: "EV-006", title: "Diwali celebration", description: "Team celebration with snacks and cultural activities.", date: "2026-11-05", startTime: "16:00", endTime: "19:00", location: "Bengaluru HQ", audience: "All employees", status: "Completed", createdAt: "2026-10-20T09:00:00.000Z" },
    ],
    roles: [
      { name: "Organization Admin", description: "Full access to everything in the organization", system: true, active: true, access: [...MODULES] },
      { name: "HR Admin", description: "Runs people operations, leave, attendance and payroll", system: true, active: true, access: ["Dashboard", "Employees", "Attendance", "Leave", "Payroll", "Recruitment", "Performance", "Reports"] },
      { name: "Manager", description: "Manages their team, approves team requests", system: true, active: true, access: ["Dashboard", "Employees", "Attendance", "Leave", "Performance", "Reports"] },
      { name: "Finance Admin", description: "Payroll, reimbursements and finance reports", system: false, active: true, access: ["Dashboard", "Payroll", "Reports"] },
      { name: "Employee", description: "Self-service: profile, attendance and leave", system: true, active: true, access: ["Dashboard", "Attendance", "Leave"] },
      { name: "Recruiter", description: "Job openings and candidate pipeline", system: false, active: false, access: ["Dashboard", "Recruitment"] },
    ],
    leavePolicy: [
      { type: "Casual Leave", color: "#2F6BEA", quota: 12, carryForward: 0, maxConsecutive: 3, accrual: "Monthly", docAfterDays: 0, paid: true, encashable: false, duringProbation: true },
      { type: "Sick Leave", color: "#EF5B67", quota: 10, carryForward: 5, maxConsecutive: 7, accrual: "Monthly", docAfterDays: 2, paid: true, encashable: false, duringProbation: true },
      { type: "Earned Leave", color: "#22B573", quota: 18, carryForward: 30, maxConsecutive: 15, accrual: "Monthly", docAfterDays: 0, paid: true, encashable: true, duringProbation: false },
      { type: "Unpaid Leave", color: "#A3AFC2", quota: 0, carryForward: 0, maxConsecutive: 30, accrual: "Yearly", docAfterDays: 0, paid: false, encashable: false, duringProbation: true },
    ],
    leaveRules: { yearStart: "January", approval: "Reporting manager", noticeDays: 3, sandwich: false, halfDay: true },
    holidays: [
      { name: "Christmas", date: "2026-12-25", type: "Public" },
      { name: "New Year's Day", date: "2027-01-01", type: "Public" },
      { name: "Makar Sankranti", date: "2027-01-14", type: "Optional" },
      { name: "Republic Day", date: "2027-01-26", type: "Public" },
      { name: "Founders' Day", date: "2027-02-08", type: "Company" },
    ],
    activity: [
      { id: "AC-1", text: "Tara Verma joined Engineering as QA Engineer", time: "Dec 01", tone: "green" },
      { id: "AC-2", text: "November payroll of ₹24,09,000 marked as paid", time: "Nov 30", tone: "blue" },
      { id: "AC-3", text: "Meera Iyer published “Annual company offsite — Coorg”", time: "Nov 26", tone: "purple" },
      { id: "AC-4", text: "Bhavna Naidu's resignation accepted", time: "Nov 23", tone: "orange" },
      { id: "AC-5", text: "Sneha Kapoor invited as Manager", time: "Nov 21", tone: "blue" },
    ],
    audit: [
      { id: "AU-1", who: "Ananya Rao", action: "Updated", target: "Leave policy — Earned Leave quota", at: "2026-12-01 18:20" },
      { id: "AU-2", who: "Amit Singh", action: "Approved", target: "Payroll run — November 2026", at: "2026-11-30 11:02" },
      { id: "AU-3", who: "Meera Iyer", action: "Created", target: "Employee — Tara Verma (EMP006)", at: "2026-11-28 15:44" },
      { id: "AU-4", who: "Ananya Rao", action: "Invited", target: "Manager — Sneha Kapoor", at: "2026-11-21 10:12" },
      { id: "AU-5", who: "Ananya Rao", action: "Enabled", target: "Integration — Google Workspace", at: "2026-11-18 09:30" },
    ],
    integrations: [
      { name: "Google Workspace", description: "Single sign-on and calendar sync", connected: true },
      { name: "Microsoft 365", description: "Outlook and Teams sign-in", connected: false },
      { name: "Slack", description: "Leave and announcement notifications", connected: true },
      { name: "Tally", description: "Export payroll journals to accounting", connected: false },
    ],
    preferences: { language: "English", timeZone: "IST (GMT+5:30)", dateFormat: "DD MMM, YYYY", currency: "INR (₹)", workWeek: "Monday – Friday" },
    security: { twoFactor: false, sessionTimeout: "8 hours", passwordPolicy: "Strong (10+ chars, mixed)", loginAlerts: true },
    notifications: { email: true, push: true, leave: true, payroll: true, joiners: true, weekly: false },
  };
}

/** Weekly attendance (% present) and 12-month headcount for charts. */
export const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEK_PRESENT = [92, 88, 90, 86, 91, 79];
export const HEADCOUNT_12M = [16, 16, 17, 18, 18, 19, 20, 20, 21, 22, 22, 24];

/** "08:45 AM" → minutes after midnight, or null. */
function minutes(t: string): number | null {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(t);
  if (!m) return null;
  return ((Number(m[1]) % 12) + (m[3] === "PM" ? 12 : 0)) * 60 + Number(m[2]);
}
const clock = (mins: number) => {
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return `${String(((h + 11) % 12) + 1).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
/** Today's attendance facts shown under the attendance donuts. */
export function attendanceFacts(data: Pick<OrgData, "employees" | "regularizations">) {
  const working = data.employees.filter((e) => e.status !== "Inactive");
  const inside = working.filter((e) => e.attendance === "Present" || e.attendance === "Late");
  const times = inside.map((e) => minutes(e.checkIn)).filter((m): m is number => m !== null);
  const late = working.filter((e) => e.attendance === "Late").length;
  return [
    { label: "Late arrivals", value: late, hint: "After 09:15 AM", color: late ? "#E57F1F" : undefined },
    { label: "Avg. check-in", value: times.length ? clock(times.reduce((a, b) => a + b, 0) / times.length) : "—", hint: `${times.length} checked in` },
    { label: "On time", value: inside.length ? `${Math.round(((inside.length - late) / inside.length) * 100)}%` : "—", hint: "Of those present", color: "#169A5F" },
    { label: "Corrections pending", value: data.regularizations.filter((r) => r.status === "Pending").length, hint: "Regularization requests" },
  ];
}

/** This week's attendance summary shown under the attendance trend charts. */
export function weekFacts() {
  const avg = Math.round(WEEK_PRESENT.reduce((a, b) => a + b, 0) / WEEK_PRESENT.length);
  const best = WEEK_PRESENT.indexOf(Math.max(...WEEK_PRESENT));
  const low = WEEK_PRESENT.indexOf(Math.min(...WEEK_PRESENT));
  const met = WEEK_PRESENT.filter((v) => v >= 90).length;
  return [
    { label: "Week average", value: `${avg}%`, hint: "Present each day" },
    { label: "Best day", value: `${WEEK_PRESENT[best]}%`, hint: WEEK_LABELS[best], color: "#169A5F" },
    { label: "Lowest day", value: `${WEEK_PRESENT[low]}%`, hint: WEEK_LABELS[low], color: "#E57F1F" },
    { label: "On target", value: `${met}/${WEEK_PRESENT.length}`, hint: "Days at 90% or more" },
  ];
}
