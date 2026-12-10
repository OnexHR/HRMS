/**
 * Employees → Onboarding & Exits. Each joiner/leaver is a card; clicking it opens
 * the checklist in a pop-up (who owns each step, when it was done). When every step is done
 * the card shows "Joining completed" / "Exit completed"; a completed exit also
 * marks the employee Inactive.
 */
import React from "react";
import { CalendarDays, Check, CheckCircle2, Circle, ListChecks, LogOut, PartyPopper, UserMinus, UserPlus } from "lucide-react";
import { Avatar, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import { Modal, ModalButtons, OrgStatCard, SelectField, TextField } from "./Layout";
import { TODAY, daysBetween, fmtDate, makeSteps, newId } from "./data";
import type { Step, Transition } from "./data";
import { useOrg } from "./store";

type View = "all" | "Joining" | "Exit" | "completed";
const OWNER_TONE: Record<Step["owner"], string> = {
  HR: "bg-[#EEE9FF] text-[#6B4EE0]", IT: "bg-[#E6EFFF] text-[#2F6BEA]", Finance: "bg-[#E7F7EE] text-[#169A5F]", Manager: "bg-[#FFF1E3] text-[#E57F1F]",
};
const isDone = (t: Transition) => t.steps.every((s) => s.done);
const today = () => new Date().toISOString().slice(0, 10);

function when(t: Transition) {
  const d = daysBetween(TODAY, t.date) - 1;
  const label = t.kind === "Joining" ? (d >= 0 ? "Joins" : "Joined") : d >= 0 ? "Last day" : "Left";
  const rel = d === 0 ? "today" : d > 0 ? `in ${d} day${d === 1 ? "" : "s"}` : `${-d} day${d === -1 ? "" : "s"} ago`;
  return `${label} ${fmtDate(t.date)} · ${rel}`;
}

export default function Transitions() {
  const { data, set, log, notify } = useOrg();
  const [view, setView] = React.useState<View>("all");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const opened = data.transitions.find((t) => t.id === openId) ?? null;
  const [startingExit, setStartingExit] = React.useState(false);
  const [startingJoin, setStartingJoin] = React.useState(false);

  const all = [...data.transitions].sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || a.date.localeCompare(b.date));
  const list = all.filter((t) => (view === "all" ? true : view === "completed" ? isDone(t) : t.kind === view && !isDone(t)));
  const count = (v: View) => all.filter((t) => (v === "all" ? true : v === "completed" ? isDone(t) : t.kind === v && !isDone(t))).length;

  /** Save a checklist; when it becomes fully done, finish the joining/exit. */
  const save = (t: Transition, steps: Step[], message: string) => {
    set("transitions", (xs) => xs.map((x) => (x.id === t.id ? { ...x, steps } : x)));
    const finished = steps.every((s) => s.done) && !isDone(t);
    if (!finished) {
      log(message, "blue");
      return;
    }
    if (t.employeeId) {
      set("employees", (es) => es.map((e) => {
        if (e.id !== t.employeeId) return e;
        if (t.kind === "Exit") return { ...e, status: "Inactive" };
        return e.status === "Probation" ? { ...e, status: "Active" } : e;
      }));
    }
    log(`${t.kind === "Joining" ? "Joining" : "Exit"} completed for ${t.name}`, t.kind === "Joining" ? "green" : "orange");
    notify(t.kind === "Joining" ? `${t.name}'s joining is complete — welcome aboard!` : `${t.name}'s exit is complete. Their profile is now inactive.`);
  };
  const toggleStep = (t: Transition, index: number) => {
    const step = t.steps[index];
    const steps = t.steps.map((s, i) => (i === index ? { ...s, done: !s.done, doneOn: s.done ? undefined : today() } : s));
    save(t, steps, `${step.done ? "Reopened" : "Completed"} “${step.label}” for ${t.name}`);
  };
  const completeAll = (t: Transition) => {
    save(t, t.steps.map((s) => (s.done ? s : { ...s, done: true, doneOn: today() })), `Completed every step for ${t.name}`);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 shadow-[0_4px_16px_rgba(30,64,120,.06)] sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OrgStatCard label="Active Joinings" value={all.filter((t) => t.kind === "Joining" && !isDone(t)).length} icon={UserPlus} tone="green" />
          <OrgStatCard label="Pending Exits" value={all.filter((t) => t.kind === "Exit" && !isDone(t)).length} icon={UserMinus} tone="orange" />
          <OrgStatCard label="Completed" value={all.filter(isDone).length} icon={CheckCircle2} tone="blue" />
          <OrgStatCard label="Total Processes" value={all.length} icon={ListChecks} tone="purple" />
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 shadow-[0_4px_16px_rgba(30,64,120,.06)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1 rounded-xl bg-gradient-to-r from-[#EDF3FF] to-[#F6F8FD] p-1">
          {([["all", "All"], ["Joining", "Joining"], ["Exit", "Exits"], ["completed", "Completed"]] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-lg px-3.5 py-1.5 text-[12px] font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2 ${view === v ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white" : "bg-gradient-to-r from-white via-[#F8FBFF] to-[#E8F0FF] text-[#4B5F7D] hover:-translate-y-0.5 hover:shadow-sm"}`}>
              {label} <span className={`ml-0.5 ${view === v ? "text-white/75" : "text-[#8795AA]"}`}>{count(v)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton gradient outline onClick={() => setStartingExit(true)}><UserMinus size={15} /> Start Exit</PrimaryButton>
          <PrimaryButton gradient onClick={() => setStartingJoin(true)}><UserPlus size={15} /> Start Onboarding</PrimaryButton>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {list.map((t) => {
          const done = t.steps.filter((s) => s.done).length;
          const pct = Math.round((done / t.steps.length) * 100);
          const complete = done === t.steps.length;
          const next = t.steps.find((s) => !s.done);
          const joining = t.kind === "Joining";
          return (
            <button key={t.id} type="button" onClick={() => setOpenId(t.id)} className="flex flex-col rounded-xl border border-[#E6ECF6] bg-white p-4 text-left shadow-[0_2px_10px_rgba(30,64,120,.05)] transition hover:border-[#1F63E8] hover:shadow-md">
              <div className="flex w-full items-start gap-3">
                <Avatar name={t.name} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-extrabold text-[#10284A]">{t.name}</p>
                  <p className="truncate text-[12px] text-[#617492]">{t.designation} · {t.department}</p>
                </div>
                <Pill text={joining ? "Joining" : "Exit"} tone={joining ? "blue" : "orange"} />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[12px] text-[#4B5F7D]"><CalendarDays size={13} className="text-[#2459A6]" />{when(t)}</p>
              {complete ? (
                <p className={`mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-bold ${joining ? "bg-[#E7F7EE] text-[#169A5F]" : "bg-[#FFF1E3] text-[#C2650F]"}`}>
                  {joining ? <PartyPopper size={15} /> : <LogOut size={15} />}{joining ? "Joining completed" : "Exit completed"}
                </p>
              ) : (
                <div className="mt-3 w-full">
                  <div className="flex items-center justify-between text-[11px]"><span className="truncate text-[#617492]">Next: <b className="text-[#10284A]">{next?.label}</b> · {next?.owner}</span><b className="ml-2 shrink-0 text-[#10284A]">{done}/{t.steps.length}</b></div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className={`h-full rounded-full ${joining ? "bg-[#2F6BEA]" : "bg-[#F59E42]"}`} style={{ width: `${pct}%` }} /></div>
                </div>
              )}
              <span className="mt-3 flex items-center gap-1 text-[11px] font-bold text-[#2459A6]"><ListChecks size={13} />{complete ? "View checklist" : "Open checklist"}</span>
            </button>
          );
        })}
      </div>
      {list.length === 0 && (
        <p className="mt-4 rounded-xl border border-dashed border-[#DCE6F7] py-10 text-center text-[12px] text-[#8795AA]">
          {view === "completed" ? "Nothing completed yet — finished checklists show up here." : view === "Exit" ? "Nobody is leaving right now. Use Start Exit when someone resigns." : view === "Joining" ? "No joiners in progress — adding an employee starts their checklist." : "No joiners or leavers right now."}
        </p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#8795AA]"><UserPlus size={12} />Use Start Onboarding for someone who has accepted an offer; adding an employee also starts their checklist.</p>
      </section>

      {startingExit && <StartExit onClose={() => setStartingExit(false)} />}
      {startingJoin && <StartOnboarding onClose={() => setStartingJoin(false)} />}
      {opened && <Checklist t={opened} onToggle={(i) => toggleStep(opened, i)} onCompleteAll={() => completeAll(opened)} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function Checklist({ t, onToggle, onCompleteAll, onClose }: { t: Transition; onToggle: (index: number) => void; onCompleteAll: () => void; onClose: () => void }) {
  const done = t.steps.filter((s) => s.done).length;
  const complete = done === t.steps.length;
  const joining = t.kind === "Joining";
  const owners = (["HR", "IT", "Finance", "Manager"] as const).map((o) => {
    const mine = t.steps.filter((s) => s.owner === o);
    return { o, total: mine.length, done: mine.filter((s) => s.done).length };
  }).filter((x) => x.total);
  return (
    <Modal
      title={joining ? "Joining Checklist" : "Exit Checklist"}
      icon={joining ? UserPlus : UserMinus}
      onClose={onClose}
      wide
      footer={complete
        ? <><p className={`mr-auto flex items-center gap-2 text-[13px] font-bold ${joining ? "text-[#169A5F]" : "text-[#C2650F]"}`}>{joining ? <PartyPopper size={16} /> : <LogOut size={16} />}{joining ? "Joining completed" : "Exit completed"}</p><button type="button" onClick={onClose} className="h-10 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 text-[13px] font-bold text-white transition hover:brightness-110">Done</button></>
        : <><button type="button" onClick={onClose} className="h-10 rounded-lg border border-[#C7D8FF] bg-gradient-to-r from-[#F8FBFF] to-[#E6EEFF] px-4 text-[13px] font-bold text-[#2459A6] transition hover:brightness-105">Close</button><button type="button" onClick={onCompleteAll} className="flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 text-[13px] font-bold text-white transition hover:brightness-110"><Check size={15} />Mark as {joining ? "joined" : "exited"}</button></>}
    >
      <div className="flex items-center gap-3">
        <Avatar name={t.name} size={48} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-extrabold text-[#10284A]">{t.name}</p>
          <p className="truncate text-[12px] text-[#617492]">{t.designation} · {t.department}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#4B5F7D]"><CalendarDays size={13} className="text-[#2459A6]" />{when(t)}</p>
        </div>
        <Pill text={joining ? "Joining" : "Exit"} tone={joining ? "blue" : "orange"} />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-[12px]"><span className="font-semibold text-[#4B5F7D]">{complete ? "Every step is done" : `${t.steps.length - done} step${t.steps.length - done === 1 ? "" : "s"} left`}</span><b>{done}/{t.steps.length} · {Math.round((done / t.steps.length) * 100)}%</b></div>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EEF2F7]"><div className={`h-full rounded-full transition-all duration-200 motion-reduce:transition-none ${complete ? "bg-[#22B573]" : joining ? "bg-[#2F6BEA]" : "bg-[#F59E42]"}`} style={{ width: `${(done / t.steps.length) * 100}%` }} /></div>
        <div className="mt-3 flex flex-wrap gap-2">
          {owners.map(({ o, total, done: d }) => <span key={o} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${OWNER_TONE[o]}`}>{o} · {d}/{total}</span>)}
        </div>
      </div>

      <ul className="mt-4 rounded-xl border border-[#E6ECF6]">
        {t.steps.map((s, i) => (
          <li key={s.label} className="border-b border-[#F0F3F8] last:border-0">
            <button type="button" role="checkbox" aria-checked={s.done} onClick={() => onToggle(i)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#F8FAFD]">
              {s.done ? <CheckCircle2 size={22} className="shrink-0 fill-[#22B573] text-white" /> : <Circle size={20} className="shrink-0 text-[#B9C6DA]" />}
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[13px] font-semibold ${s.done ? "text-[#8795AA] line-through decoration-[#C5CEDC]" : "text-[#10284A]"}`}>{s.label}</span>
                <span className="block text-[11px] text-[#8795AA]">{s.done && s.doneOn ? `Done ${fmtDate(s.doneOn, false)} · click to reopen` : "To do · click to mark done"}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${OWNER_TONE[s.owner]}`}>{s.owner}</span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

function StartOnboarding({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ name: "", designation: "", department: "", date: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const f = (k: keyof typeof form) => (v: string) => setForm((x) => ({ ...x, [k]: v }));
  const submit = () => {
    const e: typeof errors = {};
    const name = form.name.trim();
    if (!name) e.name = "Enter the joiner's full name.";
    else if (data.transitions.some((t) => t.kind === "Joining" && !t.steps.every((s) => s.done) && t.name.toLowerCase() === name.toLowerCase())) e.name = "This person already has an onboarding checklist in progress.";
    if (!form.designation.trim()) e.designation = "Enter their designation.";
    if (!form.department) e.department = "Pick a department.";
    if (!form.date) e.date = "Pick the joining date.";
    setErrors(e);
    if (Object.keys(e).length) return;
    // Link to an existing employee record with the same name, if there is one.
    const employee = data.employees.find((x) => x.name.toLowerCase() === name.toLowerCase());
    set("transitions", (xs) => [...xs, { id: newId("TR"), employeeId: employee?.id, name, designation: form.designation.trim(), department: form.department, date: form.date, kind: "Joining", steps: makeSteps("Joining") }]);
    log(`Started onboarding for ${name} (${form.department}), joining ${fmtDate(form.date)}`, "green");
    notify(`Onboarding checklist started for ${name}.`);
    onClose();
  };
  return (
    <Modal title="Start Onboarding" icon={UserPlus} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Start Onboarding" />}>
      <div className="space-y-4">
        <TextField label="Full name" value={form.name} onChange={f("name")} error={errors.name} placeholder="e.g. Ananya Ghosh" />
        <TextField label="Designation" value={form.designation} onChange={f("designation")} error={errors.designation} placeholder="e.g. Product Designer" />
        <SelectField label="Department" value={form.department} onChange={f("department")} options={data.departments.map((d) => d.name)} error={errors.department} />
        <TextField label="Joining date" type="date" value={form.date} onChange={f("date")} error={errors.date} hint="The six-step joining checklist starts now; tick steps off as HR, IT and Finance finish them." />
      </div>
    </Modal>
  );
}

function StartExit({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const leaving = new Set(data.transitions.filter((t) => t.kind === "Exit").map((t) => t.employeeId));
  const people = data.employees.filter((e) => e.status !== "Inactive" && !leaving.has(e.id));
  const [form, setForm] = React.useState({ employee: "", date: "", reason: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const submit = () => {
    const e: typeof errors = {};
    const person = people.find((p) => `${p.name} (${p.id})` === form.employee);
    if (!person) e.employee = "Pick who is leaving.";
    if (!form.date) e.date = "Pick their last working day.";
    else if (form.date < TODAY) e.date = "The last working day can't be in the past.";
    if (!form.reason) e.reason = "Pick a reason.";
    setErrors(e);
    if (Object.keys(e).length || !person) return;
    set("transitions", (xs) => [...xs, { id: newId("TR"), employeeId: person.id, name: person.name, designation: person.designation, department: person.department, date: form.date, kind: "Exit", steps: makeSteps("Exit") }]);
    log(`Started exit for ${person.name} (${form.reason.toLowerCase()}), last day ${fmtDate(form.date)}`, "orange");
    notify(`Exit checklist started for ${person.name}.`);
    onClose();
  };
  return (
    <Modal title="Start Exit" icon={UserMinus} onClose={onClose} footer={<ModalButtons onCancel={onClose} onSubmit={submit} submitLabel="Start Exit" />}>
      <div className="space-y-4">
        <SelectField label="Employee" value={form.employee} onChange={(v) => setForm((f) => ({ ...f, employee: v }))} options={people.map((p) => `${p.name} (${p.id})`)} error={errors.employee} />
        <TextField label="Last working day" type="date" value={form.date} onChange={(v) => setForm((f) => ({ ...f, date: v }))} error={errors.date} />
        <SelectField label="Reason" value={form.reason} onChange={(v) => setForm((f) => ({ ...f, reason: v }))} options={["Resignation", "Termination", "Retirement", "Contract end"]} error={errors.reason} />
      </div>
    </Modal>
  );
}
