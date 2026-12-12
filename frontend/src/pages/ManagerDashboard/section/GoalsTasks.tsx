import React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  ListTodo,
  Plus,
  Target,
  UserRound,
} from "lucide-react";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import { Card, CardTitle, Pill, SearchField, SelectBox, StatCard } from "../ui";

type Goal = {
  id: number;
  title: string;
  owner: string;
  due: string;
  status: "On Track" | "In Progress" | "At Risk" | "Completed";
};

const INITIAL_GOALS: Goal[] = [
  { id: 1, title: "Complete Q4 performance reviews", owner: "Ayesha Khan", due: "Dec 20, 2026", status: "In Progress" },
  { id: 2, title: "Onboard 3 new team members", owner: "Rahul Verma", due: "Dec 15, 2026", status: "On Track" },
  { id: 3, title: "Reduce average leave approval time", owner: "Priya Sharma", due: "Dec 31, 2026", status: "At Risk" },
  { id: 4, title: "Publish team attendance SOP", owner: "Manager", due: "Nov 30, 2026", status: "Completed" },
];

const GoalsTasks: React.FC = () => {
  const [goals, setGoals] = React.useState<Goal[]>(INITIAL_GOALS);
  const [title, setTitle] = React.useState("");
  const [owner, setOwner] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [error, setError] = React.useState("");

  const completedCount = goals.filter((goal) => goal.status === "Completed").length;
  const filteredGoals = goals.filter((goal) => {
    const matchesStatus = !statusFilter || goal.status === statusFilter;
    const searchText = `${goal.title} ${goal.owner} ${goal.status}`.toLowerCase();
    return matchesStatus && searchText.includes(query.trim().toLowerCase());
  });

  const addGoal = () => {
    if (!title.trim()) {
      setError("Enter a goal title before adding it.");
      return;
    }
    setGoals((current) => [
      ...current,
      {
        id: Date.now(),
        title: title.trim(),
        owner: owner.trim() || "Unassigned",
        due: dueDate
          ? new Date(`${dueDate}T00:00:00`).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "No due date",
        status: "On Track",
      },
    ]);
    setTitle("");
    setOwner("");
    setDueDate("");
    setError("");
  };

  const toggle = (id: number) =>
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id ? { ...goal, status: goal.status === "Completed" ? "In Progress" : "Completed" } : goal,
      ),
    );

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <section className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <Target size={25} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">Goals &amp; Tasks</h2>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Set clear priorities, track progress, and celebrate team delivery.
            </p>
          </div>
        </div>
      </section>

      <div className="manager-stat-card-panel grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Goals" value={goals.length} sub="For this quarter" icon={Target} tone="blue" />
        <StatCard label="In Progress" value={goals.filter((g) => g.status === "In Progress").length} sub="Actively being worked on" icon={Clock3} tone="purple" />
        <StatCard label="On Track" value={goals.filter((g) => g.status === "On Track").length} sub="Meeting expectations" icon={CheckCircle2} tone="green" />
        <StatCard label="Completed" value={completedCount} sub="Finished this quarter" icon={ListTodo} tone="orange" />
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="order-1 flex flex-col overflow-hidden border-[#D6E3F8] p-0 xl:h-[520px]">
          <div className="bg-gradient-to-r from-[#F2F7FF] to-[#E8F0FF] px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[#1D5BFF] shadow-sm">
                <Plus size={21} />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#14226B]">Create a goal</h2>
                <p className="mt-0.5 text-xs text-[#617492]">Add a clear team priority.</p>
              </div>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-5">
            {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#40577A]">Goal title <span className="text-rose-500">*</span></span>
              <input
                value={title}
                onChange={(event) => { setTitle(event.target.value); setError(""); }}
                placeholder="e.g. Improve team delivery speed"
                className="h-11 w-full rounded-xl border border-[#DCE6F7] bg-white px-3.5 text-sm text-[#10284A] outline-none transition placeholder:text-[#9AA8BC] focus:border-[#1F63E8] focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#40577A]">Goal owner</span>
              <div className="relative">
                <UserRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C8CA6]" />
                <input
                  value={owner}
                  onChange={(event) => setOwner(event.target.value)}
                  placeholder="Assign an owner"
                  className="h-11 w-full rounded-xl border border-[#DCE6F7] bg-white pl-10 pr-3.5 text-sm text-[#10284A] outline-none transition placeholder:text-[#9AA8BC] focus:border-[#1F63E8] focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </label>
            <div>
              <span className="mb-1.5 block text-xs font-bold text-[#40577A]">Due date <span className="font-normal text-[#8795AA]">(optional)</span></span>
              <LeaveDatePicker value={dueDate} onChange={setDueDate} label="Goal due date" placeholder="Choose a due date" />
            </div>
            <button
              type="button"
              onClick={addGoal}
              className="mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-sm font-bold text-white shadow-[0_6px_16px_rgba(31,99,232,.24)] transition hover:brightness-110"
            >
              <Plus size={17} /> Add Goal
            </button>
            <p className="text-center text-[11px] leading-5 text-[#8795AA]">
              Keep goals specific, measurable, and clear for every owner.
            </p>
          </div>
        </Card>

        <Card className="order-2 flex min-h-0 flex-col overflow-hidden p-0 xl:h-[520px]">
          <div className="flex flex-col gap-4 border-b border-[#E6ECF6] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle icon={ListTodo} title="Goal tracker" />
              <p className="mt-1 text-xs text-[#617492]">Review ownership, due dates, and current status.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#3478FF] to-[#173DA8] px-3 py-1.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(29,91,255,0.22)]">
              <Target size={14} className="text-white" /> {filteredGoals.length} goals
            </span>
          </div>
          <div className="flex flex-col gap-3 border-b border-[#E6ECF6] px-5 py-4 sm:flex-row">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search goals or owners..."
              ariaLabel="Search goals"
              className="w-full sm:flex-1"
            />
            <SelectBox
              value={statusFilter}
              onChange={setStatusFilter}
              allLabel="All statuses"
              options={["On Track", "In Progress", "At Risk", "Completed"]}
            />
          </div>
          <div className="max-h-[320px] min-h-0 flex-1 overflow-y-auto">
            <div className="divide-y divide-[#EEF2F8]">
            {filteredGoals.length ? filteredGoals.map((goal) => (
              <article key={goal.id} className="flex min-h-[80px] flex-col gap-4 px-5 py-4 transition hover:bg-[#F9FBFF] sm:flex-row sm:items-center xl:h-20 xl:shrink-0">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                  goal.status === "Completed"
                    ? "bg-emerald-50 text-emerald-600"
                    : goal.status === "At Risk"
                      ? "bg-orange-50 text-orange-600"
                      : "bg-blue-50 text-blue-600"
                }`}>
                  {goal.status === "Completed" ? <CheckCircle2 size={20} /> : <Target size={20} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-[#14226B]" title={goal.title}>{goal.title}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#617492]">
                    <span className="inline-flex items-center gap-1.5"><UserRound size={13} /> {goal.owner}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 size={13} /> Due {goal.due}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <Pill text={goal.status} />
                  <button
                    type="button"
                    onClick={() => toggle(goal.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFE0FB] bg-[#F3F8FF] px-3 text-xs font-bold text-[#1F63E8] transition hover:bg-[#E6F0FF]"
                  >
                    {goal.status === "Completed" ? "Reopen" : "Complete"} <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            )) : (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EEF3FD] text-[#2459A6]">
                  <Target size={20} />
                </div>
                <p className="mt-3 text-sm font-bold text-[#14226B]">No goals match your filters</p>
                <p className="mt-1 text-xs text-[#617492]">Try another search or choose a different status.</p>
              </div>
            )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default GoalsTasks;
