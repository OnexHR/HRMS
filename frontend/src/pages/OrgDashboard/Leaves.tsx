import React from "react";
import { BarChart3, CalendarDays, CalendarRange, Check, CircleCheck, CircleX, Clock3, ClipboardList, Coins, Pencil, Plus, Scale, Trash2, UserCheck, Wallet, X } from "lucide-react";
import { Card, CardTitle, Legend, LineChart, Pill, PrimaryButton, StatCard } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, Modal, ModalButtons, PageShell, PersonCell, SelectField, SmallButton, Tabs, TextField, ToggleRow, MiniFacts } from "./Layout";
import { TODAY, fmtDate } from "./data";
import type { Holiday, LeavePolicy, LeaveRequest, LeaveRules } from "./data";
import { useOrg, useTab } from "./store";

const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const monthName = (ym: string) => new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", { month: "short" });

const Leaves: React.FC = () => {
  const { data, set, log, notify, nameOf, decide } = useOrg();
  const [tab, setTab] = useTab(["pending", "history", "holidays"] as const, "pending");
  const [type, setType] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [addingHoliday, setAddingHoliday] = React.useState(false);
  const [editingPolicy, setEditingPolicy] = React.useState(false);
  const maxQuota = Math.max(1, ...data.leavePolicy.map((p) => p.quota));

  const by = (s: LeaveRequest["status"]) => data.leaves.filter((l) => l.status === s);
  const pending = by("Pending");
  const history = data.leaves
    .filter((l) => l.status !== "Pending" && (!type || l.type === type) && (!search.trim() || nameOf(l.employeeId).toLowerCase().includes(search.trim().toLowerCase())))
    .sort((a, b) => b.from.localeCompare(a.from));
  const trend = (s: LeaveRequest["status"]) => MONTHS.map((m) => data.leaves.filter((l) => l.status === s && l.from.startsWith(m)).length);
  const usedDays = (t: LeaveRequest["type"]) => data.leaves.filter((l) => l.type === t && l.status === "Approved").reduce((sum, l) => sum + l.days, 0);
  const upcoming = [...data.holidays].sort((a, b) => a.date.localeCompare(b.date));

  const removeHoliday = (h: Holiday) => {
    set("holidays", (all) => all.filter((x) => x !== h));
    log(`Removed ${h.name} from the holiday calendar`, "red");
    notify(`${h.name} removed.`);
  };

  return (
    <PageShell crumb="Leave Management" title="Leave Management" subtitle="Approve leave, keep the policy in view and publish the holiday calendar." icon={ClipboardList}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Requests" value={data.leaves.length} sub="This year" icon={CalendarDays} tone="blue" />
        <StatCard label="Approved" value={by("Approved").length} sub={`${by("Approved").reduce((s, l) => s + l.days, 0)} days in total`} icon={CircleCheck} tone="green" />
        <StatCard label="Pending" value={pending.length} sub="Awaiting your decision" icon={Clock3} tone="orange" />
        <StatCard label="Rejected" value={by("Rejected").length} sub="With a reason sent" icon={CircleX} tone="purple" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr] 2xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitle icon={BarChart3} title="Leave Trends" />
          <div className="mt-3"><Legend items={[["Approved", "#2F6BEA"], ["Pending", "#F59E42"], ["Rejected", "#EF5B67"]]} /></div>
          <div className="mt-2">
            <LineChart labels={MONTHS.map(monthName)} yMax={Math.ceil(Math.max(4, ...trend("Approved"), ...trend("Pending"), ...trend("Rejected")) / 4) * 4} showValues={false}
              series={[{ name: "Approved", color: "#2F6BEA", values: trend("Approved") }, { name: "Pending", color: "#F59E42", values: trend("Pending") }, { name: "Rejected", color: "#EF5B67", values: trend("Rejected") }]} />
          </div>
          <p className="mt-1 text-[11px] text-[#8795AA]">Requests counted by the month the leave starts.</p>
          <MiniFacts columns={4} items={(() => {
            const approved = data.leaves.filter((l) => l.status === "Approved");
            const decided = data.leaves.filter((l) => l.status !== "Pending");
            const byType = data.leavePolicy.map((p) => ({ type: p.type, days: approved.filter((l) => l.type === p.type).reduce((s, l) => s + l.days, 0) })).sort((x, y) => y.days - x.days);
            return [
              { label: "Days taken", value: approved.reduce((s, l) => s + l.days, 0), hint: "Approved this year" },
              { label: "Avg. request", value: data.leaves.length ? `${(data.leaves.reduce((s, l) => s + l.days, 0) / data.leaves.length).toFixed(1)}d` : "—", hint: "Length of a request" },
              { label: "Most used", value: byType[0]?.days ? byType[0].type.replace(" Leave", "") : "—", hint: byType[0]?.days ? `${byType[0].days} days` : "No leave yet" },
              { label: "Approval rate", value: decided.length ? `${Math.round((approved.length / decided.length) * 100)}%` : "—", hint: `${decided.length} decided`, color: "#169A5F" },
            ];
          })()} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={Scale} title="Leave Policy" action={<SmallButton onClick={() => setEditingPolicy(true)}><Pencil size={12} />Edit</SmallButton>} />
          <div className="mt-4 space-y-3.5">
            {data.leavePolicy.map((p) => (
              <div key={p.type}>
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <p className="flex items-center gap-2 font-bold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.type}{!p.paid && <span className="rounded-full bg-[#F1F4F8] px-1.5 py-0.5 text-[9px] font-bold text-[#687990]">UNPAID</span>}<span className="text-[11px] font-medium text-[#8795AA]">· {usedDays(p.type)} taken</span></p>
                  <span className="shrink-0 text-[11px] font-semibold text-[#4B5F7D]">{p.quota ? `${p.quota} days / year` : "As approved"}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full" style={{ width: `${(p.quota / maxQuota) * 100}%`, background: p.color }} /></div>
                <p className="mt-1 truncate text-[11px] text-[#617492]">{[p.carryForward ? `Carry forward ${p.carryForward}` : "No carry forward", `Max ${p.maxConsecutive} at a time`, `${p.accrual} accrual`, p.docAfterDays ? `Proof after ${p.docAfterDays}d` : null, p.encashable ? "Encashable" : null].filter(Boolean).join(" · ")}</p>
              </div>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-[#F8FAFD] px-4 py-3">
            {([
              ["Entitlement", `${data.leavePolicy.reduce((n, p) => n + p.quota, 0)} days / person`],
              ["Leave year starts", data.leaveRules.yearStart],
              ["Approved by", data.leaveRules.approval],
              ["Planned-leave notice", `${data.leaveRules.noticeDays} days`],
              ["Half days", data.leaveRules.halfDay ? "Allowed" : "Not allowed"],
              ["Sandwich rule", data.leaveRules.sandwich ? "On — weekends count" : "Off"],
            ] as const).map(([k, v], i) => (
              <div key={k} className={`min-w-0 ${i >= 4 ? "hidden 2xl:block" : ""}`}><dt className="text-[10.5px] font-semibold text-[#6B7C99]">{k}</dt><dd className="mt-0.5 text-[13px] font-bold leading-snug text-[#10284A]">{v}</dd></div>
            ))}
          </dl>
        </Card>
      </div>

      <Card>
        <Tabs
          tabs={[["pending", `Pending Approvals (${pending.length})`], ["history", "Leave History"], ["holidays", "Holidays"]] as const}
          value={tab}
          onChange={setTab}
          right={tab === "holidays" ? <PrimaryButton outline onClick={() => setAddingHoliday(true)}><Plus size={16} /> Add Holiday</PrimaryButton> : undefined}
        />

        {tab === "pending" && (
          <DataTable<LeaveRequest>
            rows={pending}
            rowKey={(l) => l.id}
            minWidth={880}
            empty="You're all caught up — no leave requests are waiting."
            columns={[
              { label: "Employee", render: (l) => <PersonCell name={nameOf(l.employeeId)} sub={data.employees.find((e) => e.id === l.employeeId)?.department} /> },
              { label: "Leave Type", render: (l) => l.type },
              { label: "Duration", render: (l) => `${fmtDate(l.from, false)} – ${fmtDate(l.to, false)} · ${l.days}d` },
              { label: "Applied On", render: (l) => fmtDate(l.appliedOn) },
              { label: "Reason", render: (l) => <span className="block max-w-[200px] truncate">{l.reason}</span> },
              {
                label: "Action",
                render: (l) => (
                  <div className="flex gap-2">
                    <SmallButton tone="solid" onClick={() => decide("leaves", l.id, "Approved")}><Check size={13} />Approve</SmallButton>
                    <SmallButton onClick={() => decide("leaves", l.id, "Rejected")}><X size={13} />Reject</SmallButton>
                  </div>
                ),
              },
            ]}
          />
        )}

        {tab === "history" && (
          <>
            <div className="mt-4">
              <FilterRow filters={[{ value: type, onChange: setType, allLabel: "All Types", options: data.leavePolicy.map((p) => p.type) }]} search={{ value: search, onChange: setSearch, placeholder: "Search employee..." }} />
            </div>
            <DataTable<LeaveRequest>
              rows={history}
              rowKey={(l) => l.id}
              minWidth={760}
              empty="No decided leave requests match these filters."
              columns={[
                { label: "Employee", render: (l) => <PersonCell name={nameOf(l.employeeId)} /> },
                { label: "Leave Type", render: (l) => l.type },
                { label: "Duration", render: (l) => `${fmtDate(l.from, false)} – ${fmtDate(l.to)}` },
                { label: "Days", render: (l) => l.days },
                { label: "Status", render: (l) => <Pill text={l.status} /> },
              ]}
            />
          </>
        )}

        {tab === "holidays" && (
          <DataTable<Holiday>
            rows={upcoming}
            rowKey={(h) => `${h.date}-${h.name}`}
            minWidth={600}
            empty="No holidays published yet — use Add Holiday."
            columns={[
              { label: "Date", render: (h) => <span className={h.date < TODAY ? "text-[#8795AA]" : "font-semibold"}>{new Date(`${h.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}</span> },
              { label: "Holiday", render: (h) => h.name },
              { label: "Type", render: (h) => <Pill text={h.type} tone={h.type === "Public" ? "blue" : h.type === "Company" ? "purple" : "grey"} /> },
              { label: "Action", render: (h) => <SmallButton tone="red" onClick={() => removeHoliday(h)}><Trash2 size={12} />Remove</SmallButton> },
            ]}
          />
        )}
      </Card>

      {addingHoliday && <HolidayForm onClose={() => setAddingHoliday(false)} />}
      {editingPolicy && <PolicyForm onClose={() => setEditingPolicy(false)} />}
    </PageShell>
  );
};

/* ---------- leave policy editor ---------- */
type NumKey = "quota" | "carryForward" | "maxConsecutive" | "docAfterDays";
const NUM_FIELDS: Array<[NumKey, string, string]> = [
  ["quota", "Days per year", "0 = no fixed quota (as approved)"],
  ["carryForward", "Carry forward (max days)", "Unused days moved to next year"],
  ["maxConsecutive", "Max days at a time", "Longest single request"],
  ["docAfterDays", "Proof needed after (days)", "0 = never ask for a document"],
];

function PolicyForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  type Draft = Omit<LeavePolicy, NumKey> & Record<NumKey, string>;
  const [rows, setRows] = React.useState<Draft[]>(() => data.leavePolicy.map((p) => ({ ...p, quota: String(p.quota), carryForward: String(p.carryForward), maxConsecutive: String(p.maxConsecutive), docAfterDays: String(p.docAfterDays) })));
  const [rules, setRules] = React.useState<LeaveRules & { notice: string }>({ ...data.leaveRules, notice: String(data.leaveRules.noticeDays) });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const update = (i: number, patch: Partial<Draft>) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  const save = () => {
    const e: Record<string, string> = {};
    const whole = (v: string, min: number, max: number) => /^\d+$/.test(v.trim()) && Number(v) >= min && Number(v) <= max;
    rows.forEach((r, i) => {
      if (!whole(r.quota, 0, 365)) e[`${i}.quota`] = "Whole number, 0–365.";
      if (!whole(r.carryForward, 0, 365)) e[`${i}.carryForward`] = "Whole number, 0–365.";
      else if (Number(r.quota) > 0 && Number(r.carryForward) > Number(r.quota) * 3) e[`${i}.carryForward`] = "Can't exceed 3× the yearly quota.";
      if (!whole(r.maxConsecutive, 1, 365)) e[`${i}.maxConsecutive`] = "Whole number, 1–365.";
      else if (Number(r.quota) > 0 && Number(r.maxConsecutive) > Number(r.quota)) e[`${i}.maxConsecutive`] = `Can't be more than the ${r.quota} days a year.`;
      if (!whole(r.docAfterDays, 0, 365)) e[`${i}.docAfterDays`] = "Whole number, 0–365.";
    });
    if (!whole(rules.notice, 0, 90)) e.notice = "Whole number, 0–90.";
    setErrors(e);
    if (Object.keys(e).length) {
      notify("Some values need fixing — they're highlighted in red.");
      return;
    }
    set("leavePolicy", () => rows.map((r) => ({ ...r, quota: Number(r.quota), carryForward: Number(r.carryForward), maxConsecutive: Number(r.maxConsecutive), docAfterDays: Number(r.docAfterDays) })));
    set("leaveRules", () => ({ yearStart: rules.yearStart, approval: rules.approval, noticeDays: Number(rules.notice), sandwich: rules.sandwich, halfDay: rules.halfDay }));
    log("Updated the leave policy", "purple");
    notify("Leave policy saved. It applies to new requests from today.");
    onClose();
  };

  return (
    <Modal title="Edit Leave Policy" icon={Scale} onClose={onClose} xl footer={<ModalButtons onCancel={onClose} onSubmit={save} submitLabel="Save Policy" />}>
      <p className="text-[12px] text-[#617492]">Set how much of each leave type people get, what carries over and what needs approval. Changes apply to new requests.</p>
      <div className="mt-4 space-y-4">
        {rows.map((r, i) => (
          <section key={r.type} className="rounded-xl border border-[#E6ECF6] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-[14px] font-extrabold text-[#10284A]"><span className="h-3 w-3 rounded-full" style={{ background: r.color }} />{r.type}</p>
              <span className="text-[11px] text-[#8795AA]">{usedLabel(data, r.type)}</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {NUM_FIELDS.map(([key, label, hint]) => (
                <TextField key={key} label={label} type="number" value={r[key]} onChange={(v) => update(i, { [key]: v } as Partial<Draft>)} error={errors[`${i}.${key}`]} hint={hint} />
              ))}
              <SelectField label="Accrual" value={r.accrual} onChange={(v) => update(i, { accrual: (v || "Monthly") as LeavePolicy["accrual"] })} options={["Monthly", "Quarterly", "Yearly"]} />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-x-10 divide-y divide-[#F0F3F8] border-t border-[#F0F3F8] sm:grid-cols-3 sm:divide-y-0">
              <ToggleRow icon={Wallet} label="Paid leave" detail="Salary isn't cut for these days" checked={r.paid} onChange={() => update(i, { paid: !r.paid })} plain />
              <ToggleRow icon={Coins} label="Encashable" detail="Unused days paid out at year end" checked={r.encashable} onChange={() => update(i, { encashable: !r.encashable })} plain />
              <ToggleRow icon={UserCheck} label="During probation" detail="New joiners can take it" checked={r.duringProbation} onChange={() => update(i, { duringProbation: !r.duringProbation })} plain />
            </div>
          </section>
        ))}

        <section className="rounded-xl border border-[#E6ECF6] p-4">
          <p className="text-[14px] font-extrabold text-[#10284A]">General rules</p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SelectField label="Leave year starts" value={rules.yearStart} onChange={(v) => setRules((x) => ({ ...x, yearStart: v || "January" }))} options={["January", "April", "July", "October"]} />
            <SelectField label="Who approves" value={rules.approval} onChange={(v) => setRules((x) => ({ ...x, approval: v || "Reporting manager" }))} options={["Reporting manager", "Manager, then HR", "HR only"]} />
            <TextField label="Notice for planned leave (days)" type="number" value={rules.notice} onChange={(v) => setRules((x) => ({ ...x, notice: v }))} error={errors.notice} hint="Sick leave is exempt" />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-x-10 divide-y divide-[#F0F3F8] border-t border-[#F0F3F8] sm:grid-cols-2 sm:divide-y-0">
            <ToggleRow icon={CalendarDays} label="Allow half days" detail="Morning or afternoon leave" checked={rules.halfDay} onChange={() => setRules((x) => ({ ...x, halfDay: !x.halfDay }))} plain />
            <ToggleRow icon={CalendarRange} label="Sandwich rule" detail="Weekends between leave days count as leave" checked={rules.sandwich} onChange={() => setRules((x) => ({ ...x, sandwich: !x.sandwich }))} plain />
          </div>
        </section>
      </div>
    </Modal>
  );
}

function usedLabel(data: { leaves: LeaveRequest[] }, type: string) {
  const days = data.leaves.filter((l) => l.type === type && l.status === "Approved").reduce((sum, l) => sum + l.days, 0);
  return `${days} day${days === 1 ? "" : "s"} taken this year across the team`;
}

function HolidayForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: "", date: "", type: "Public" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const submit = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Enter the holiday's name.";
    if (!form.date) e.date = "Pick the date.";
    else if (data.holidays.some((h) => h.date === form.date)) e.date = "There's already a holiday on this date.";
    setErrors(e);
    if (Object.keys(e).length) return;
    set("holidays", (all) => [...all, { name: form.name.trim(), date: form.date, type: (form.type || "Public") as Holiday["type"] }]);
    log(`Added ${form.name.trim()} (${fmtDate(form.date)}) to the holiday calendar`, "green");
    notify(`${form.name.trim()} added to the holiday calendar.`);
    onClose();
  };
  return (
    <Modal title="Add Holiday" icon={CalendarDays} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Add Holiday" />}>
      <div className="space-y-4">
        <TextField label="Holiday name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} error={errors.name} placeholder="e.g. Diwali" />
        <TextField label="Date" type="date" value={form.date} onChange={(v) => setForm((f) => ({ ...f, date: v }))} error={errors.date} />
        <SelectField label="Type" value={form.type} onChange={(v) => setForm((f) => ({ ...f, type: v }))} options={["Public", "Company", "Optional"]} />
      </div>
    </Modal>
  );
}

export default Leaves;
