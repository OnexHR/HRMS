import React, { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  Clock3,
  Headphones,
  LifeBuoy,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardTitle } from "../ManagerDashboard/ui";

type DemoFacts = {
  employees: number;
  admins: number;
  locations: number;
  integrations: number;
};

function readDemoFacts(): DemoFacts {
  const empty = { employees: 0, admins: 0, locations: 0, integrations: 0 };
  try {
    const raw = localStorage.getItem("onexhr.org.demo.v2");
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return empty;
    const data = parsed as Record<string, unknown>;
    const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);
    const integrations = Array.isArray(data.integrations)
      ? data.integrations.filter(
          (item) =>
            typeof item === "object" &&
            item !== null &&
            "connected" in item &&
            item.connected === true,
        ).length
      : 0;
    return {
      employees: count(data.employees),
      admins: count(data.admins),
      locations: count(data.locations),
      integrations,
    };
  } catch (error) {
    console.error("Could not read browser demo data for Help & Support.", error);
    return empty;
  }
}

const ADMIN_FAQ = [
  [
    "How do I add or update an employee?",
    "Open Employee Management and use Add Employee or select an existing employee to update their profile.",
  ],
  [
    "Where can I review leave requests?",
    "Open Leave Management to review pending requests, see request history and update leave policies.",
  ],
  [
    "How do I check attendance?",
    "Use Attendance to review daily records, late arrivals and team attendance summaries.",
  ],
  [
    "Where can I find work assigned by the Organization Admin?",
    "Open Worklist from the sidebar to review assigned work, update its status and contact the Organization Admin.",
  ],
  [
    "How do I manage HRMS settings?",
    "Open Settings to manage organization preferences, security options, data and integrations.",
  ],
  [
    "How can I get help with account access?",
    "Contact OnexHR Support using the email or phone options on this page. Never share your password or verification codes.",
  ],
] as const;

const MANAGER_FAQ = [
  ["How do I review my team's leave requests?", "Open Leave Management, review the request details and approve or reject pending requests."],
  ["Where can I manage my team?", "Use Team or Employee Management to view team members and their assigned information."],
  ["How do I assign work?", "Open Assign Work, select the team member and add the task details, due date and priority."],
  ["Where can I check team attendance?", "Open Attendance to review team check-ins, late arrivals and absence records."],
  ["How do I update my personal details?", "Open Profile to review and update your manager profile information."],
  ["How can I get help with account access?", "Contact OnexHR Support using the email or phone options on this page. Never share your password or verification codes."],
] as const;

const EMPLOYEE_FAQ = [
  ["How do I apply for leave?", "Open Leave Request, choose the leave type and dates, add a reason and submit your request."],
  ["Where can I see my salary?", "Open My Salary to review your salary records and available payroll details."],
  ["How do I check my attendance?", "Use your employee dashboard and attendance sections to review check-ins and work records."],
  ["Where can I find my assigned work?", "Open Worklist to view tasks assigned to you and update their progress."],
  ["How do I update my profile?", "Open Profile to review your personal and employment information."],
  ["How can I get help with account access?", "Contact OnexHR Support using the email or phone options on this page. Never share your password or verification codes."],
] as const;

const ORGANIZATION_FAQ = [
  ["How do I manage organization administrators?", "Open Organization Admins to review, add or update co-founders and organization-wide administrators."],
  ["Where can I manage HR admins and managers?", "Open HR & Managers to view access, update roles and manage the organization leadership team."],
  ["How do I configure organization settings?", "Open Settings to manage organization details, billing, security, integrations and notifications."],
  ["Where can I review workforce reports?", "Open Reports to view organization workforce summaries and export available report data."],
  ["How do I manage departments and structure?", "Open Departments to review departments, heads and organization locations."],
  ["How can I get help with account access?", "Contact OnexHR Support using the email or phone options on this page. Never share your password or verification codes."],
] as const;

type HelpSupportProps = {
  role?: "admin" | "manager" | "employee" | "organization";
};

