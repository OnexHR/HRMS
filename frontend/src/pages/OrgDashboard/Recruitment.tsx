import React from "react";
import {
  ArrowRight, Briefcase, Building2, CalendarClock, CalendarPlus, Check, CircleX, Clock3, Eye, Filter, Handshake, Mail, MapPin,
  Pause, Pencil, Phone, Play, Plus, RotateCcw, Star, Users, X,
} from "lucide-react";
import { Avatar, Card, CardTitle, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import { BarList, Modal, OrgStatCard, PageShell, SearchBox, Tabs, TextAreaField, TextField } from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import { STAGES, TODAY, daysBetween, fmtDate, makeSteps, newId } from "./data";
import type { Candidate, Job, Stage } from "./data";
import { useOrg, useTab } from "./store";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";

const STAGE_COLORS: Record<Stage, string> = { Applied: "#2F6BEA", Screening: "#6B4EE0", Interview: "#8B5CF6", Offer: "#F59E42", Hired: "#22B573", Rejected: "#C5CEDC" };
const FLOW: Stage[] = ["Applied", "Screening", "Interview", "Offer", "Hired"];
const NEXT_LABEL: Partial<Record<Stage, string>> = { Applied: "Move to Screening", Screening: "Move to Interview", Interview: "Make Offer", Offer: "Mark as Hired" };
const stageTone = (s: Stage) => (s === "Hired" ? "green" : s === "Rejected" ? "grey" : s === "Offer" ? "orange" : s === "Interview" ? "purple" : "blue");
const lakhs = (n: number) => `₹${(n / 100000).toFixed(1)}L / yr`;
const interviewText = (v?: string) => (v ? `${fmtDate(v.slice(0, 10), false)} · ${v.slice(11)}` : "");

function Stars({ value, onChange, size = 14 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rating ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const icon = <Star size={size} className={n <= value ? "fill-[#F59E42] text-[#F59E42]" : "text-[#D5DDEA]"} />;
        return onChange ? <button key={n} type="button" aria-label={`Rate ${n}`} onClick={() => onChange(n)} className="rounded p-0.5 hover:bg-[#FFF6E9]">{icon}</button> : <span key={n}>{icon}</span>;
      })}
    </span>
  );
}

