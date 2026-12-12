import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BarChart3, CalendarCheck2, CalendarClock, CalendarDays, Download, FileText, Mail, PieChart, Plane, Save, Star, TrendingUp, Trophy, Users, Zap } from "lucide-react";
import employeeApi from "../../lib/employeeApi";
import type { ManagerDashboardData, TeamAttendanceRow, TeamAttendanceStats } from "../../types/Employee";
import { Avatar, Card, CardTitle, Donut, InfoModal, Legend, LineChart, LinkButton, PageShell, Pill, PrimaryButton, QuickActions, StatCard, Th, downloadCsv, field, lastMonths, monthLabel, sameMonth } from "./ui";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { MiniFacts } from "../OrgDashboard/Layout";
import { WEEK_LABELS, WEEK_PRESENT } from "../OrgDashboard/data";

type LeaveItem = NonNullable<ManagerDashboardData["pendingLeaves"]>[number];
type Tab = "Attendance" | "Performance" | "Leaves" | "Employee Summary";
type TrendPeriod = "week" | "month" | "last3months";
const TREND_PERIOD_OPTIONS = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "last3months", label: "Last 3 Months" },
];
const COLORS = ["#2F6BEA", "#22B573", "#8B5CF6", "#F59E42"];
const today = new Date();
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });
const fullMonthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const currentMonthLabel = fullMonthFormatter.format(today);
const lastThreeMonthDates = [-2, -1, 0].map((offset) =>
  new Date(today.getFullYear(), today.getMonth() + offset, 1),
);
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
const DEMO_ROWS: TeamAttendanceRow[] = [
  { _id: "EMP001", name: "Ayesha Khan", department: "Engineering", attendance: "Present", checkIn: "09:02 AM", checkOut: "06:04 PM" },
  { _id: "EMP002", name: "Rahul Verma", department: "Product", attendance: "Present", checkIn: "09:10 AM", checkOut: "06:15 PM" },
  { _id: "EMP003", name: "Priya Sharma", department: "Design", attendance: "On Leave", checkIn: "—", checkOut: "—" },
  { _id: "EMP004", name: "Daniel Lee", department: "Engineering", attendance: "Late", checkIn: "09:42 AM", checkOut: "06:20 PM" },
];
const DEMO_STATS: TeamAttendanceStats = { total: 24, present: 18, late: 2, absent: 2, onLeave: 2 };
const DEMO_LEAVES: LeaveItem[] = [
  { _id: "leave-1", employee: { firstName: "Riya", lastName: "Mehta" }, leaveType: "casual", fromDate: "2026-12-12", toDate: "2026-12-13", reason: "Family commitment", status: "Pending" },
  { _id: "leave-2", employee: { firstName: "Priya", lastName: "Sharma" }, leaveType: "sick", fromDate: "2026-12-10", toDate: "2026-12-10", reason: "Medical appointment", status: "Approved" },
];
const DEMO_PERFORMANCE = [
  { name: "Ayesha Khan", department: "Engineering", score: 95, status: "Excellent" },
  { name: "Priya Singh", department: "Product", score: 93, status: "Excellent" },
  { name: "Rohan Mehta", department: "Engineering", score: 91, status: "Excellent" },
];

const nameOf = (row: TeamAttendanceRow) => row.name || [row.firstName, row.lastName].filter(Boolean).join(" ") || "Team Member";
const leaveName = (leave: LeaveItem) => {
  const info = leave.employee as { firstName?: unknown; lastName?: unknown } | undefined;
  return [info?.firstName, info?.lastName].filter((p): p is string => typeof p === "string" && p.length > 0).join(" ") || "Team Member";
};
const attLabel = (value?: string) => {
  const key = (value ?? "").toLowerCase();
  return key === "leave" || key === "on leave" ? "On Leave" : key === "late" ? "Late" : key === "absent" ? "Absent" : key === "present" ? "Present" : "—";
};