const HelpSupport: React.FC<HelpSupportProps> = ({ role = "admin" }) => {
  const [demoFacts] = useState(readDemoFacts);
  const FAQ =
    role === "manager"
      ? MANAGER_FAQ
      : role === "employee"
        ? EMPLOYEE_FAQ
        : role === "organization"
          ? ORGANIZATION_FAQ
          : ADMIN_FAQ;
  const roleLabel =
    role === "manager"
      ? "Manager"
      : role === "employee"
        ? "Employee"
        : role === "organization"
          ? "Organization"
          : "HR Admin";
  const workspaceTitle =
    role === "admin"
      ? "Demo Data"
      : role === "manager"
        ? "Manager Workspace"
        : role === "organization"
          ? "Organization Workspace"
          : "Employee Resources";
  const workspaceBadge =
    role === "admin"
      ? "Browser workspace"
      : role === "manager"
        ? "Team access"
        : role === "organization"
          ? "Organization access"
          : "My workspace";
  const workspaceDescription =
    role === "admin"
      ? "Sample organization data is saved in this browser. These counts reflect the shared demo workspace."
      : role === "manager"
        ? "Use the shortcuts below to find the team tools available to your manager account."
        : role === "organization"
          ? "Use these shortcuts to manage organization-wide people, structure and workspace configuration."
          : "Use the shortcuts below to quickly reach the employee tools and information you use most.";

  return (
    <div className="space-y-5">
      <div className="admin-page-banner">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Headphones className="text-[#14226b]" size={27} />
          Help & Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Find answers, contact support and get help with your {roleLabel} workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <Card className="relative h-full overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#D8E5FF]/80" />
          <div className="relative flex h-full flex-col">
            <CardTitle icon={LifeBuoy} title="Contact OnexHR Support" />
            <p className="mt-1 text-[12px] text-[#617492]">
              Talk to our team whenever you need a hand.
            </p>
            <ul className="mt-4 mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {([
                [Mail, "Email support", "support@onexhr.com", "Replies within 4 working hours", "mailto:support@onexhr.com", "Send an email"],
                [Phone, "Phone support", "+91 80 4718 2200", "Mon–Sat, 9 AM – 7 PM IST", "tel:+918047182200", "Call support"],
              ] as const).map(([Icon, title, value, note, href, action]) => (
                <li key={title} className="flex min-w-0 flex-col rounded-xl border border-[#AFC2E0] bg-[#F8FAFD] p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#14226b] shadow-sm">
                    <Icon size={18} />
                  </span>
                  <p className="mt-3 text-[12px] font-bold text-[#10284A]">{title}</p>
                  <p className="mt-1 break-all text-[13px] font-bold text-[#14226b]">{value}</p>
                  <p className="mt-1 min-h-8 text-[11px] leading-4 text-[#8795AA]">{note}</p>
                  <a
                    href={href}
                    className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#AFC2E0] bg-white px-3 py-2 text-[11px] font-bold text-[#14226b] transition hover:border-[#14226b]/50 hover:bg-[#EEF4FF]"
                  >
                    {action}<ChevronDown size={13} className="-rotate-90" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#EEF4FF] px-3 py-2.5 text-[11px] font-medium text-[#52688A] sm:mt-auto">
              <Clock3 size={14} className="shrink-0 text-[#14226b]" />
              Support is available Monday through Saturday.
            </div>
          </div>
        </Card>

        <Card className="relative h-full overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-indigo-100/70" />
          <div className="relative flex h-full flex-col">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CardTitle icon={BookOpen} title={workspaceTitle} />
              <span className="rounded-full bg-gradient-to-r from-[#14226b] to-[#14226b] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                {workspaceBadge}
              </span>
            </div>
            <p className="mt-1 max-w-xl text-[12px] leading-5 text-[#617492]">
              {workspaceDescription}
            </p>
            {role === "admin" ? (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[
                  { label: "Employees", value: demoFacts.employees },
                  { label: "HR admins", value: demoFacts.admins },
                  { label: "Locations", value: demoFacts.locations },
                  { label: "Connected apps", value: demoFacts.integrations },
                ].map((fact) => (
                  <div key={fact.label} className="rounded-xl border border-[#AFC2E0] bg-[#F8FAFD]/90 px-3 py-2.5">
                    <p className="h-6 text-lg font-extrabold leading-6 text-[#14226B]">{fact.value}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#617492]">{fact.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {(role === "manager"
                  ? [
                      { label: "Team", href: "/manager/team", value: "View members" },
                      { label: "Attendance", href: "/manager/team-attendance", value: "Review records" },
                      { label: "Leave", href: "/manager/leave-requests", value: "Manage requests" },
                      { label: "Work", href: "/manager/assign-task", value: "Assign tasks" },
                    ]
                  : role === "organization"
                    ? [
                        { label: "Administrators", href: "/org/co-founders", value: "Manage access" },
                        { label: "Employees", href: "/org/employees", value: "View workforce" },
                        { label: "Departments", href: "/org/departments", value: "Manage structure" },
                        { label: "Settings", href: "/org/settings", value: "Configure workspace" },
                      ]
                    : [
                      { label: "Worklist", href: "/employee/my-tasks", value: "View tasks" },
                      { label: "Leave", href: "/employee/apply-leave", value: "Apply for leave" },
                      { label: "Salary", href: "/employee/salary", value: "View records" },
                      { label: "Profile", href: "/employee/profile", value: "Update details" },
                    ]
                ).map((fact) => (
                  <Link
                    key={fact.label}
                    to={fact.href}
                    className="min-h-[96px] rounded-xl border border-[#AFC2E0] bg-[#F8FAFD]/90 px-4 py-4 transition hover:border-[#91A9D1] hover:bg-white"
                  >
                    <p className="text-[14px] font-semibold text-[#617492]">{fact.label}</p>
                    <p className="mt-2 text-[16px] font-extrabold text-[#14226b]">{fact.value}</p>
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#E5ECF7] pt-3">
              <p className="flex items-center gap-1.5 text-[10px] leading-4 text-[#8795AA]">
                <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
                {role === "admin"
                  ? "Demo data can be reset by the Organization Admin."
                  : "Use only the tools available to your signed-in role."}
              </p>
              <Link
                to={
                  role === "manager"
                    ? "/manager/worklist"
                    : role === "employee"
                      ? "/employee/my-tasks"
                      : role === "organization"
                        ? "/org"
                        : "/admin/worklist"
                }
                className="flex h-10 items-center gap-2 rounded-lg border border-[#14226b]/35 bg-white px-4 text-[12px] font-bold text-[#14226b] shadow-[0_0_10px_rgba(20,34,107,0.18)] transition hover:border-[#14226b]/60 hover:bg-[#EEF4FF] hover:shadow-[0_0_14px_rgba(20,34,107,0.26)]"
              >
                {role === "organization"
                  ? "View Overview"
                  : role === "manager"
                    ? "View Worklist"
                    : role === "employee"
                      ? "View Worklist"
                      : "View Worklist"}
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardTitle
          icon={LifeBuoy}
          title="Frequently Asked Questions"
          action={
            <span className="rounded-full border border-[#AFC2E0] bg-[#EEF4FF] px-3 py-1 text-[10px] font-bold text-[#14226b]">
              {FAQ.length} quick answers
            </span>
          }
        />
        <p className="mt-1 text-[12px] text-[#617492]">
          Quick guidance for common {roleLabel} tasks.
        </p>
        <div className="mt-4 grid grid-cols-1 items-start gap-2.5">
          {FAQ.map(([question, answer], index) => (
            <details
              key={question}
              className="group self-start rounded-xl border border-[#BDCCE4] bg-white px-4 py-3 transition hover:border-[#91A9D1] open:border-[#91A9D1] open:shadow-[0_6px_18px_rgba(29,91,255,0.08)]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 text-[12px] font-bold text-[#14226b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14226b] focus-visible:ring-offset-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#EEF4FF] text-[10px] font-extrabold text-[#14226b]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">{question}</span>
                <ChevronDown size={15} className="shrink-0 text-[#617492] transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 border-t border-[#E8EEF8] pl-10 pt-2.5 text-[11px] leading-5 text-[#617492]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default HelpSupport;
