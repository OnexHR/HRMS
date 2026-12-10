import React from "react";
import { BarChart3, CalendarCheck2, CalendarDays, ClipboardList, Download, FileSpreadsheet, IndianRupee, PieChart, Search, Trophy, TrendingUp, Users, X } from "lucide-react";
import { Card, CardTitle, LineChart, downloadCsv, lastMonths, monthLabel } from "../ManagerDashboard/ui";
import { MiniFacts, OrgStatCard, PageShell, DonutPanel } from "./Layout";
import { HEADCOUNT_12M, TODAY, WEEK_LABELS, WEEK_PRESENT, lakh } from "./data";
import { useOrg } from "./store";

type ReportCategory = "People" | "Operations" | "Finance" | "Performance";
type ReportDefinition = {
  name: string;
  description: string;
  category: ReportCategory;
  icon: React.ElementType;
  rows: () => Array<Array<string | number>>;
};

const REPORT_CATEGORIES: Array<"All reports" | ReportCategory> = [
  "All reports",
  "People",
  "Operations",
  "Finance",
  "Performance",
];

const CATEGORY_STYLES: Record<ReportCategory, { badge: string; icon: string }> = {
  People: { badge: "bg-blue-50 text-blue-700", icon: "bg-blue-50 text-blue-700" },
  Operations: { badge: "bg-emerald-50 text-emerald-700", icon: "bg-emerald-50 text-emerald-700" },
  Finance: { badge: "bg-amber-50 text-amber-700", icon: "bg-amber-50 text-amber-700" },
  Performance: { badge: "bg-violet-50 text-violet-700", icon: "bg-violet-50 text-violet-700" },
};