const Recruitment: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [tab, setTab] = useTab(["jobs", "candidates"] as const, "jobs");
  const [jobForm, setJobForm] = React.useState<Job | "new" | null>(null);
  const [openCandidate, setOpenCandidate] = React.useState<string | null>(null);
  const [jobStatus, setJobStatus] = React.useState<"" | Job["status"]>("");
  const [stage, setStage] = React.useState<"" | Stage>("");
  const [jobFilter, setJobFilter] = React.useState("");
  const [search, setSearch] = React.useState("");

  const jobOf = (id: string) => data.jobs.find((j) => j.id === id);
  const active = data.candidates.filter((c) => c.stage !== "Hired" && c.stage !== "Rejected");
  const interviews = data.candidates.filter((c) => c.stage === "Interview" && c.interview).sort((a, b) => (a.interview ?? "").localeCompare(b.interview ?? ""));
  const jobs = data.jobs.filter((j) => !jobStatus || j.status === jobStatus);
  const candidates = data.candidates.filter((c) => (!stage || c.stage === stage) && (!jobFilter || c.jobId === jobFilter) && (!search.trim() || `${c.name} ${c.email} ${c.currentCompany}`.toLowerCase().includes(search.trim().toLowerCase())));
  const selected = data.candidates.find((c) => c.id === openCandidate) ?? null;

  const updateJob = (job: Job, status: Job["status"]) => {
    set("jobs", (all) => all.map((j) => (j.id === job.id ? { ...j, status } : j)));
    log(`${status === "Open" ? "Reopened" : status === "Closed" ? "Closed" : "Paused"} the ${job.title} opening`);
    notify(`${job.title} is now ${status === "On Hold" ? "paused" : status.toLowerCase()}.`);
  };
  const showCandidatesFor = (job: Job) => { setJobFilter(job.id); setStage(""); setSearch(""); setTab("candidates"); };

  return (
    <PageShell
      crumb="Recruitment"
      title="Recruitment & Hiring"
      subtitle="Open roles, every candidate's progress, interviews and offers — in one place."
      icon={Briefcase}
      actions={<PrimaryButton gradient onClick={() => setJobForm("new")}><Plus size={16} /> Post a Job</PrimaryButton>}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Open Positions" value={data.jobs.filter((j) => j.status === "Open").reduce((s, j) => s + j.openings, 0)} sub={`${data.jobs.filter((j) => j.status === "Open").length} job openings`} icon={Briefcase} tone="blue" />
        <OrgStatCard label="Active Candidates" value={active.length} sub="In the pipeline" icon={Users} tone="purple" />
        <OrgStatCard label="Interviews" value={interviews.length} sub="Scheduled" icon={CalendarClock} tone="orange" />
        <OrgStatCard label="Offers Out" value={data.candidates.filter((c) => c.stage === "Offer").length} sub={`${data.candidates.filter((c) => c.stage === "Hired").length} hired so far`} icon={Handshake} tone="green" />
      </StatCardPanel>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardTitle icon={Filter} title="Hiring Pipeline" />
          <BarList twoColumn items={STAGES.map((s) => {
            const n = data.candidates.filter((c) => c.stage === s).length;
            return { label: s, value: n, max: Math.max(1, data.candidates.length), color: STAGE_COLORS[s], caption: `${data.candidates.length ? Math.round((n / data.candidates.length) * 100) : 0}% of all candidates`, right: String(n) };
          })} />
        </Card>
        <Card>
          <CardTitle icon={CalendarClock} title="Upcoming Interviews" />
          <ul className="recruitment-interviews-scroll mt-3 max-h-[192px] overflow-y-auto">
            {interviews.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setOpenCandidate(c.id)} className="flex w-full items-center gap-3 rounded-lg border-b border-[#F0F3F8] px-1 py-3 text-left transition last:border-0 hover:bg-[#F8FAFD]">
                  <Avatar name={c.name} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{c.name}</span><span className="block truncate text-[11px] text-[#8795AA]">{jobOf(c.jobId)?.title}</span></span>
                  <span className="shrink-0 rounded-lg bg-[#F3F8FF] px-2.5 py-1 text-right text-[11px] font-bold leading-4 text-[#2459A6]">{fmtDate((c.interview ?? "").slice(0, 10), false)}<br /><span className="font-semibold text-[#617492]">{(c.interview ?? "").slice(11)}</span></span>
                </button>
              </li>
            ))}
            {interviews.length === 0 && <li className="py-6 text-center text-[12px] text-[#8795AA]">No interviews booked — open a candidate in Interview stage to schedule one.</li>}
          </ul>
        </Card>
      </div>

      <Card>
        <Tabs tabs={[["jobs", `Job Openings (${data.jobs.length})`], ["candidates", `Candidates (${data.candidates.length})`]] as const} value={tab} onChange={setTab} />

        {tab === "jobs" ? (
          <>
            <div className="mt-4">
              <Chips value={jobStatus} onChange={(v) => setJobStatus(v as typeof jobStatus)} items={[["", "All", data.jobs.length], ...(["Open", "On Hold", "Closed"] as const).map((s) => [s, s === "On Hold" ? "Paused" : s, data.jobs.filter((j) => j.status === s).length] as [string, string, number])]} />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {jobs.map((j) => <JobCard key={j.id} job={j} onCandidates={() => showCandidatesFor(j)} onEdit={() => setJobForm(j)} onStatus={(s) => updateJob(j, s)} />)}
            </div>
            {jobs.length === 0 && <Empty text={data.jobs.length ? "No openings with this status." : "No job openings yet — use Post a Job."} />}
          </>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Chips value={stage} onChange={(v) => setStage(v as typeof stage)} items={[["", "All", data.candidates.length], ...STAGES.map((s) => [s, s, data.candidates.filter((c) => c.stage === s).length] as [string, string, number])]} />
              <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
                <div className="w-full max-w-[260px]">
                  <StyledSelect
                    ariaLabel="Job opening"
                    value={jobFilter}
                    onChange={setJobFilter}
                    options={[{ value: "", label: "All job openings" }, ...data.jobs.map((j) => ({ value: j.id, label: j.title }))]}
                    triggerClassName="!h-10 !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
                  />
                </div>
                <SearchBox value={search} onChange={setSearch} placeholder="Search candidate..." className="max-w-xs flex-1" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {candidates.map((c) => <CandidateCard key={c.id} c={c} job={jobOf(c.jobId)} onOpen={() => setOpenCandidate(c.id)} />)}
            </div>
            {candidates.length === 0 && <Empty text={data.candidates.length ? "No candidates match these filters." : "No candidates yet."} />}
          </>
        )}
      </Card>

      {jobForm && <JobForm job={jobForm === "new" ? null : jobForm} onClose={() => setJobForm(null)} />}
      {selected && <CandidateProfile c={selected} onClose={() => setOpenCandidate(null)} />}
    </PageShell>
  );
};

