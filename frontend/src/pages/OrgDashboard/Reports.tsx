import React from "react";
import { BarChart3, CalendarCheck2, ClipboardList, Download, FileSpreadsheet, IndianRupee, PieChart, Trophy, TrendingUp, Users } from "lucide-react";
import { Card, CardTitle, LineChart, StatCard, downloadCsv, lastMonths, monthLabel } from "../ManagerDashboard/ui";
import { MiniFacts, PageShell, DonutPanel } from "./Layout";
import { HEADCOUNT_12M, TODAY, WEEK_PRESENT, lakh } from "./data";
import { useOrg } from "./store";

const Reports: React.FC = () => {
  const { data, nameOf, notify, log } = useOrg();
  const working = data.employees.filter((e) => e.status !== "Inactive");
  const months = lastMonths(12).map(monthLabel);
  const lastPaid = data.payroll.find((r) => r.status === "Paid");
  const leaveDays = data.leaves.filter((l) => l.status === "Approved").reduce((s, l) => s + l.days, 0);
  const departments = data.departments.map((d) => ({ ...d, count: working.filter((e) => e.department === d.name).length }));
  // Donut + legend show the five biggest teams; the rest are grouped so the legend stays short.
  const deptGroups = (() => {
    const sorted = [...departments].sort((x, y) => y.count - x.count);
    const top = sorted.slice(0, 5).map((d) => ({ label: d.name, count: d.count, color: d.color, hint: undefined as string | undefined }));
    const rest = sorted.slice(5);
    return rest.length ? [...top, { label: `Others (${rest.length})`, count: rest.reduce((n, d) => n + d.count, 0), color: "#A3AFC2", hint: rest.map((d) => d.name).join(", ") }] : top;
  })();

  const REPORTS: Array<{ name: string; description: string; icon: React.ElementType; rows: () => Array<Array<string | number>> }> = [
    { name: "Employee Directory", description: "Every employee with department, role, manager and status.", icon: Users, rows: () => [["ID", "Name", "Email", "Department", "Designation", "Manager", "Status", "Joined"], ...data.employees.map((e) => [e.id, e.name, e.email, e.department, e.designation, e.manager, e.status, e.joinDate])] },
    { name: "Attendance — Today", description: "Check-in, check-out and status for everyone today.", icon: CalendarCheck2, rows: () => [["ID", "Name", "Department", "Check In", "Check Out", "Status"], ...working.map((e) => [e.id, e.name, e.department, e.checkIn, e.checkOut, e.attendance])] },
    { name: "Leave Register", description: "All leave requests with dates, days and decisions.", icon: ClipboardList, rows: () => [["Employee", "Type", "From", "To", "Days", "Status", "Reason"], ...data.leaves.map((l) => [nameOf(l.employeeId), l.type, l.from, l.to, l.days, l.status, l.reason])] },
    { name: "Payroll Summary", description: "Gross, deductions and net pay for every pay run.", icon: IndianRupee, rows: () => [["Month", "Pay Date", "Employees", "Gross", "Deductions", "Net", "Status"], ...data.payroll.map((r) => [r.month, r.payDate, r.employees, r.gross, r.deductions, r.gross - r.deductions, r.status])] },
    { name: "Headcount by Department", description: "Filled vs budgeted roles for each department.", icon: PieChart, rows: () => [["Department", "Head", "Headcount", "Budget", "Open Roles", "Location"], ...departments.map((d) => [d.name, d.head, d.count, d.budget, Math.max(0, d.budget - d.count), d.location])] },
    { name: "Performance Ratings", description: "Review status, goals and ratings for the current cycle.", icon: Trophy, rows: () => [["Employee", "Cycle", "Goals Done", "Rating", "Status"], ...data.reviews.map((r) => [nameOf(r.employeeId), r.cycle, `${r.goalsDone}/${r.goals}`, r.rating ?? "", r.status])] },
  ];

  const download = (r: (typeof REPORTS)[number]) => {
    const rows = r.rows();
    downloadCsv(`${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${TODAY}.csv`, rows);
    log(`Downloaded the ${r.name} report`);
    notify(`${r.name} downloaded (${rows.length - 1} rows).`);
  };

  return (
    <PageShell crumb="Reports" title="Reports & Analytics" subtitle="How the organization is growing, and every report you can export." icon={BarChart3}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Headcount" value={working.length} sub={`+${HEADCOUNT_12M[HEADCOUNT_12M.length - 1] - HEADCOUNT_12M[0]} in 12 months`} icon={Users} tone="blue" />
        <StatCard label="Attendance Rate" value={`${Math.round(WEEK_PRESENT.reduce((a, b) => a + b, 0) / WEEK_PRESENT.length)}%`} sub="This week's average" icon={CalendarCheck2} tone="green" />
        <StatCard label="Leave Days Taken" value={leaveDays} sub="Approved this year" icon={ClipboardList} tone="orange" />
        <StatCard label="Monthly Payroll" value={lastPaid ? lakh(lastPaid.gross - lastPaid.deductions) : "—"} sub={lastPaid ? `Net · ${lastPaid.month}` : "No payroll paid yet"} icon={IndianRupee} tone="purple" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardTitle icon={TrendingUp} title="Headcount Growth" />
          <div className="mt-4"><LineChart labels={months} series={[{ name: "Headcount", color: "#2F6BEA", values: HEADCOUNT_12M, fill: true }]} yMax={30} ticks={3} /></div>
          <p className="mt-1 text-[11px] text-[#8795AA]">Employees on the last day of each month, past 12 months.</p>
          <MiniFacts columns={4} items={[
            { label: "Joined (12 mo)", value: data.employees.filter((e) => e.joinDate >= "2025-12-01").length, hint: "New employees", color: "#169A5F" },
            { label: "Left (12 mo)", value: data.transitions.filter((t) => t.kind === "Exit" && t.steps.every((s) => s.done)).length + data.employees.filter((e) => e.status === "Inactive").length, hint: "Exits completed", color: "#D2444F" },
            { label: "Net growth", value: `+${Math.round(((HEADCOUNT_12M[HEADCOUNT_12M.length - 1] - HEADCOUNT_12M[0]) / HEADCOUNT_12M[0]) * 100)}%`, hint: "Year over year" },
            { label: "Open roles", value: Math.max(0, data.departments.reduce((s, d) => s + d.budget, 0) - working.length), hint: "Budgeted, unfilled" },
          ]} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={PieChart} title="Department Overview" />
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

      <Card>
        <CardTitle icon={FileSpreadsheet} title="Download Reports" />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {REPORTS.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.name} className="flex items-start gap-3 rounded-xl border border-[#DCE6F7] bg-gradient-to-b from-[#F8FBFF] to-[#F0F6FF] p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-[#1F63E8] shadow-sm"><Icon size={19} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold text-[#10284A]">{r.name}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-[#617492]">{r.description}</p>
                  <button type="button" onClick={() => download(r)} className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1F63E8] hover:underline"><Download size={13} />Download CSV</button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </PageShell>
  );
};

export default Reports;
