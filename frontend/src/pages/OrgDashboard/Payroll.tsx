import React from "react";
import { CalendarClock, Download, IndianRupee, PieChart, Play, Users, Wallet, CircleCheck } from "lucide-react";
import { Card, CardTitle, Pill, StatCard, downloadCsv } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, PageShell, PersonCell, SmallButton, Tabs, DonutPanel } from "./Layout";
import { fmtDate, inr, lakh } from "./data";
import type { Employee, PayrollRun } from "./data";
import { useOrg, useTab } from "./store";

const FLOW: PayrollRun["status"][] = ["Draft", "Processing", "Paid"];
const BREAKDOWN = [["Basic Salary", 0.5, "#2F6BEA"], ["HRA", 0.2, "#8B5CF6"], ["Allowances", 0.18, "#22B573"], ["Deductions (PF, PT, TDS)", 0.12, "#F59E42"]] as const;

const Payroll: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [tab, setTab] = useTab(["runs", "salaries"] as const, "runs");
  const [department, setDepartment] = React.useState("");
  const [search, setSearch] = React.useState("");

  const current = data.payroll[0];
  const lastPaid = data.payroll.find((r) => r.status === "Paid");
  const onPayroll = data.employees.filter((e) => e.status !== "Inactive");
  const avg = onPayroll.length ? onPayroll.reduce((s, e) => s + e.salary, 0) / onPayroll.length : 0;
  const salaries = onPayroll.filter((e) => (!department || e.department === department) && (!search.trim() || e.name.toLowerCase().includes(search.trim().toLowerCase())));

  const register = (run: PayrollRun) => {
    downloadCsv(`payroll-register-${run.id}.csv`, [
      ["Employee ID", "Name", "Department", "Gross (₹)", "Deductions (₹)", "Net (₹)"],
      ...onPayroll.map((e) => [e.id, e.name, e.department, e.salary, Math.round(e.salary * 0.12), Math.round(e.salary * 0.88)]),
    ]);
    notify(`Downloaded the ${run.month} payroll register.`);
  };
  const advance = () => {
    if (!current || current.status === "Paid") return;
    const next = FLOW[FLOW.indexOf(current.status) + 1];
    set("payroll", (all) => all.map((r) => (r.id === current.id ? { ...r, status: next } : r)));
    log(next === "Paid" ? `Marked ${current.month} payroll of ${inr(current.gross - current.deductions)} as paid` : `Started processing ${current.month} payroll`, next === "Paid" ? "green" : "blue");
    notify(next === "Paid" ? `${current.month} payroll marked as paid.` : `${current.month} payroll is now processing.`);
  };

  return (
    <PageShell crumb="Payroll" title="Payroll" subtitle="Run monthly payroll, check what everyone is paid and download registers." icon={Wallet}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Last Net Payroll" value={lastPaid ? lakh(lastPaid.gross - lastPaid.deductions) : "—"} sub={lastPaid ? `${lastPaid.month} · paid` : "No payroll paid yet"} icon={IndianRupee} tone="blue" />
        <StatCard label="On Payroll" value={onPayroll.length} sub="Employees this month" icon={Users} tone="green" />
        <StatCard label="Average Salary" value={inr(avg)} sub="Monthly CTC" icon={Wallet} tone="purple" />
        <StatCard label="Next Pay Date" value={current ? fmtDate(current.payDate, false) : "—"} sub={current ? `${current.month} · ${current.status}` : "—"} icon={CalendarClock} tone="orange" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="flex flex-col">
          <CardTitle icon={Play} title={current ? `${current.month} Pay Run` : "Pay Run"} action={current && <Pill text={current.status} tone={current.status === "Paid" ? "green" : current.status === "Processing" ? "blue" : "orange"} />} />
          {current ? (
            <div className="mt-4 flex flex-1 flex-col justify-between gap-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {([["Gross pay", current.gross], ["Deductions", current.deductions], ["Net pay", current.gross - current.deductions]] as const).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-[#F8FAFD] p-3"><p className="text-[11px] text-[#8795AA]">{k}</p><p className="mt-1 text-[18px] font-extrabold text-[#10284A]">{inr(v)}</p></div>
                ))}
              </div>
              <ol className="flex items-center">
                {FLOW.map((step, i) => {
                  const done = FLOW.indexOf(current.status) >= i;
                  return (
                    <li key={step} className="flex flex-1 items-center last:flex-none">
                      <span title={step} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold ${done ? "bg-[#1F63E8] text-white" : "bg-[#E8EEF8] text-[#617492]"}`}>{done ? <CircleCheck size={15} /> : i + 1}</span>
                      <span className={`ml-2 hidden text-[12px] font-bold sm:inline ${done ? "text-[#10284A]" : "text-[#8795AA]"}`}>{step}</span>
                      {i < FLOW.length - 1 && <span className={`mx-2 h-0.5 flex-1 rounded sm:mx-3 ${FLOW.indexOf(current.status) > i ? "bg-[#1F63E8]" : "bg-[#E8EEF8]"}`} />}
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-wrap items-center gap-3">
                {current.status !== "Paid" && (
                  <button type="button" onClick={advance} className="flex h-10 items-center gap-2 rounded-lg bg-[#1F63E8] px-4 text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(31,99,232,.3)] hover:bg-[#1850C0]">
                    <Play size={15} />{current.status === "Draft" ? "Start Processing" : "Mark as Paid"}
                  </button>
                )}
                <button type="button" onClick={() => register(current)} className="flex h-10 items-center gap-2 rounded-lg border border-[#1F63E8] bg-white px-4 text-[13px] font-bold text-[#1F63E8] hover:bg-[#EEF4FF]"><Download size={15} />Payroll Register</button>
                <p className="text-[12px] text-[#617492]">{current.employees} employees · pay date {fmtDate(current.payDate)}</p>
              </div>
            </div>
          ) : <p className="mt-6 text-center text-[12px] text-[#8795AA]">No pay runs yet.</p>}
        </Card>

        <Card className="flex flex-col">
          <CardTitle icon={PieChart} title="Salary Breakdown" />
          <DonutPanel
            segments={BREAKDOWN.map(([, share, color]) => ({ value: share, color }))}
            center={<div><p className="text-[18px] font-extrabold leading-none">{current ? lakh(current.gross) : "—"}</p><p className="mt-1 text-[11px] font-bold">Gross</p></div>}
            legend={BREAKDOWN.map(([label, share, color]) => ({ label, value: `${Math.round(share * 100)}%`, color, hint: current ? inr(current.gross * share) : undefined }))}
          />
        </Card>
      </div>

      <Card>
        <Tabs tabs={[["runs", "Pay Runs"], ["salaries", "Employee Salaries"]] as const} value={tab} onChange={setTab} />
        {tab === "runs" ? (
          <DataTable<PayrollRun>
            rows={data.payroll}
            rowKey={(r) => r.id}
            minWidth={820}
            empty="No pay runs yet."
            columns={[
              { label: "Month", render: (r) => <span className="font-semibold">{r.month}</span> },
              { label: "Pay Date", render: (r) => fmtDate(r.payDate) },
              { label: "Employees", render: (r) => r.employees },
              { label: "Gross", render: (r) => inr(r.gross) },
              { label: "Deductions", render: (r) => inr(r.deductions) },
              { label: "Net Pay", render: (r) => <b>{inr(r.gross - r.deductions)}</b> },
              { label: "Status", render: (r) => <Pill text={r.status} tone={r.status === "Paid" ? "green" : r.status === "Processing" ? "blue" : "orange"} /> },
              { label: "Register", render: (r) => <SmallButton onClick={() => register(r)}><Download size={12} />CSV</SmallButton> },
            ]}
          />
        ) : (
          <>
            <div className="mt-4"><FilterRow filters={[{ value: department, onChange: setDepartment, allLabel: "All Departments", options: data.departments.map((d) => d.name) }]} search={{ value: search, onChange: setSearch, placeholder: "Search employee..." }} /></div>
            <DataTable<Employee>
              rows={salaries}
              rowKey={(e) => e.id}
              noun="employees"
              minWidth={720}
              empty="No employees match these filters."
              columns={[
                { label: "Employee", render: (e) => <PersonCell name={e.name} sub={e.id} /> },
                { label: "Department", render: (e) => e.department },
                { label: "Designation", render: (e) => e.designation },
                { label: "Monthly CTC", render: (e) => <b>{inr(e.salary)}</b> },
                { label: "Annual CTC", render: (e) => inr(e.salary * 12) },
              ]}
            />
          </>
        )}
      </Card>
    </PageShell>
  );
};

export default Payroll;
