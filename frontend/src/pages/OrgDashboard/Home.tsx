import React from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, Building2, CalendarDays, Check, ClipboardCheck, ClipboardList, Clock3, Crown, Eye, History, LayoutDashboard, Megaphone, Paperclip, PartyPopper, PieChart, Plane, UserRound, UserRoundPlus, Users2, Wallet, X, Zap } from "lucide-react";
import { Card, CardTitle, Legend, LineChart, LinkButton } from "../ManagerDashboard/ui";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { ActivityList, DashStat, DataTable, MiniFacts, PageShell, PersonCell, QuickTiles, RoleBadge, DonutPanel } from "./Layout";
import { adminForPerson, getLeaveRequesterGroup, nextBirthdayDate, WEEK_LABELS, WEEK_PRESENT, attendanceFacts, fmtDate, orgPath } from "./data";
import type { Employee, LeaveRequest } from "./data";
import { useOrg } from "./store";

type TrendPeriod = "week" | "month" | "last3months";
const TREND_PERIOD_OPTIONS = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "last3months", label: "Last 3 Months" },
];
const today = new Date();
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });
const fullMonthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const currentMonthLabel = fullMonthFormatter.format(today);
const lastThreeMonthDates = [-2, -1, 0].map((offset) =>
  new Date(today.getFullYear(), today.getMonth() + offset, 1),
);
const lastThreeMonthLabels = lastThreeMonthDates.map((date) => monthFormatter.format(date));
const lastThreeMonthTooltipLabels = lastThreeMonthDates.map((date) => fullMonthFormatter.format(date));
const weekStart = new Date(today);
weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
const weekDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const weekTooltipLabels = WEEK_LABELS.map((_, offset) => {
  const date = new Date(weekStart);
  date.setDate(weekStart.getDate() + offset);
  return weekDateFormatter.format(date);
});
const monthWeekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"];
const ATTENDANCE_TRENDS: Record<TrendPeriod, { labels: string[]; values: number[]; tooltipLabels: string[] }> = {
  week: { labels: WEEK_LABELS, values: WEEK_PRESENT, tooltipLabels: weekTooltipLabels },
  month: {
    labels: monthWeekLabels,
    values: [89, 92, 87, 91],
    tooltipLabels: monthWeekLabels.map((week) => `${currentMonthLabel} · ${week}`),
  },
  last3months: { labels: lastThreeMonthLabels, values: [87, 89, 91], tooltipLabels: lastThreeMonthTooltipLabels },
};