function Chips({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: Array<[string, string, number]> }) {
  return (
    <div role="group" aria-label="Filter" className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl bg-gradient-to-r from-[#EDF3FF] to-[#F6F8FD] p-1">
      {items.map(([v, label, n]) => (
        <button key={v || "all"} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2 ${value === v ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-md" : "bg-gradient-to-r from-white via-[#F8FBFF] to-[#E8F0FF] text-[#4B5F7D] hover:-translate-y-0.5 hover:shadow-sm"}`}>
          {label} <span className={`ml-0.5 ${value === v ? "text-blue-100" : "text-[#8795AA]"}`}>{n}</span>
        </button>
      ))}
    </div>
  );
}

function HiringSelectField({
  label,
  value,
  onChange,
  options,
  error,
  placeholder,
  icon: Icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  error?: string;
  placeholder: string;
  icon: React.ElementType;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-semibold text-slate-700">{label}</label>
      <StyledSelect
        value={value}
        options={options.map((option) => ({ value: option, label: option }))}
        onChange={onChange}
        placeholder={placeholder}
        leadingIcon={<Icon size={17} />}
        ariaLabel={label}
        triggerClassName={error ? "!border-[#EF5B67]" : ""}
      />
      {error && <p role="alert" className="mt-1 text-[11px] font-semibold text-[#D2444F]">{error}</p>}
    </div>
  );
}

const Empty = ({ text }: { text: string }) => <p className="mt-4 rounded-xl border border-dashed border-[#DCE6F7] py-10 text-center text-[12px] text-[#8795AA]">{text}</p>;

type HiringButtonTone = "primary" | "outline" | "danger";
function HiringButton({
  children,
  onClick,
  tone = "outline",
  disabled = false,
  size = "small",
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: HiringButtonTone;
  disabled?: boolean;
  size?: "small" | "normal";
}) {
  const toneClass: Record<HiringButtonTone, string> = {
    primary: "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-md shadow-blue-200 hover:brightness-110",
    outline: "border border-[#C7D8FF] bg-gradient-to-r from-[#F8FBFF] to-[#E6EEFF] text-[#2459A6] hover:brightness-105",
    danger: "bg-gradient-to-r from-[#A51D38] to-[#EF5B67] text-white shadow-md shadow-rose-200 hover:brightness-105",
  };
  const sizeClass = size === "normal" ? "h-10 px-4 text-[13px]" : "h-9 px-3 text-[12px]";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg font-bold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${sizeClass} ${toneClass[tone]}`}
    >
      {children}
    </button>
  );
}

function HiringModalButtons({
  onCancel,
  onSubmit,
  submitLabel,
}: {
  onCancel: () => void;
  onSubmit: () => void;
  submitLabel: string;
}) {
  return (
    <>
      <HiringButton onClick={onCancel} size="normal">Cancel</HiringButton>
      <HiringButton onClick={onSubmit} tone="primary" size="normal">{submitLabel}</HiringButton>
    </>
  );
}

function JobCard({ job, onCandidates, onEdit, onStatus }: { job: Job; onCandidates: () => void; onEdit: () => void; onStatus: (s: Job["status"]) => void }) {
  const { data } = useOrg();
  const pool = data.candidates.filter((c) => c.jobId === job.id);
  const dept = data.departments.find((d) => d.name === job.department);
  const age = daysBetween(job.posted, TODAY) - 1;
  return (
    <article className="flex flex-col rounded-xl border border-[#E6ECF6] bg-white p-4 shadow-[0_2px_10px_rgba(30,64,120,.05)] transition hover:border-[#CFE0FB]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-extrabold text-[#10284A]">{job.title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#617492]">
            <span className="inline-flex items-center gap-1"><Building2 size={12} style={{ color: dept?.color }} />{job.department}</span>
            <span className="inline-flex items-center gap-1"><MapPin size={12} />{job.location}</span>
            <span>{job.type}</span>
          </p>
        </div>
        <Pill text={job.status === "On Hold" ? "Paused" : job.status} tone={job.status === "Open" ? "green" : job.status === "On Hold" ? "orange" : "grey"} />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {([["Openings", job.openings], ["Applicants", pool.length], ["Interview", pool.filter((c) => c.stage === "Interview").length], ["Offers", pool.filter((c) => c.stage === "Offer" || c.stage === "Hired").length]] as const).map(([k, v]) => (
          <div key={k} className="rounded-lg bg-[#F8FAFD] py-2"><p className="text-[16px] font-extrabold text-[#10284A]">{v}</p><p className="text-[10px] font-semibold text-[#8795AA]">{k}</p></div>
        ))}
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#EEF2F7]" title="Candidates by stage">
        {STAGES.map((s) => { const n = pool.filter((c) => c.stage === s).length; return n ? <span key={s} style={{ width: `${(n / pool.length) * 100}%`, background: STAGE_COLORS[s] }} /> : null; })}
      </div>
      <p className="mt-2 flex items-center gap-1 text-[11px] text-[#8795AA]"><Clock3 size={12} />Posted {fmtDate(job.posted, false)} · {age === 0 ? "today" : `${age} days ago`}</p>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0F3F8] pt-3">
        <HiringButton tone="primary" onClick={onCandidates}><Eye size={12} />Candidates</HiringButton>
        <HiringButton onClick={onEdit}><Pencil size={12} />Edit</HiringButton>
        {job.status === "Open" && <HiringButton onClick={() => onStatus("On Hold")}><Pause size={12} />Pause</HiringButton>}
        {job.status !== "Open" && <HiringButton tone="primary" onClick={() => onStatus("Open")}><Play size={12} />Reopen</HiringButton>}
        {job.status !== "Closed" && <HiringButton tone="danger" onClick={() => onStatus("Closed")}><X size={12} />Close</HiringButton>}
      </div>
    </article>
  );
}

function CandidateCard({ c, job, onOpen }: { c: Candidate; job?: Job; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex flex-col rounded-xl border border-[#E6ECF6] bg-white p-4 text-left shadow-[0_2px_10px_rgba(30,64,120,.05)] transition hover:border-[#1F63E8] hover:shadow-md">
      <div className="flex w-full items-start gap-3">
        <Avatar name={c.name} size={42} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold text-[#10284A]">{c.name}</p>
          <p className="truncate text-[12px] text-[#617492]">{job?.title ?? "Closed role"}</p>
        </div>
        <Pill text={c.stage} tone={stageTone(c.stage)} />
      </div>
      <p className="mt-3 truncate text-[12px] text-[#4B5F7D]">{c.experience} · {c.currentCompany}</p>
      <div className="mt-2 flex w-full items-center justify-between gap-2">
        <Stars value={c.rating} />
        <span className="text-[11px] text-[#8795AA]">Applied {fmtDate(c.appliedOn, false)} · {c.source}</span>
      </div>
      {c.stage === "Interview" && c.interview && <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#F3F0FF] px-2.5 py-1.5 text-[11px] font-bold text-[#6B4EE0]"><CalendarClock size={13} />Interview {interviewText(c.interview)}</p>}
      {c.stage === "Rejected" && c.rejectReason && <p className="mt-3 truncate rounded-lg bg-[#F5F7FA] px-2.5 py-1.5 text-[11px] text-[#617492]">Rejected: {c.rejectReason}</p>}
      <span className="mt-3 flex items-center gap-1 text-[11px] font-bold text-[#2459A6]">View profile <ArrowRight size={12} /></span>
    </button>
  );
}

function CandidateProfile({ c, onClose }: { c: Candidate; onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const job = data.jobs.find((j) => j.id === c.jobId);
  const [notes, setNotes] = React.useState(c.notes);
  const [rejecting, setRejecting] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [reasonError, setReasonError] = React.useState("");
  const [slot, setSlot] = React.useState({ date: c.interview?.slice(0, 10) ?? "", time: c.interview?.slice(11) ?? "" });
  const [slotError, setSlotError] = React.useState("");
  const position = FLOW.indexOf(c.stage);

  const patch = (p: Partial<Candidate>) => set("candidates", (all) => all.map((x) => (x.id === c.id ? { ...x, ...p } : x)));
  const moveTo = (stage: Stage, note?: string) => {
    patch({ stage, history: [...c.history, { stage, on: TODAY, note }], rejectReason: stage === "Rejected" ? note : undefined });
    log(`Moved ${c.name} to ${stage} for ${job?.title ?? "a closed role"}`, stage === "Rejected" ? "red" : stage === "Hired" ? "green" : "purple");
  };
  const advance = () => {
    const next = FLOW[position + 1];
    if (!next) return;
    if (next === "Hired") {
      const ids = data.employees.map((e) => Number(e.id.replace(/\D/g, "")) || 0);
      const id = `EMP${String(Math.max(0, ...ids) + 1).padStart(3, "0")}`;
      const department = job?.department ?? "Engineering";
      const start = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
      if (!data.employees.some((e) => e.email.toLowerCase() === c.email.toLowerCase())) {
        set("employees", (all) => [...all, { id, name: c.name, email: c.email, phone: c.phone, department, designation: job?.title ?? "New joiner", manager: data.departments.find((d) => d.name === department)?.head ?? data.admin.name, status: "Probation", joinDate: start, location: job?.location === "Remote" ? "Remote" : job?.location ?? "Bengaluru", salary: Math.round(c.expectedCtc / 12), attendance: "Absent", checkIn: "—", checkOut: "—", rating: 0 }]);
        // Pre-boarding may already have a checklist for this person (offer stage) — link it instead of duplicating.
        const existing = data.transitions.find((t) => t.kind === "Joining" && !t.employeeId && t.name.toLowerCase() === c.name.toLowerCase());
        set("transitions", (all) => existing
          ? all.map((t) => (t.id === existing.id ? { ...t, employeeId: id } : t))
          : [...all, { id: `TR-${id}`, employeeId: id, name: c.name, designation: job?.title ?? "New joiner", department, date: start, kind: "Joining", steps: makeSteps("Joining", 1, TODAY) }]);
      }
      moveTo("Hired");
      notify(`${c.name} hired as ${id} — their joining checklist has started in Employees.`);
      return;
    }
    moveTo(next);
    notify(next === "Offer" ? `Offer recorded for ${c.name}.` : `${c.name} moved to ${next}.`);
  };
  const reject = () => {
    if (!reason.trim()) { setReasonError("Add a short reason — it's kept on the candidate's record."); return; }
    moveTo("Rejected", reason.trim());
    notify(`${c.name} rejected.`);
    setRejecting(false);
  };
  const schedule = () => {
    if (!slot.date || slot.date < TODAY) { setSlotError("Pick today or a future date."); return; }
    if (!slot.time) { setSlotError("Pick a time slot."); return; }
    setSlotError("");
    patch({ interview: `${slot.date} ${slot.time}` });
    log(`Scheduled ${c.name}'s interview for ${fmtDate(slot.date)} ${slot.time}`, "purple");
    notify(`Interview booked for ${fmtDate(slot.date, false)} at ${slot.time}.`);
  };
  const saveNotes = () => { patch({ notes: notes.trim() }); notify("Notes saved."); };
  const rate = (rating: number) => { patch({ rating }); notify(`Rated ${c.name} ${rating}/5.`); };

  const footer = c.stage === "Hired"
    ? <p className="mr-auto flex items-center gap-1.5 text-[12px] font-bold text-[#169A5F]"><Check size={14} />Hired — onboarding continues in Employees.</p>
    : c.stage === "Rejected"
      ? <HiringButton tone="primary" onClick={() => { moveTo("Screening", "Reconsidered"); notify(`${c.name} is back in Screening.`); }}><RotateCcw size={12} />Reconsider</HiringButton>
      : rejecting
        ? (
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-start">
            <div className="flex-1"><TextField label="Reason for rejecting" value={reason} onChange={(v) => { setReason(v); setReasonError(""); }} error={reasonError} placeholder="e.g. Salary expectations too far apart" /></div>
            <div className="flex gap-2 sm:mt-6"><HiringButton onClick={() => setRejecting(false)} size="normal">Cancel</HiringButton><HiringButton tone="danger" onClick={reject} size="normal"><CircleX size={14} />Reject</HiringButton></div>
          </div>
        )
        : (
          <>
            <HiringButton tone="danger" onClick={() => setRejecting(true)} size="normal"><CircleX size={14} />Reject</HiringButton>
            <HiringButton tone="primary" onClick={advance} size="normal">{NEXT_LABEL[c.stage]}<ArrowRight size={15} /></HiringButton>
          </>
        );

  return (
    <Modal title="Candidate Profile" icon={Users} onClose={onClose} xl footer={footer}>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={c.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-extrabold text-[#10284A]">{c.name}</p>
          <p className="text-[13px] text-[#617492]">Applied for <b className="text-[#10284A]">{job?.title ?? "a closed role"}</b>{job ? ` · ${job.department} · ${job.location}` : ""}</p>
          <div className="mt-1.5 flex items-center gap-3"><Pill text={c.stage} tone={stageTone(c.stage)} /><Stars value={c.rating} onChange={c.stage === "Rejected" ? undefined : rate} size={15} /></div>
        </div>
      </div>

      <ol className="mt-5 flex items-center" aria-label="Hiring stages">
        {FLOW.map((s, i) => {
          const reached = c.stage !== "Rejected" ? i <= position : c.history.some((h) => h.stage === s);
          return (
            <li key={s} className="flex flex-1 items-center last:flex-none">
              <span title={s} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${reached ? "bg-[#1F63E8] text-white" : "bg-[#E8EEF8] text-[#617492]"}`}>{reached ? <Check size={13} /> : i + 1}</span>
              <span className={`ml-1.5 hidden text-[11px] font-bold md:inline ${reached ? "text-[#10284A]" : "text-[#8795AA]"}`}>{s}</span>
              {i < FLOW.length - 1 && <span className={`mx-2 h-0.5 flex-1 rounded ${reached && (c.stage === "Rejected" ? c.history.some((h) => h.stage === FLOW[i + 1]) : i < position) ? "bg-[#1F63E8]" : "bg-[#E8EEF8]"}`} />}
            </li>
          );
        })}
      </ol>
      {c.stage === "Rejected" && <p className="mt-3 rounded-lg bg-[#FFF5F5] px-3 py-2 text-[12px] text-[#D2444F]"><b>Rejected</b> — {c.rejectReason}</p>}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div>
      <dl className="grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-2">
        {([[Mail, "Email", c.email], [Phone, "Phone", c.phone], [Briefcase, "Experience", `${c.experience} · ${c.currentCompany}`], [Handshake, "Expected CTC", lakhs(c.expectedCtc)], [Users, "Source", c.source], [CalendarClock, "Applied", fmtDate(c.appliedOn)]] as const).map(([Icon, k, v]) => (
          <div key={k} className="flex items-center gap-3 rounded-lg bg-[#F8FAFD] p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#1F63E8] shadow-sm"><Icon size={15} /></span>
            <div className="min-w-0"><dt className="text-[#8795AA]">{k}</dt><dd className="truncate font-bold text-[#10284A]">{v}</dd></div>
          </div>
        ))}
      </dl>

      {(c.stage === "Interview" || c.interview) && c.stage !== "Rejected" && c.stage !== "Hired" && (
        <section className="mt-5 rounded-xl border border-[#E6ECF6] p-4">
          <p className="flex items-center gap-2 text-[13px] font-extrabold"><CalendarPlus size={16} className="text-[#2459A6]" />Interview</p>
          {c.interview && <p className="mt-1 text-[12px] text-[#617492]">Booked for <b className="text-[#10284A]">{interviewText(c.interview)}</b></p>}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <TextField label="Date" type="date" value={slot.date} onChange={(v) => setSlot((s) => ({ ...s, date: v }))} />
            <HiringSelectField label="Time" value={slot.time} onChange={(v) => setSlot((s) => ({ ...s, time: v }))} options={["10:00 AM", "11:00 AM", "12:30 PM", "02:00 PM", "03:00 PM", "04:30 PM"]} placeholder="Choose interview time" icon={Clock3} />
            <HiringButton tone="primary" onClick={schedule} size="normal">{c.interview ? "Reschedule" : "Schedule"}</HiringButton>
          </div>
          {slotError && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-[#D2444F]">{slotError}</p>}
        </section>
      )}

      </div>
      <div>
      <section>
        <TextAreaField label="Notes" value={notes} onChange={setNotes} placeholder="Interview feedback, salary discussion, anything the team should know" />
        <div className="mt-2 flex justify-end"><HiringButton tone="primary" onClick={saveNotes} disabled={notes.trim() === c.notes}>Save notes</HiringButton></div>
      </section>

      <section className="mt-3">
        <p className="text-[12px] font-bold text-[#4B5F7D]">History</p>
        <ol className="mt-2 space-y-2 border-l-2 border-[#E6ECF6] pl-4">
          {[...c.history].reverse().map((h, i) => (
            <li key={`${h.stage}-${h.on}-${i}`} className="relative text-[12px]">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-2 ring-white" style={{ background: STAGE_COLORS[h.stage] }} />
              <b className="text-[#10284A]">{h.stage}</b> <span className="text-[#8795AA]">· {fmtDate(h.on)}</span>{h.note && <span className="block text-[#617492]">{h.note}</span>}
            </li>
          ))}
        </ol>
      </section>
      </div>
      </div>
    </Modal>
  );
}

function JobForm({ job, onClose }: { job: Job | null; onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ title: job?.title ?? "", department: job?.department ?? "", location: job?.location ?? "", type: job?.type ?? "Full-time", openings: String(job?.openings ?? 1) });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const update = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const submit = () => {
    const e: typeof errors = {};
    const openings = Number(form.openings);
    if (!form.title.trim()) e.title = "Enter the job title.";
    if (!form.department) e.department = "Pick a department.";
    if (!form.location) e.location = "Pick a location.";
    if (!Number.isInteger(openings) || openings < 1 || openings > 50) e.openings = "Enter 1–50 openings.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const fields = { title: form.title.trim(), department: form.department, location: form.location, type: (form.type || "Full-time") as Job["type"], openings };
    if (job) {
      set("jobs", (all) => all.map((j) => (j.id === job.id ? { ...j, ...fields } : j)));
      log(`Updated the ${fields.title} opening`);
      notify(`${fields.title} saved.`);
    } else {
      set("jobs", (all) => [{ id: newId("JOB"), ...fields, status: "Open", posted: TODAY }, ...all]);
      log(`Posted a job opening for ${fields.title}`, "green");
      notify(`${fields.title} is now open for applications.`);
    }
    onClose();
  };
  return (
    <Modal title={job ? `Edit ${job.title}` : "Post a Job"} icon={Briefcase} onClose={onClose} footer={<HiringModalButtons onCancel={onClose} onSubmit={submit} submitLabel={job ? "Save Changes" : "Post Job"} />}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Job title" value={form.title} onChange={update("title")} error={errors.title} placeholder="e.g. Senior Backend Engineer" />
        <HiringSelectField label="Department" value={form.department} onChange={update("department")} options={data.departments.map((d) => d.name)} error={errors.department} placeholder="Choose a department" icon={Building2} />
        <HiringSelectField label="Location" value={form.location} onChange={update("location")} options={[...data.locations.map((l) => l.name.replace(" HQ", "")), "Remote"]} error={errors.location} placeholder="Choose a location" icon={MapPin} />
        <HiringSelectField label="Employment type" value={form.type} onChange={update("type")} options={["Full-time", "Contract", "Internship"]} placeholder="Choose employment type" icon={Briefcase} />
        <TextField label="Openings" value={form.openings} onChange={update("openings")} error={errors.openings} />
      </div>
    </Modal>
  );
}

export default Recruitment;
