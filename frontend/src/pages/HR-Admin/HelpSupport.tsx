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

const FAQ = [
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

const HelpSupport: React.FC = () => {
  const [demoFacts] = useState(readDemoFacts);

  return (
    <div className="space-y-5">
      <div className="admin-page-banner">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Headphones className="text-blue-600" size={27} />
          Help & Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Find answers, contact support and get help with your HRMS workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-blue-100/70" />
          <div className="relative">
            <CardTitle icon={LifeBuoy} title="Contact OnexHR Support" />
            <p className="mt-1 text-[12px] text-[#617492]">
              Talk to our team whenever you need a hand.
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([
                [Mail, "Email support", "support@onexhr.com", "Replies within 4 working hours", "mailto:support@onexhr.com", "Send an email"],
                [Phone, "Phone support", "+91 80 4718 2200", "Mon–Sat, 9 AM – 7 PM IST", "tel:+918047182200", "Call support"],
              ] as const).map(([Icon, title, value, note, href, action]) => (
                <li key={title} className="flex min-w-0 flex-col rounded-xl border border-[#AFC2E0] bg-[#F8FAFD] p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#1F63E8] shadow-sm">
                    <Icon size={18} />
                  </span>
                  <p className="mt-3 text-[12px] font-bold text-[#10284A]">{title}</p>
                  <p className="mt-1 break-all text-[13px] font-bold text-[#1F63E8]">{value}</p>
                  <p className="mt-1 min-h-8 text-[11px] leading-4 text-[#8795AA]">{note}</p>
                  <a
                    href={href}
                    className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-blue-100 bg-white px-3 py-2 text-[11px] font-bold text-[#1D5BFF] transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    {action}<ChevronDown size={13} className="-rotate-90" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50/80 px-3 py-2 text-[11px] font-medium text-[#52688A]">
              <Clock3 size={14} className="shrink-0 text-[#1D5BFF]" />
              Support is available Monday through Saturday.
            </div>
          </div>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-indigo-100/70" />
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CardTitle icon={BookOpen} title="Demo Data" />
              <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                Browser workspace
              </span>
            </div>
            <p className="mt-1 max-w-xl text-[12px] leading-5 text-[#617492]">
              Sample organization data is saved in this browser. These counts reflect the shared demo workspace.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {[
                { label: "Employees", value: demoFacts.employees },
                { label: "HR admins", value: demoFacts.admins },
                { label: "Locations", value: demoFacts.locations },
                { label: "Connected apps", value: demoFacts.integrations },
              ].map((fact) => (
                <div key={fact.label} className="rounded-xl border border-[#AFC2E0] bg-[#F8FAFD]/90 px-3 py-2.5">
                  <p className="text-lg font-extrabold leading-6 text-[#14226B]">{fact.value}</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#617492]">{fact.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5ECF7] pt-3">
              <p className="flex items-center gap-1.5 text-[10px] leading-4 text-[#8795AA]">
                <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
                Demo data can be reset by the Organization Admin.
              </p>
              <Link
                to="/admin/worklist"
                className="flex h-10 items-center gap-2 rounded-lg border border-blue-100 bg-white px-4 text-[12px] font-bold text-[#1D5BFF] transition hover:bg-blue-50"
              >
                View Worklist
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
            <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1D5BFF]">
              {FAQ.length} quick answers
            </span>
          }
        />
        <p className="mt-1 text-[12px] text-[#617492]">
          Quick guidance for common HR Admin tasks.
        </p>
        <div className="mt-4 grid grid-cols-1 items-start gap-2.5">
          {FAQ.map(([question, answer], index) => (
            <details
              key={question}
              className="group self-start rounded-xl border border-[#BDCCE4] bg-white px-4 py-3 transition hover:border-[#91A9D1] open:border-[#91A9D1] open:shadow-[0_6px_18px_rgba(29,91,255,0.08)]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 text-[12px] font-bold text-[#10284A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[10px] font-extrabold text-[#1D5BFF]">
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