function DashboardPanelTitle({ icon: Icon, title, action }: { icon: React.ElementType; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Icon className="text-blue-600" size={23} />
        <h2 className="text-[20px] font-extrabold text-[#14226B]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

type UpcomingEvent = { id: string; title: string; date: string; type: "Birthday" | "Company event" };

function formatAdminId(admin: ReturnType<typeof adminForPerson>, fallback: string) {
  if (!admin) return fallback;
  const prefix = admin.role.startsWith("HR") ? "HR" : admin.role === "Manager" ? "MGR" : "ADM";
  const suffix = admin.id.replace(/^[^-]+-/, "");
  return `${prefix}-${suffix}`;
}

function LeaveRequestDetailsModal({ leave, admin, employee, onClose }: {
  leave: LeaveRequest;
  admin: ReturnType<typeof adminForPerson>;
  employee?: Employee;
  onClose: () => void;
}) {
  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const statusClass = leave.status === "Approved"
    ? "bg-green-100 text-green-700"
    : leave.status === "Rejected"
      ? "bg-red-100 text-red-700"
      : "bg-orange-100 text-orange-700";
  const attachments = leave.attachments ?? [];
  const requesterGroup = getLeaveRequesterGroup(leave.employeeId, admin ? [admin] : [], employee ? [employee] : []);
  const requesterGroupLabel = {
    employee: "Employee",
    hrAdmin: "HR Admin",
    manager: "Manager",
    otherAdmin: "Other Admin",
  }[requesterGroup];
  const requesterRole = admin?.role ?? employee?.designation ?? "Employee";
  const requesterDepartment = admin?.department ?? employee?.department ?? "Not provided";
  const requesterIdLabel = admin ? `${admin.role} ID` : "Employee ID";
  const details = [
    { label: requesterIdLabel, value: formatAdminId(admin, leave.employeeId) },
    { label: "Requester Role", value: requesterRole },
    { label: "Department", value: requesterDepartment },
    { label: "Email", value: admin?.email ?? employee?.email ?? "Not provided" },
    ...(employee ? [{ label: "Phone", value: employee.phone || "Not provided" }] : []),
    { label: "Leave Type", value: leave.type },
    { label: "Approving Authority", value: leave.approvingAuthority ?? "Organization Admin" },
    { label: "Day Type", value: leave.dayType ?? "Not specified" },
    { label: "From Date", value: fmtDate(leave.from) },
    { label: "To Date", value: fmtDate(leave.to) },
    { label: "Contact While on Leave", value: leave.contactWhileOnLeave ?? "Not provided" },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-leave-request-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
              <Users2 size={23} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                {requesterGroupLabel} Leave Request
              </p>
              <h2 id="org-leave-request-title" className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                {admin?.name ?? employee?.name ?? leave.employeeId}
              </h2>
              <p className="mt-1 text-sm font-medium text-blue-100">
                {requesterRole} · {requesterDepartment}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusClass}`}>{leave.status}</span>
            <button
              type="button"
              aria-label="Close leave request details"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="min-h-0 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
          <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEFF] text-blue-700">
                  <CalendarDays size={19} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Leave Period</p>
                  <p className="mt-1 text-sm font-bold text-[#14226B] sm:text-base">
                    {fmtDate(leave.from)} <span className="text-blue-400">–</span> {fmtDate(leave.to)}
                  </p>
                </div>
              </div>
              <div className="min-w-[92px] rounded-xl bg-[#EEF3FF] px-4 py-2 text-center">
                <p className="text-xl font-extrabold text-[#14226B]">{leave.days}</p>
                <p className="text-[11px] font-semibold text-slate-500">
                  {leave.days === 1 ? "day" : "days"}
                </p>
              </div>
            </div>
          </section>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-blue-100 bg-white p-3.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(240px,0.8fr)]">
            <section className="rounded-2xl border border-blue-100 bg-white p-4">
              <h3 className="text-sm font-bold text-[#14226B]">Reason for Leave</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{leave.reason}</p>
            </section>

            <section className="rounded-2xl border border-blue-100 bg-white p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
                <Paperclip size={16} className="text-blue-600" />
                Attachments
              </h3>
              {attachments.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {attachments.map((attachment) => (
                    <li key={attachment} className="flex min-w-0 items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2.5 text-sm font-semibold text-slate-700">
                      <Paperclip size={15} className="shrink-0 text-blue-600" />
                      <span className="min-w-0 break-all">{attachment}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-sm text-slate-500">
                  No attachments provided.
                </p>
              )}
            </section>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { data, nameOf, decide } = useOrg();
  const [trendPeriod, setTrendPeriod] = React.useState<TrendPeriod>("week");
  const [selectedLeave, setSelectedLeave] = React.useState<LeaveRequest | null>(null);
  const [reviewedLeaveStatuses, setReviewedLeaveStatuses] = React.useState<Record<string, "Approved" | "Rejected">>({});

  const working = data.employees.filter((e) => e.status !== "Inactive");
  const total = working.length;
  const managerCount = data.admins.filter((admin) => admin.role === "Manager").length;
  const hrAdminCount = data.admins.filter((admin) => admin.role.startsWith("HR")).length;
  const overviewTotal = total + managerCount + hrAdminCount;
  const overviewPercent = (count: number) => overviewTotal ? Math.round((count / overviewTotal) * 100) : 0;
  const count = (mark: string) => working.filter((e) => e.attendance === mark).length;
  const present = count("Present") + count("Late");
  const onLeave = count("On Leave");
  const absent = count("Absent");
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const pendingLeaves = data.leaves.filter((l) => l.status === "Pending");
  const displayedLeaveRequests = data.leaves.filter((l) => l.status === "Pending" || reviewedLeaveStatuses[l.id] === l.status);
  const pendingRegs = data.regularizations.filter((r) => r.status === "Pending");
  const joinedThisMonth = data.employees.filter((e) => e.joinDate >= "2026-11-01").length;
  const trend = ATTENDANCE_TRENDS[trendPeriod];
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const upcomingHolidays = data.holidays
    .filter((holiday) => holiday.date >= todayIso && !holiday.cancelled)
    .sort((a, b) => a.date.localeCompare(b.date));
  const upcomingEvents: UpcomingEvent[] = [
    ...data.employees.flatMap((employee) => {
      if (employee.status === "Inactive" || !employee.dateOfBirth) return [];
      const date = nextBirthdayDate(employee.dateOfBirth, today);
      return date ? [{ id: `birthday-${employee.id}`, title: `${employee.name}'s birthday`, date, type: "Birthday" as const }] : [];
    }),
    ...data.events
      .filter((event) => (event.status === "Scheduled" || event.status === "Published") && event.date >= todayIso)
      .map((event) => ({ id: event.id, title: event.title, date: event.date, type: "Company event" as const })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const latestAnnouncements = data.announcements
    .filter((announcement) => announcement.status !== "Draft")
    .sort((a, b) => b.date.localeCompare(a.date));
  const trendAverage = Math.round(trend.values.reduce((sum, value) => sum + value, 0) / trend.values.length);
  const bestTrendIndex = trend.values.indexOf(Math.max(...trend.values));
  const lowestTrendIndex = trend.values.indexOf(Math.min(...trend.values));
  const targetPeriods = trend.values.filter((value) => value >= 90).length;
  const trendUnit = trendPeriod === "week" ? "day" : trendPeriod === "month" ? "week" : "month";
  const trendPeriodLabel = trendPeriod === "last3months" ? "3-month" : trendPeriod;
  const trendFacts = [
    { label: `${trendPeriodLabel[0].toUpperCase()}${trendPeriodLabel.slice(1)} average`, value: `${trendAverage}%`, hint: "Present rate" },
    { label: `Best ${trendUnit}`, value: `${trend.values[bestTrendIndex]}%`, hint: trend.labels[bestTrendIndex], color: "#169A5F" },
    { label: `Lowest ${trendUnit}`, value: `${trend.values[lowestTrendIndex]}%`, hint: trend.labels[lowestTrendIndex], color: "#E57F1F" },
    { label: "On target", value: `${targetPeriods}/${trend.values.length}`, hint: `${trendUnit[0].toUpperCase()}${trendUnit.slice(1)}s at 90% or more` },
  ];
  const departments = data.departments.map((d) => {
    const headcount = data.employees.filter((e) => e.department === d.name && e.status !== "Inactive").length;
    return { label: d.name, value: headcount, max: Math.max(d.budget, headcount), color: d.color, caption: `${headcount} of ${d.budget} budgeted roles filled`, right: `${headcount}` };
  });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <PageShell
      crumb="Dashboard"
      title={`${greeting}, ${data.admin.name}!`}
      subtitle="Here's your organization overview for this month."
      icon={LayoutDashboard}
      actions={
        <div className="relative flex shrink-0 flex-col items-center gap-2">
          <RoleBadge label="Organization Admin" icon={Building2} hideIcon />
          <RoleBadge label={data.admin.role} icon={data.admin.role === "Founder" ? Crown : UserRound} variant={data.admin.role === "Founder" ? "founder" : "standard"} />
        </div>
      }
    >

      <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashStat label="Total Employees" value={total} sub={`${joinedThisMonth} joined in the last month`} size="dashboard" tone="blue" icon={Users2} onClick={() => navigate(orgPath("employees"))} />
          <DashStat label="Present Today" value={present} sub={`${pct(present)}% of workforce · ${count("Late")} late`} size="dashboard" tone="green" icon={ClipboardCheck} onClick={() => navigate(orgPath("attendance"))} />
          <DashStat label="On Leave" value={onLeave} sub={`${pct(onLeave)}% of workforce`} size="dashboard" tone="orange" icon={Plane} onClick={() => navigate(orgPath("leaves"))} />
          <DashStat label="Pending Approvals" value={pendingLeaves.length + pendingRegs.length} sub={`${pendingLeaves.length} leave · ${pendingRegs.length} attendance`} size="dashboard" tone="purple" icon={Clock3} onClick={() => navigate(orgPath("leaves"))} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card className="org-dashboard-admin-panel">
          <DashboardPanelTitle
            icon={BarChart3}
            title="Attendance Trends"
            action={
              <div className="flex flex-wrap items-center justify-end gap-2">
                <div className="w-40">
                  <StyledSelect
                    value={trendPeriod}
                    options={TREND_PERIOD_OPTIONS}
                    onChange={(value) => {
                      if (value === "week" || value === "month" || value === "last3months") setTrendPeriod(value);
                    }}
                    leadingIcon={<CalendarDays size={14} />}
                    ariaLabel="Attendance trend period"
                    triggerClassName="!h-9 !rounded-lg !border-[#B8CDF2] !py-2 !pl-3 !pr-8 !text-[13px] !font-medium !shadow-none"
                  />
                </div>
                <LinkButton onClick={() => navigate(orgPath("attendance"))}>View Details</LinkButton>
              </div>
            }
          />
          {trendPeriod === "month" && (
            <p className="mt-1 text-xs font-semibold text-[#617492]">Showing attendance for {currentMonthLabel}</p>
          )}
          <div className="mt-2">
            <LineChart
              key={trendPeriod}
              labels={trend.labels}
              series={[{ name: "Present", color: "#2F6BEA", values: trend.values, fill: true }]}
              tooltipLabels={trend.tooltipLabels}
              yMin={60}
              yMax={100}
              suffix="%"
              chartHeight={270}
              showTooltip
            />
          </div>
          <div className="mt-1 flex justify-center"><Legend items={[["Present (%)", "#2F6BEA"]]} /></div>
          <MiniFacts columns={4} items={trendFacts} cardClassName="org-dashboard-admin-fact" />
        </Card>

        <Card className="org-dashboard-admin-panel flex flex-col">
          <DashboardPanelTitle
            icon={PieChart}
            title="Workforce Today"
            action={<LinkButton onClick={() => navigate(orgPath("attendance"))}>View Details</LinkButton>}
          />
          <DonutPanel
            max={total}
            segments={[{ value: present, color: "#2F6BEA" }, { value: onLeave, color: "#F59E42" }, { value: absent, color: "#C5CEDC" }]}
            center={<div><p className="text-[24px] font-extrabold leading-none">{pct(present)}%</p><p className="mt-1 text-[12px] font-bold">Present</p></div>}
            legend={[{ label: "Present", value: present, color: "#2F6BEA" }, { label: "On Leave", value: onLeave, color: "#F59E42" }, { label: "Absent", value: absent, color: "#C5CEDC" }]}
          />
          <MiniFacts items={attendanceFacts(data)} cardClassName="org-dashboard-admin-fact" />
        </Card>
      </div>

      <Card>
        <CardTitle
          icon={CalendarDays}
          title="Pending Leave Requests"
          action={<LinkButton onClick={() => navigate(orgPath("leaves"))}>View All</LinkButton>}
        />
        <DataTable<LeaveRequest>
          rows={displayedLeaveRequests}
          rowKey={(l) => l.id}
          empty="No leave requests are waiting."
          pageSize={Math.max(displayedLeaveRequests.length, 1)}
          maxHeight="min(62vh, 350px)"
          columns={[
            { label: "Requester", render: (l) => <PersonCell name={nameOf(l.employeeId)} sub={adminForPerson(l.employeeId, data.admins, data.employees)?.role ?? "Employee"} centerText /> },
            { label: "Leave Type", render: (l) => l.type },
            { label: "Duration", render: (l) => `${fmtDate(l.from, false)} – ${fmtDate(l.to, false)} · ${l.days}d` },
            { label: "Reason", render: (l) => <span className="block max-w-[200px] truncate">{l.reason}</span> },
            { label: "Applied On", render: (l) => fmtDate(l.appliedOn) },
            {
              label: "Status",
              render: (l) => {
                const statusClass = l.status === "Approved"
                  ? "bg-emerald-50 text-emerald-700"
                  : l.status === "Rejected"
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-700";
                return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass}`}>{l.status}</span>;
              },
            },
            {
              label: "Actions",
              render: (l) => (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLeave(l)}
                    title={`View ${nameOf(l.employeeId)}'s leave request`}
                    aria-label={`View ${nameOf(l.employeeId)}'s leave request details`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-blue-300 text-blue-600 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
                  >
                    <Eye size={16} />
                  </button>
                  {l.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewedLeaveStatuses((current) => ({ ...current, [l.id]: "Approved" }));
                          decide("leaves", l.id, "Approved");
                        }}
                        title={`Approve ${nameOf(l.employeeId)}'s leave request`}
                        aria-label={`Approve ${nameOf(l.employeeId)}'s leave request`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-green-300 text-green-600 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-200"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewedLeaveStatuses((current) => ({ ...current, [l.id]: "Rejected" }));
                          decide("leaves", l.id, "Rejected");
                        }}
                        title={`Reject ${nameOf(l.employeeId)}'s leave request`}
                        aria-label={`Reject ${nameOf(l.employeeId)}'s leave request`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>
      {selectedLeave && (
        <LeaveRequestDetailsModal
          leave={selectedLeave}
          admin={adminForPerson(selectedLeave.employeeId, data.admins, data.employees)}
          employee={data.employees.find((person) => person.id === selectedLeave.employeeId)}
          onClose={() => setSelectedLeave(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="!rounded-[24px] !border-white/80 !bg-white/90 !p-5 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur sm:!p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Building2 size={25} className="shrink-0 text-[#2459A6]" />
              <h2 className="truncate text-[20px] font-extrabold text-[#14226B]">Departments</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(orgPath("departments"))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[14px] font-bold text-[#2459A6] transition hover:bg-[#EEF4FF] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
            >
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-x-12 gap-y-7 sm:grid-cols-2">
            {departments.map((department) => (
              <div key={department.label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-extrabold text-[#10284A] sm:text-[18px]">{department.label}</p>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#EEF2F7]">
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{
                        width: `${department.max ? Math.min(100, (department.value / department.max) * 100) : 0}%`,
                        background: department.color,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[12px] font-medium text-[#8795AA] sm:text-[13px]">{department.caption}</p>
                </div>
                <b className="text-[17px] font-extrabold text-[#10284A] sm:text-[19px]">{department.right}</b>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="self-start">
            <CardTitle icon={Zap} title="Quick Actions" />
            <QuickTiles
              items={[
                ["Invite HR / Admin", UserRoundPlus, () => navigate(`${orgPath("admins")}?new=1`)],
                ["Assign Task", ClipboardList, () => navigate(orgPath("tasks"))],
                ["Run Payroll", Wallet, () => navigate(orgPath("payroll"))],
                ["New Announcement", Megaphone, () => navigate(`${orgPath("announcements")}?new=1`)],
              ]}
            />
          </Card>
          <Card>
            <CardTitle icon={Users2} title="People by Role" />
            <DonutPanel
              minHeight={140}
              max={overviewTotal}
              segments={[
                { value: total, color: "#2F6BEA" },
                { value: managerCount, color: "#8B5CF6" },
                { value: hrAdminCount, color: "#22B573" },
              ]}
              center={
                <div className="text-center">
                  <p className="text-[22px] font-extrabold leading-none text-[#10284A]">{overviewTotal}</p>
                  <p className="mt-1 text-[10px] font-bold text-[#8795AA]">Total People</p>
                </div>
              }
              legend={[
                { label: "Employees", value: `${total} · ${overviewPercent(total)}%`, color: "#2F6BEA", hint: "Non-inactive workforce" },
                { label: "Managers", value: `${managerCount} · ${overviewPercent(managerCount)}%`, color: "#8B5CF6", hint: "Manager role accounts" },
                { label: "HR Admins", value: `${hrAdminCount} · ${overviewPercent(hrAdminCount)}%`, color: "#22B573", hint: "Includes HR Managers" },
              ]}
            />
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="flex h-[396px] flex-col">
          <CardTitle icon={CalendarDays} title="Upcoming Holidays" action={<LinkButton onClick={() => navigate(orgPath("holidays"))}>View Details</LinkButton>} />
          <div className="mt-3 min-h-0 max-h-[320px] flex-1 space-y-2 overflow-y-auto pr-1">
            {upcomingHolidays.length > 0 ? upcomingHolidays.map((holiday) => {
              const date = new Date(`${holiday.date}T00:00:00`);
              const typeClass = holiday.type === "Public"
                ? "bg-blue-50 text-blue-700"
                : holiday.type === "Company"
                  ? "bg-purple-50 text-purple-700"
                  : "bg-amber-50 text-amber-700";
              return (
                <div key={`${holiday.name}-${holiday.date}`} className="flex h-[56px] min-w-0 items-center gap-3 rounded-xl border border-[#EDF1F8] px-3">
                  <div className="flex h-9 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EEF4FF] text-[#2459A6]">
                    <span className="text-[9px] font-bold uppercase leading-none">{monthFormatter.format(date)}</span>
                    <span className="mt-0.5 text-[15px] font-extrabold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-[#10284A]">{holiday.name}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#8795AA]">{fmtDate(holiday.date)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${typeClass}`}>{holiday.type}</span>
                </div>
              );
            }) : (
              <p className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
                No upcoming holidays scheduled.
              </p>
            )}
          </div>
        </Card>
        <Card className="flex h-[396px] flex-col">
          <CardTitle icon={PartyPopper} title="Upcoming Events" action={<LinkButton onClick={() => navigate(orgPath("events"))}>View All</LinkButton>} />
          <ul className="mt-3 min-h-0 max-h-[320px] flex-1 space-y-2 overflow-y-auto pr-1">
            {upcomingEvents.length > 0 ? upcomingEvents.map((event) => {
              const date = new Date(`${event.date}T00:00:00`);
              const typeClass = event.type === "Birthday"
                ? "bg-pink-50 text-pink-700"
                : "bg-purple-50 text-purple-700";
              return (
                <li key={event.id} className="flex h-[56px] min-w-0 items-center gap-3 rounded-xl border border-[#EDF1F8] px-3">
                  <div className="flex h-9 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EEF4FF] text-[#2459A6]">
                    <span className="text-[9px] font-bold uppercase leading-none">{monthFormatter.format(date)}</span>
                    <span className="mt-0.5 text-[15px] font-extrabold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-[#10284A]">{event.title}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#8795AA]">{fmtDate(event.date)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${typeClass}`}>{event.type}</span>
                </li>
              );
            }) : (
              <li className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
                No upcoming events scheduled.
              </li>
            )}
          </ul>
        </Card>
        <Card className="flex h-[396px] flex-col">
          <CardTitle icon={History} title="Recent Activity" />
          <ActivityList
            items={data.activity}
            className="min-h-0 flex-1 overflow-y-auto pr-1 [&>li]:py-5"
            empty="No activity yet — changes you make across the dashboard are listed here."
          />
        </Card>
        <Card className="flex h-[396px] flex-col">
          <CardTitle
            icon={Megaphone}
            title="Latest Announcements"
            action={<LinkButton onClick={() => navigate(orgPath("announcements"))}>View All</LinkButton>}
          />
          <ul className="mt-3 min-h-0 max-h-[320px] flex-1 space-y-2 overflow-y-auto pr-1">
            {latestAnnouncements.length > 0 ? latestAnnouncements.map((announcement) => (
              <li key={announcement.id} className="flex h-[56px] min-w-0 items-center gap-3 rounded-xl border border-[#EDF1F8] px-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-[#10284A]">{announcement.title}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#8795AA]">
                    {announcement.status === "Scheduled" ? "Scheduled · " : ""}
                    {fmtDate(announcement.date)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                  {announcement.category}
                </span>
              </li>
            )) : (
              <li className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
                No announcements yet.
              </li>
            )}
          </ul>
        </Card>
      </div>
    </PageShell>
  );
};

export default Home;