const Reports: React.FC = () => {
  const { data, nameOf, notify, log } = useOrg();
  const [reportQuery, setReportQuery] = React.useState("");
  const [reportCategory, setReportCategory] = React.useState<(typeof REPORT_CATEGORIES)[number]>("All reports");
  const working = data.employees.filter((e) => e.status !== "Inactive");
  const months = lastMonths(12).map(monthLabel);
  const lastPaid = data.payroll.find((r) => r.status === "Paid");
  const leaveDays = data.leaves.filter((l) => l.status === "Approved").reduce((s, l) => s + l.days, 0);
  const departments = data.departments.map((d) => ({ ...d, count: working.filter((e) => e.department === d.name).length }));
  const completedReviews = data.reviews.filter((review) => review.status === "Completed" && review.rating !== null);
  const averageRating = completedReviews.length
    ? completedReviews.reduce((sum, review) => sum + (review.rating ?? 0), 0) / completedReviews.length
    : null;
  const reviewBands = [
    { label: "Excellent", range: "4.5–5.0", count: completedReviews.filter((r) => (r.rating ?? 0) >= 4.5).length, color: "#22B573" },
    { label: "Good", range: "3.5–4.4", count: completedReviews.filter((r) => (r.rating ?? 0) >= 3.5 && (r.rating ?? 0) < 4.5).length, color: "#2F6BEA" },
    { label: "Needs improvement", range: "Below 3.5", count: completedReviews.filter((r) => (r.rating ?? 0) < 3.5).length, color: "#F59E42" },
  ];
  const averageAttendance = Math.round(WEEK_PRESENT.reduce((sum, value) => sum + value, 0) / WEEK_PRESENT.length);
  const bestAttendance = Math.max(...WEEK_PRESENT);
  const bestAttendanceDay = WEEK_LABELS[WEEK_PRESENT.indexOf(bestAttendance)];
  // Donut + legend show the five biggest teams; the rest are grouped so the legend stays short.
  const deptGroups = (() => {
    const sorted = [...departments].sort((x, y) => y.count - x.count);
    const top = sorted.slice(0, 5).map((d) => ({ label: d.name, count: d.count, color: d.color, hint: undefined as string | undefined }));
    const rest = sorted.slice(5);
    return rest.length ? [...top, { label: `Others (${rest.length})`, count: rest.reduce((n, d) => n + d.count, 0), color: "#A3AFC2", hint: rest.map((d) => d.name).join(", ") }] : top;
  })();

  const reports: ReportDefinition[] = [
    { name: "Employee Directory", description: "Every employee with department, role, manager and status.", category: "People", icon: Users, rows: () => [["ID", "Name", "Email", "Department", "Designation", "Manager", "Status", "Joined"], ...data.employees.map((e) => [e.id, e.name, e.email, e.department, e.designation, e.manager, e.status, e.joinDate])] },
    { name: "Attendance — Today", description: "Check-in, check-out and status for everyone today.", category: "Operations", icon: CalendarCheck2, rows: () => [["ID", "Name", "Department", "Check In", "Check Out", "Status"], ...working.map((e) => [e.id, e.name, e.department, e.checkIn, e.checkOut, e.attendance])] },
    { name: "Leave Register", description: "All leave requests with dates, days and decisions.", category: "Operations", icon: ClipboardList, rows: () => [["Employee", "Type", "From", "To", "Days", "Status", "Reason"], ...data.leaves.map((l) => [nameOf(l.employeeId), l.type, l.from, l.to, l.days, l.status, l.reason])] },
    { name: "Payroll Summary", description: "Gross, deductions and net pay for every pay run.", category: "Finance", icon: IndianRupee, rows: () => [["Month", "Pay Date", "Employees", "Gross", "Deductions", "Net", "Status"], ...data.payroll.map((r) => [r.month, r.payDate, r.employees, r.gross, r.deductions, r.gross - r.deductions, r.status])] },
    { name: "Headcount by Department", description: "Filled vs budgeted roles for each department.", category: "People", icon: PieChart, rows: () => [["Department", "Head", "Headcount", "Budget", "Open Roles", "Location"], ...departments.map((d) => [d.name, d.head, d.count, d.budget, Math.max(0, d.budget - d.count), d.location])] },
    { name: "Performance Ratings", description: "Review status, goals and ratings for the current cycle.", category: "Performance", icon: Trophy, rows: () => [["Employee", "Cycle", "Goals Done", "Rating", "Status"], ...data.reviews.map((r) => [nameOf(r.employeeId), r.cycle, `${r.goalsDone}/${r.goals}`, r.rating ?? "", r.status])] },
  ];

  const filteredReports = reports.filter((report) => {
    const matchesCategory = reportCategory === "All reports" || report.category === reportCategory;
    const matchesSearch = !reportQuery.trim() || `${report.name} ${report.description} ${report.category}`.toLowerCase().includes(reportQuery.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });
  const snapshotDate = new Date(`${TODAY}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const download = (r: ReportDefinition) => {
    const rows = r.rows();
    downloadCsv(`${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${TODAY}.csv`, rows);
    log(`Downloaded the ${r.name} report`);
    notify(`${r.name} downloaded (${rows.length - 1} rows).`);
  };

  return (
    <PageShell
      crumb="Reports"
      title="Reports & Analytics"
      subtitle="Clear workforce insights and export-ready reports for your organization."
      icon={BarChart3}
      actions={
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-blue-200/80 bg-white/80 px-3.5 py-2 shadow-sm">
          <CalendarDays size={16} className="text-[#1D4ED8]" />
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[#7183A3]">Data snapshot</span>
            <span className="block text-[12px] font-bold text-[#10284A]">{snapshotDate}</span>
          </span>
        </div>
      }
    >
      <section className="rounded-2xl border border-white/80 bg-white/80 p-3 shadow-[0_8px_30px_rgba(37,70,170,0.07)] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OrgStatCard label="Headcount" value={working.length} sub={`+${HEADCOUNT_12M[HEADCOUNT_12M.length - 1] - HEADCOUNT_12M[0]} in 12 months`} icon={Users} tone="blue" />
          <OrgStatCard label="Attendance Rate" value={`${averageAttendance}%`} sub="This week's average" icon={CalendarCheck2} tone="green" />
          <OrgStatCard label="Leave Days Taken" value={leaveDays} sub="Approved this year" icon={ClipboardList} tone="orange" />
          <OrgStatCard label="Monthly Payroll" value={lastPaid ? lakh(lastPaid.gross - lastPaid.deductions) : "—"} sub={lastPaid ? `Net · ${lastPaid.month}` : "No payroll paid yet"} icon={IndianRupee} tone="purple" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle
            icon={TrendingUp}
            title="Headcount Growth"
            action={<span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">Last 12 months</span>}
          />
          <div className="mt-4"><LineChart labels={months} series={[{ name: "Headcount", color: "#2F6BEA", values: HEADCOUNT_12M, fill: true }]} yMax={30} ticks={3} showTooltip tooltipLabels={months} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">Employees on the last day of each month, past 12 months.</p>
          <MiniFacts columns={4} items={[
            { label: "Joined (12 mo)", value: data.employees.filter((e) => e.joinDate >= "2025-12-01").length, hint: "New employees", color: "#169A5F" },
            { label: "Left (12 mo)", value: data.transitions.filter((t) => t.kind === "Exit" && t.steps.every((s) => s.done)).length + data.employees.filter((e) => e.status === "Inactive").length, hint: "Exits completed", color: "#D2444F" },
            { label: "Net growth", value: `+${Math.round(((HEADCOUNT_12M[HEADCOUNT_12M.length - 1] - HEADCOUNT_12M[0]) / HEADCOUNT_12M[0]) * 100)}%`, hint: "Year over year" },
            { label: "Open roles", value: Math.max(0, data.departments.reduce((s, d) => s + d.budget, 0) - working.length), hint: "Budgeted, unfilled" },
          ]} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle
            icon={PieChart}
            title="Department Overview"
            action={<span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">{departments.length} teams</span>}
          />
          <DonutPanel
            segments={deptGroups.map((g) => ({ value: g.count, color: g.color }))}
            center={<div><p className="text-[24px] font-extrabold leading-none">{working.length}</p><p className="mt-1 text-[12px] font-bold">Employees</p></div>}
            legend={deptGroups.map((g) => ({ label: g.label, value: `${g.count} · ${working.length ? Math.round((g.count / working.length) * 100) : 0}%`, color: g.color, hint: g.hint }))}
          />
          <MiniFacts items={(() => {
            const sorted = [...departments].sort((x, y) => y.count - x.count);
            const budget = departments.reduce((s, d) => s + d.budget, 0);
            return [
              { label: "Largest team", value: sorted[0]?.name ?? "—", hint: sorted[0] ? `${sorted[0].count} people` : "" },
              { className: "xl:max-2xl:hidden", label: "Smallest team", value: sorted[sorted.length - 1]?.name ?? "—", hint: sorted.length ? `${sorted[sorted.length - 1].count} people` : "" },
              { className: "xl:max-2xl:hidden", label: "Avg. team size", value: departments.length ? (working.length / departments.length).toFixed(1) : "—", hint: `${departments.length} departments` },
              { label: "Roles filled", value: budget ? `${Math.round((working.length / budget) * 100)}%` : "—", hint: `${working.length} of ${budget} budgeted` },
            ];
          })()} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle
            icon={CalendarCheck2}
            title="Weekly Attendance"
            action={<span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">This week</span>}
          />
          <div className="mt-3">
            <LineChart
              labels={WEEK_LABELS}
              series={[{ name: "Present", color: "#22B573", values: WEEK_PRESENT, fill: true }]}
              yMax={100}
              ticks={4}
              suffix="%"
              showTooltip
            />
          </div>
          <MiniFacts
            columns={4}
            items={[
              { label: "Week average", value: `${averageAttendance}%`, hint: "Present each day", color: "#169A5F" },
              { label: "Best day", value: `${bestAttendance}%`, hint: bestAttendanceDay, color: "#169A5F" },
              { label: "Days tracked", value: WEEK_PRESENT.length, hint: "This week" },
              { label: "Above 90%", value: WEEK_PRESENT.filter((value) => value >= 90).length, hint: "Days on target" },
            ]}
          />
        </Card>
        <Card>
          <CardTitle
            icon={Trophy}
            title="Performance Ratings"
            action={<span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">Completed reviews</span>}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl bg-gradient-to-r from-[#F5F3FF] to-[#F8FAFF] px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold text-[#617492]">Average rating</p>
              <p className="mt-1 text-2xl font-extrabold leading-none text-[#10284A]">{averageRating === null ? "—" : `${averageRating.toFixed(1)} / 5`}</p>
            </div>
            <p className="text-[12px] font-semibold text-[#617492]">{completedReviews.length} rated review{completedReviews.length === 1 ? "" : "s"}</p>
          </div>
          <div className="mt-5 space-y-4">
            {reviewBands.map((band) => {
              const percentage = completedReviews.length ? Math.round((band.count / completedReviews.length) * 100) : 0;
              return (
                <div key={band.label}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px]">
                    <span className="font-bold text-[#40577A]">{band.label} <span className="font-medium text-[#8795AA]">· {band.range}</span></span>
                    <span className="shrink-0 font-bold text-[#10284A]">{band.count} <span className="font-medium text-[#8795AA]">({percentage}%)</span></span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF2F7]">
                    <div className="h-full rounded-full transition-[width]" style={{ width: `${percentage}%`, backgroundColor: band.color }} />
                  </div>
                </div>
              );
            })}
            {!completedReviews.length && <p className="rounded-lg bg-[#F8FAFD] px-3 py-4 text-center text-[12px] text-[#8795AA]">Completed review ratings will appear here.</p>}
          </div>
        </Card>
      </div>

      <Card>
        <CardTitle
          icon={FileSpreadsheet}
          title="Report Library"
          action={<span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-bold text-[#52688A]">{filteredReports.length} of {reports.length} reports</span>}
        />
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter reports by category" className="flex max-w-full gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {REPORT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={reportCategory === category}
                onClick={() => setReportCategory(category)}
                className={`shrink-0 rounded-lg px-3 py-2 text-[12px] font-bold transition ${
                  reportCategory === category
                    ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-sm"
                    : "border border-transparent text-[#4B5F7D] hover:border-[#DCE6F7] hover:bg-[#F5F8FE]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[#2459A6] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100 lg:max-w-xs">
            <Search size={15} className="shrink-0" />
            <input
              value={reportQuery}
              onChange={(event) => setReportQuery(event.target.value)}
              placeholder="Search reports..."
              aria-label="Search reports"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-[#10284A] outline-none placeholder:text-[#7C8CA6]"
            />
            {reportQuery && (
              <button type="button" onClick={() => setReportQuery("")} aria-label="Clear report search" className="text-[#7C8CA6] hover:text-[#10284A]">
                <X size={14} />
              </button>
            )}
          </label>
        </div>
        {filteredReports.length ? (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((r) => {
            const Icon = r.icon;
            const categoryStyle = CATEGORY_STYLES[r.category];
            const rowCount = r.rows().length - 1;
            return (
              <article key={r.name} className="group flex min-h-[188px] flex-col rounded-xl border border-[#DCE6F7] bg-gradient-to-b from-[#FBFDFF] to-[#F3F7FF] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#AFC8F5] hover:shadow-[0_10px_24px_rgba(37,70,170,0.10)]">
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${categoryStyle.icon} transition group-hover:scale-105`}><Icon size={20} /></span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${categoryStyle.badge}`}>{r.category}</span>
                </div>
                <div className="mt-3 flex-1">
                  <h3 className="text-[13px] font-extrabold text-[#10284A]">{r.name}</h3>
                  <p className="mt-1 text-[12px] leading-5 text-[#617492]">{r.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6ECF6] pt-3">
                  <span className="text-[11px] font-medium text-[#7183A3]">{rowCount} records · CSV</span>
                  <button
                    type="button"
                    onClick={() => download(r)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 text-[11px] font-bold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    <Download size={13} /> Export
                  </button>
                </div>
              </article>
            );
          })}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-[#C7D5E9] bg-[#F8FAFD] px-4 py-10 text-center">
            <p className="text-[13px] font-bold text-[#40577A]">No reports found</p>
            <p className="mt-1 text-[12px] text-[#8795AA]">Try another search or choose a different category.</p>
          </div>
        )}
        <p className="mt-4 text-[11px] text-[#8795AA]">Exports use the latest organization data available in this dashboard.</p>
      </Card>
    </PageShell>
  );
};

export default Reports;
