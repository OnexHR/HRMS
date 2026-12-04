import React from "react";
import { BellRing, CalendarClock, CircleCheck, Hourglass, PieChart, Star, Trophy, UserRoundX } from "lucide-react";
import { Card, CardTitle, Pill, StatCard } from "../ManagerDashboard/ui";
import { DataTable, FilterRow, PageShell, PersonCell, SmallButton, DonutPanel, MiniFacts } from "./Layout";
import { TODAY, daysBetween } from "./data";
import type { Review } from "./data";
import { useOrg } from "./store";

const STEPS = [["Self reviews close", "Dec 15, 2026"], ["Manager ratings due", "Dec 22, 2026"], ["Calibration & sign-off", "Dec 29, 2026"]] as const;
const statusTone = (s: Review["status"]) => (s === "Completed" ? "green" : s === "In Review" ? "blue" : "purple");

const Performance: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [department, setDepartment] = React.useState("");
  const [status, setStatus] = React.useState("");
  const employee = (id: string) => data.employees.find((e) => e.id === id);

  const reviews = data.reviews;
  const completed = reviews.filter((r) => r.status === "Completed");
  const rated = completed.filter((r) => r.rating !== null);
  const avg = rated.length ? rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length : null;
  const band = (min: number, max: number) => rated.filter((r) => (r.rating ?? 0) >= min && (r.rating ?? 0) < max).length;
  const bands = [["Excellent", band(4.5, 6), "#22B573", "4.5 – 5"], ["Good", band(3.5, 4.5), "#2F6BEA", "3.5 – 4.4"], ["Needs improvement", band(0, 3.5), "#F59E42", "below 3.5"]] as const;
  const rows = reviews.filter((r) => (!department || employee(r.employeeId)?.department === department) && (!status || r.status === status));
  const notStarted = reviews.filter((r) => r.status === "Not Started");

  const finalize = (r: Review) => {
    const e = employee(r.employeeId);
    const rating = r.rating ?? e?.rating ?? 4;
    set("reviews", (all) => all.map((x) => (x.employeeId === r.employeeId ? { ...x, status: "Completed", rating } : x)));
    log(`Signed off ${e?.name ?? "an employee"}'s ${r.cycle} review at ${rating.toFixed(1)}`, "green");
    notify(`${e?.name}'s review signed off.`);
  };
  const remind = (list: Review[]) => {
    if (!list.length) return;
    log(`Sent review reminders to ${list.length} ${list.length === 1 ? "person" : "people"}`);
    notify(`Reminder sent to ${list.length} ${list.length === 1 ? "person" : "people"} who haven't started.`);
  };

  return (
    <PageShell crumb="Performance" title="Performance Management" subtitle="Run review cycles and see how every team is doing." icon={Trophy}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Average Rating" value={avg === null ? "—" : `${avg.toFixed(1)} / 5`} sub={`${rated.length} completed reviews`} icon={Star} tone="orange" />
        <StatCard label="Completed" value={completed.length} sub={`of ${reviews.length} reviews`} icon={CircleCheck} tone="green" />
        <StatCard label="In Review" value={reviews.filter((r) => r.status === "In Review").length} sub="Waiting for sign-off" icon={Hourglass} tone="blue" />
        <StatCard label="Not Started" value={notStarted.length} sub="Need a nudge" icon={UserRoundX} tone="purple" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle icon={CalendarClock} title="H2 2026 Review Cycle" action={<SmallButton onClick={() => remind(notStarted)} disabled={!notStarted.length}><BellRing size={12} />Remind {notStarted.length}</SmallButton>} />
          <div className="mt-4">
            <div className="flex justify-between text-[12px]"><span className="text-[#617492]">Cycle progress</span><b>{reviews.length ? Math.round((completed.length / reviews.length) * 100) : 0}%</b></div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full bg-[#1F63E8]" style={{ width: `${reviews.length ? (completed.length / reviews.length) * 100 : 0}%` }} /></div>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {STEPS.map(([label, date], i) => (
              <li key={label} className="rounded-lg bg-[#F8FAFD] p-3">
                <p className="text-[11px] font-bold text-[#2459A6]">Step {i + 1}</p>
                <p className="mt-1 text-[13px] font-bold">{label}</p>
                <p className="mt-0.5 text-[11px] text-[#8795AA]">{date}</p>
              </li>
            ))}
          </ul>
          <MiniFacts columns={4} items={[
            { label: "Reviews signed off", value: `${completed.length}/${reviews.length}`, hint: "Completed this cycle", color: "#169A5F" },
            { label: "Waiting on you", value: reviews.filter((r) => r.status === "In Review").length, hint: "Ready to sign off", color: "#2F6BEA" },
            { label: "Goals achieved", value: `${reviews.length ? Math.round((reviews.reduce((s, r) => s + r.goalsDone, 0) / reviews.reduce((s, r) => s + r.goals, 0)) * 100) : 0}%`, hint: "Across all employees" },
            { label: "Days to deadline", value: daysBetween(TODAY, "2026-12-29") - 1, hint: "Calibration · Dec 29" },
          ]} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={PieChart} title="Rating Distribution" />
          <DonutPanel
            segments={bands.map(([, value, color]) => ({ value, color }))}
            center={<div><p className="text-[24px] font-extrabold leading-none">{avg === null ? "—" : avg.toFixed(1)}</p><p className="mt-1 text-[11px] font-bold">Avg rating</p></div>}
            legend={bands.map(([label, value, color, range]) => ({ label, value, color, hint: range }))}
          />
        </Card>
      </div>

      <Card>
        <CardTitle icon={Trophy} title="Employee Reviews" />
        <div className="mt-4">
          <FilterRow filters={[
            { value: department, onChange: setDepartment, allLabel: "All Departments", options: data.departments.map((d) => d.name) },
            { value: status, onChange: setStatus, allLabel: "All Status", options: ["Completed", "In Review", "Not Started"] },
          ]} />
        </div>
        <DataTable<Review>
          rows={rows}
          rowKey={(r) => r.employeeId}
          noun="reviews"
          minWidth={820}
          empty="No reviews match these filters."
          columns={[
            { label: "Employee", render: (r) => <PersonCell name={employee(r.employeeId)?.name ?? "Former employee"} sub={employee(r.employeeId)?.designation} /> },
            { label: "Department", render: (r) => employee(r.employeeId)?.department ?? "—" },
            {
              label: "Goals",
              render: (r) => (
                <div className="w-32">
                  <div className="flex justify-between text-[11px] text-[#617492]"><span>{r.goalsDone}/{r.goals} done</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full bg-[#22B573]" style={{ width: `${(r.goalsDone / r.goals) * 100}%` }} /></div>
                </div>
              ),
            },
            { label: "Rating", render: (r) => (r.rating === null ? <span className="text-[#8795AA]">—</span> : <span className="inline-flex items-center gap-1 font-bold"><Star size={13} className="fill-[#F59E42] text-[#F59E42]" />{r.rating.toFixed(1)}</span>) },
            { label: "Status", render: (r) => <Pill text={r.status} tone={statusTone(r.status)} /> },
            {
              label: "Action",
              render: (r) => (r.status === "In Review" ? <SmallButton tone="solid" onClick={() => finalize(r)}>Sign off</SmallButton> : r.status === "Not Started" ? <SmallButton onClick={() => remind([r])}>Remind</SmallButton> : <span className="text-[12px] text-[#8795AA]">Done</span>),
            },
          ]}
        />
      </Card>
    </PageShell>
  );
};

export default Performance;