const Reports: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [rows, setRows] = React.useState<TeamAttendanceRow[]>(DEMO_ROWS);
  const [stats, setStats] = React.useState<TeamAttendanceStats | null>(DEMO_STATS);
  const [leaves, setLeaves] = React.useState<LeaveItem[]>(DEMO_LEAVES);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [tab, setTab] = React.useState<Tab>("Attendance");
  const [scheduleName, setScheduleName] = React.useState("Weekly attendance summary");
  const [scheduleFrequency, setScheduleFrequency] = React.useState("Weekly");
  const [scheduleRecipient, setScheduleRecipient] = React.useState("manager.team@onexhr.com");
  const [scheduledReports, setScheduledReports] = React.useState([
    { name: "Monthly team attendance", frequency: "Monthly", recipient: "hr@onexhr.com", status: "Active" },
    { name: "Weekly leave summary", frequency: "Weekly", recipient: "manager.team@onexhr.com", status: "Active" },
    { name: "Quarterly performance review", frequency: "Quarterly", recipient: "leadership@onexhr.com", status: "Active" },
  ]);
  const [trendPeriod, setTrendPeriod] = React.useState<TrendPeriod>("week");

  React.useEffect(() => {
    let active = true;
    (async () => {
      const [s, r, d] = await Promise.allSettled([
        employeeApi.get<{ stats: TeamAttendanceStats }>("/team/attendance/stats"),
        employeeApi.get<{ rows: TeamAttendanceRow[] }>("/team/attendance/rows"),
        employeeApi.get<ManagerDashboardData>("/managers-dashboard"),
      ]);
      if (!active) return;
      if (s.status === "fulfilled" && s.value.data?.stats) setStats(s.value.data.stats);
      if (r.status === "fulfilled" && r.value.data?.rows?.length) setRows(r.value.data.rows);
      if (d.status === "fulfilled" && d.value.data?.pendingLeaves?.length) setLeaves(d.value.data.pendingLeaves);
      if ([s, r, d].some((x) => x.status === "rejected")) setError("Some report data could not be loaded.");
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  React.useEffect(() => {
    if (location.pathname === "/manager/schedule-report") {
      window.requestAnimationFrame(() => {
        document.getElementById("schedule-report")?.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    }
  }, [location.pathname]);

  const total = stats?.total ?? rows.length;
  const present = stats?.present ?? 0;
  const late = stats?.late ?? 0;
  const onLeave = stats?.onLeave ?? rows.filter((row) =>
    ["leave", "on leave"].includes(row.attendance?.toLowerCase() ?? ""),
  ).length;
  const absent = stats?.absent ?? rows.filter((row) =>
    row.attendance?.toLowerCase() === "absent",
  ).length;
  const rate = total ? Math.round(((present + late) / total) * 1000) / 10 : 0;
  const teamOverviewCategories = [
    { label: "Present", value: present, color: "#2F6BEA" },
    { label: "Late", value: late, color: "#EAB308" },
    { label: "On Leave", value: onLeave, color: "#F59E42" },
    { label: "Absent", value: absent, color: "#C5CEDC" },
  ];
  const teamOverviewPresentPct = total ? Math.round((present / total) * 100) : 0;

  const deptCounts = Object.entries(rows.reduce<Record<string, number>>((acc, row) => { const k = row.department || "Others"; acc[k] = (acc[k] ?? 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]);
  const topDepts = deptCounts.slice(0, 3);
  const otherCount = deptCounts.slice(3).reduce((sum, [, n]) => sum + n, 0);
  const deptList = otherCount ? [...topDepts, ["Others", otherCount] as [string, number]] : topDepts;

  const months = lastMonths(6);
  const leaveSeries = months.map((m) => leaves.filter((l) => sameMonth(new Date(String(l.fromDate)), m)).length);
  const yMax = Math.max(4, Math.ceil(Math.max(0, ...leaveSeries) / 2) * 2);

  const attendanceTrends: Record<TrendPeriod, { labels: string[]; values: number[]; tooltipLabels: string[] }> = {
    week: { labels: WEEK_LABELS, values: WEEK_PRESENT, tooltipLabels: weekTooltipLabels },
    month: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      values: [89, 92, 87, 91],
      tooltipLabels: ["Week 1", "Week 2", "Week 3", "Week 4"].map((week) => `${currentMonthLabel} · ${week}`),
    },
    last3months: {
      labels: lastThreeMonthDates.map((date) => monthFormatter.format(date)),
      values: [87, 89, 91],
      tooltipLabels: lastThreeMonthDates.map((date) => fullMonthFormatter.format(date)),
    },
  };
  const trend = attendanceTrends[trendPeriod];
  const trendAverage = Math.round(trend.values.reduce((sum, value) => sum + value, 0) / trend.values.length);
  const bestIndex = trend.values.indexOf(Math.max(...trend.values));
  const lowestIndex = trend.values.indexOf(Math.min(...trend.values));
  const targetPeriods = trend.values.filter((value) => value >= 90).length;
  const trendUnit = trendPeriod === "week" ? "day" : trendPeriod === "month" ? "week" : "month";
  const trendPeriodLabel = trendPeriod === "last3months" ? "3-month" : trendPeriod;
  const trendFacts = [
    { label: `${trendPeriodLabel[0].toUpperCase()}${trendPeriodLabel.slice(1)} average`, value: `${trendAverage}%`, hint: "Present rate" },
    { label: `Best ${trendUnit}`, value: `${trend.values[bestIndex]}%`, hint: trend.labels[bestIndex], color: "#169A5F" },
    { label: `Lowest ${trendUnit}`, value: `${trend.values[lowestIndex]}%`, hint: trend.labels[lowestIndex], color: "#E57F1F" },
    { label: "On target", value: `${targetPeriods}/${trend.values.length}`, hint: `${trendUnit[0].toUpperCase()}${trendUnit.slice(1)}s at 90% or more` },
  ];

  const tableHead: Record<Tab, string[]> = {
    Attendance: ["ID", "Employee", "Department", "Check In", "Check Out", "Status"],
    Performance: ["ID", "Employee", "Department", "Performance", "Status"],
    Leaves: ["ID", "Employee", "Leave Type", "Dates", "Reason", "Status"],
    "Employee Summary": ["ID", "Employee", "Department", "Designation", "Email", "Status"],
  };
  const detailedTabs: Tab[] = ["Attendance", "Performance", "Leaves", "Employee Summary"];
  const detailedTabIndex = detailedTabs.indexOf(tab);
  const detailedColumnWidths: Record<Tab, string[]> = {
    Attendance: ["10%", "18%", "18%", "18%", "18%", "18%"],
    Performance: ["12%", "28%", "24%", "18%", "18%"],
    Leaves: ["10%", "18%", "18%", "18%", "24%", "12%"],
    "Employee Summary": ["10%", "18%", "18%", "18%", "24%", "12%"],
  };
  const tableRows: Array<{ key: string; id: string; name: string; cells: React.ReactNode[] }> =
    tab === "Attendance" ? rows.map((r, i) => ({ key: r._id || `a${i}`, id: r._id || `EMP-${String(i + 1).padStart(3, "0")}`, name: nameOf(r), cells: [r.department || "—", r.checkIn || "—", r.checkOut || "—", <Pill key="s" text={attLabel(r.attendance)} />] })) :
    tab === "Leaves" ? leaves.map((l, i) => ({ key: typeof l._id === "string" ? l._id : `l${i}`, id: typeof l._id === "string" ? l._id : `LV-${String(i + 1).padStart(3, "0")}`, name: leaveName(l), cells: [String(l.leaveType || "—"), `${new Date(String(l.fromDate)).toLocaleDateString("en-US", { month: "short", day: "2-digit" })} – ${new Date(String(l.toDate)).toLocaleDateString("en-US", { month: "short", day: "2-digit" })}`, typeof l.reason === "string" && l.reason ? l.reason : "—", <Pill key="s" text={String(l.status || "pending").replace(/^./, (c) => c.toUpperCase())} />] })) :
    tab === "Employee Summary" ? rows.map((r, i) => ({ key: r._id || `e${i}`, id: r._id || `EMP-${String(i + 1).padStart(3, "0")}`, name: nameOf(r), cells: [r.department || "—", field(r, "designation") || "—", field(r, "email") || "—", <Pill key="s" text={attLabel(r.attendance)} />] })) :
    tab === "Performance" ? DEMO_PERFORMANCE.map((person, i) => ({ key: `p${i}`, id: `PER-${String(i + 1).padStart(3, "0")}`, name: person.name, cells: [person.department, `${person.score}%`, person.status] })) : [];

  const downloadReport = () => {
    if (tab === "Performance") {
      downloadCsv("performance-report.csv", [tableHead.Performance, ...DEMO_PERFORMANCE.map((person, index) => [`PER-${String(index + 1).padStart(3, "0")}`, person.name, person.department, `${person.score}%`, person.status])]);
      return;
    }
    downloadCsv(`${tab.toLowerCase().replace(/ /g, "-")}-report.csv`, [tableHead[tab], ...tableRows.map((r) => [r.id, r.name, ...r.cells.map((c) => (typeof c === "string" ? c : (c as React.ReactElement<{ text: string }>).props.text))])]);
  };

  const scheduleReport = () => {
    const name = scheduleName.trim();
    const recipient = scheduleRecipient.trim();
    if (!name) {
      setNotice("Please enter a report name before scheduling.");
      return;
    }
    setScheduledReports((current) => [
      { name, frequency: scheduleFrequency, recipient: recipient || "manager.team@onexhr.com", status: "Active" },
      ...current,
    ]);
    setNotice(`"${name}" scheduled ${scheduleFrequency.toLowerCase()} for ${recipient || "the manager team"}.`);
  };

  const blank = loading ? "—" : undefined;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header className="admin-page-banner flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-blue-950">Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">Get powerful insights about your team and organization.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={downloadReport}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-[13px] font-bold text-white shadow-[0_8px_18px_rgba(29,91,255,0.20)]"
          >
            <Download size={16} /> Download Report
          </button>
        </div>
      </header>
      {error && <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2 text-[12px] font-semibold text-rose-600">{error}</p>}

      <div className="manager-stat-card-panel grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={blank ?? total} sub="Current team size" icon={Users} tone="blue" />
        <StatCard label="Attendance Rate" value={blank ?? `${rate}%`} sub="Today (present + late)" icon={CalendarCheck2} tone="green" />
        <StatCard label="Performance Avg." value="4.2" sub="Sample performance" icon={Star} tone="orange" />
        <StatCard label="Total Leaves" value={blank ?? leaves.length} sub="All team requests" icon={Plane} tone="blue" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle
            icon={BarChart3}
            title="Attendance Analytics"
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
                <LinkButton onClick={() => navigate("/manager/team-attendance")}>View Details</LinkButton>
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
        <div className="flex h-full min-h-0 flex-col gap-3">
        <Card className="flex flex-col">
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <PieChart size={20} className="shrink-0 text-[#2459A6]" />
            <h2 className="truncate text-[20px] font-extrabold text-[#14226B]">Department Overview</h2>
          </div>
          <div className="mt-5 grid grid-cols-[140px_minmax(0,1fr)] items-center gap-3">
            <Donut
              size={140}
              thickness={20}
              max={rows.length}
              segments={deptList.map(([, n], i) => ({ value: n, color: COLORS[i % COLORS.length] }))}
            >
              <div>
                <p className="text-[24px] font-extrabold leading-none">{loading ? "—" : rows.length}</p>
                <p className="mt-1 text-[12px] font-bold">Total</p>
              </div>
            </Donut>
            <div className="min-w-0 space-y-3 text-[11px]">
              {deptList.map(([name, n], i) => {
                const percentage = rows.length ? Math.round((n / rows.length) * 100) : 0;
                return (
                  <div key={name} className="grid grid-cols-[8px_minmax(0,1fr)_28px_34px] items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="font-medium text-[#40577A]">{name}</span>
                    <strong className="text-right text-[#14226B]">{n}</strong>
                    <span className="text-right text-[#6B7C99]">{percentage}%</span>
                  </div>
                );
              })}
              {deptList.length === 0 && <p className="text-[#8795AA]">No department data.</p>}
              <div className="border-t border-[#EDF1F7] pt-2 text-[11px] font-semibold text-[#6B7C99]">
                Team size <span className="float-right text-[#14226B]">{rows.length}</span>
              </div>
            </div>
          </div>
        </Card>
          <Card className="flex min-h-0 flex-1 flex-col">
            <CardTitle icon={Zap} title="Quick Actions" />
            <div className="mt-3 grid flex-1 auto-rows-fr grid-cols-2 gap-2">
              {([
                ["Generate Report", FileText, downloadReport],
                ["Export Data", Download, downloadReport],
                ["View Analytics", BarChart3, () => navigate("/manager/performance")],
                ["Schedule Report", CalendarDays, () => document.getElementById("schedule-report")?.scrollIntoView({ block: "start", behavior: "smooth" })],
              ] as const).map(([label, Icon, onClick]) => (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  className="manager-overview-quick-action flex min-h-10 min-w-0 items-center justify-start gap-2 whitespace-nowrap rounded-lg border border-[#DCE6F7] bg-[#F8FAFD] px-2.5 text-left text-[11px] font-bold text-[#10284A] transition hover:border-[#1F63E8] hover:bg-[#EEF4FF]"
                >
                  <Icon size={15} className="shrink-0 text-[#1F63E8]" />
                  <span className="whitespace-nowrap">{label}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card>
          <CardTitle icon={TrendingUp} title="Employee Performance" />
          <p className="mt-6 rounded-lg bg-[#F5F8FE] p-5 text-center text-[12px] leading-5 text-[#617492]">Average performance is 4.2/5 across Engineering, Product and Design.</p>
        </Card>
        <Card>
          <CardTitle icon={Trophy} title="Top Performers" />
          <p className="mt-6 rounded-lg bg-[#F5F8FE] p-5 text-center text-[12px] leading-5 text-[#617492]">Ayesha Khan, Priya Singh and Rohan Mehta are the top performers this period.</p>
        </Card>
        <Card>
          <CardTitle icon={CalendarDays} title="Leave Trends" />
          <LineChart labels={months.map(monthLabel)} yMax={yMax} ticks={yMax / 2} series={[{ name: "Leaves", color: "#2F6BEA", values: leaveSeries, fill: true }]} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <Card>
          <CardTitle
            icon={FileText}
            title="Detailed Reports"
            action={
              <button
                type="button"
                onClick={downloadReport}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-[12px] font-bold text-white shadow-[0_8px_18px_rgba(29,91,255,0.20)] transition hover:-translate-y-0.5"
              >
                <Download size={15} /> Export CSV
              </button>
            }
          />
          <div className="relative mt-4 grid max-w-full grid-cols-4 overflow-x-auto rounded-xl border border-blue-100 bg-[#F8FAFF] p-1 text-[13px]">
            <span
              aria-hidden="true"
              className="absolute bottom-1 top-1 w-[calc(25%-2px)] rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] shadow-[0_5px_14px_rgba(29,91,255,0.22)] transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${detailedTabIndex * 100}%)` }}
            />
            {detailedTabs.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`relative z-[1] min-w-[118px] rounded-lg px-3.5 py-2 font-semibold transition-colors duration-300 ${
                  tab === t
                    ? "text-white"
                    : "text-[#2459A6] hover:bg-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {
            <div className="mt-3 max-h-[300px] overflow-x-auto overflow-y-auto rounded-xl border border-blue-100">
              <table className="w-full min-w-[720px] table-fixed text-left text-[13px]">
                <colgroup>
                  {detailedColumnWidths[tab].map((width, index) => (
                    <col key={index} style={{ width }} />
                  ))}
                </colgroup>
                <thead className="sticky top-0 z-10"><tr className="bg-[#F3F6FC] text-center text-[12px] font-bold text-[#10284A]">{tableHead[tab].map((h, i, arr) => <Th key={h} first={i === 0} last={i === arr.length - 1}>{h}</Th>)}</tr></thead>
                <tbody>
                  {tableRows.map((r) => (
                    <tr key={r.key} className="border-b border-[#F0F3F8] last:border-0">
                      <td className="whitespace-nowrap py-3 px-2 text-center font-semibold text-[#2459A6]">{r.id}</td>
                      <td className="py-3 px-2 text-center"><div className="flex items-center justify-center gap-2"><Avatar name={r.name} /><span className="truncate font-semibold">{r.name}</span></div></td>
                      {r.cells.map((c, i) => <td key={i} className="max-w-[180px] truncate px-2 text-center">{c}</td>)}
                    </tr>
                  ))}
                  {tableRows.length === 0 && <tr><td colSpan={tableHead[tab].length} className="h-20 text-center text-[12px] text-[#8795AA]">{loading ? "Loading report…" : "No data available."}</td></tr>}
                </tbody>
              </table>
            </div>
          }
        </Card>
      </div>

      <div id="schedule-report" className="scroll-mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Card>
          <CardTitle icon={CalendarClock} title="Schedule a Report" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Report name</span>
              <input
                value={scheduleName}
                onChange={(event) => setScheduleName(event.target.value)}
                placeholder="e.g. Weekly attendance summary"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#DCE6F7] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#1D5BFF] focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Frequency</span>
              <StyledSelect
                value={scheduleFrequency}
                onChange={setScheduleFrequency}
                ariaLabel="Report frequency"
                options={["Daily", "Weekly", "Monthly", "Quarterly"].map((value) => ({ value, label: value }))}
                triggerClassName="mt-1.5 h-11 py-2.5 pl-3 pr-9 text-[13px]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[12px] font-semibold text-[#4B5F7D]">Recipient email</span>
              <div className="relative mt-1.5">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C8CA6]" />
                <input
                  type="email"
                  value={scheduleRecipient}
                  onChange={(event) => setScheduleRecipient(event.target.value)}
                  placeholder="team@example.com"
                  className="h-11 w-full rounded-xl border border-[#DCE6F7] bg-white py-2.5 pl-10 pr-3.5 text-[13px] outline-none transition focus:border-[#1D5BFF] focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </label>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={scheduleReport}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 text-[13px] font-bold text-white shadow-[0_8px_18px_rgba(29,91,255,0.20)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(29,91,255,0.28)]"
            >
              <Save size={16} /> Schedule Report
            </button>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8795AA]">
              <Mail size={14} /> Delivered by email
            </span>
          </div>
        </Card>

        <Card>
          <CardTitle
            icon={CalendarClock}
            title="Scheduled Reports"
            action={
              <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-xs font-bold text-white shadow-sm">
                {scheduledReports.length} active
              </span>
            }
          />
          <div className="mt-4 max-h-[218px] space-y-3 overflow-y-auto pr-1">
            {scheduledReports.map((report, index) => (
              <div key={`${report.name}-${index}`} className="flex items-center gap-3 rounded-xl border border-[#E6ECF6] bg-[#F8FAFD] p-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E4ECFF] text-[#2459A6]">
                  <FileText size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-[#14226B]">{report.name}</p>
                  <p className="mt-1 truncate text-[11px] text-[#8795AA]">
                    {report.frequency} · {report.recipient}
                  </p>
                </div>
                <Pill text={report.status} tone="green" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {notice && <InfoModal title="Reports" message={notice} onClose={() => setNotice(null)} />}
    </div>
  );
};

export default Reports;
