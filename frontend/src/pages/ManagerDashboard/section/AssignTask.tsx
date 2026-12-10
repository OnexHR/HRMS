import React from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Hourglass,
  MessageSquareText,
  Paperclip,
  Plus,
  Search,
  Send,
  UserPlus,
  Users2,
} from "lucide-react";
import employeeApi from "../../../lib/employeeApi";
import {
  getAllDemoEmployeeQueries,
  saveDemoEmployeeQueryReview,
} from "../../../lib/employeeQueryDemo";
import {
  Avatar,
  Card,
  CardTitle,
  PageShell,
  Pill,
  PrimaryButton,
  SelectBox,
  StatCard,
  Th,
  field,
  toneFor,
} from "../ui";

type TeamMember = { _id?: string; name: string; email?: string; department?: string };
type Priority = "High" | "Medium" | "Low";
type TaskStatus = "Not Started" | "In Progress" | "On Hold" | "Pending" | "Completed";

type AssignedTask = {
  _id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
};

type QueryItem = {
  _id: string;
  message: string;
  status: string;
  review?: string;
  reviewedAt?: string | null;
  createdAt?: string;
  employee?: unknown;
  task?: { title?: string; taskId?: string } | null;
};

const DEMO_TEAM: TeamMember[] = [
  { name: "Ayesha Khan", email: "ayesha.khan@onexhr.com", department: "Engineering" },
  { name: "Rahul Verma", email: "rahul.verma@onexhr.com", department: "Product" },
  { name: "Priya Sharma", email: "priya.sharma@onexhr.com", department: "Design" },
  { name: "Daniel Lee", email: "daniel.lee@onexhr.com", department: "Engineering" },
];

const DEMO_TASKS: AssignedTask[] = [
  {
    _id: "demo-assign-001",
    title: "Prepare sprint backlog",
    description: "Finalise the backlog for the upcoming sprint with the team.",
    assignee: "Ayesha Khan",
    dueDate: "2026-12-15",
    priority: "High",
    status: "In Progress",
  },
  {
    _id: "demo-assign-002",
    title: "Review design handoffs",
    description: "Review the latest design handoffs and share feedback.",
    assignee: "Priya Sharma",
    dueDate: "2026-12-18",
    priority: "Medium",
    status: "Not Started",
  },
];

const TASKS_STORAGE_KEY = "hrms_manager_assigned_tasks_demo_v1";
const PRIORITIES: Priority[] = ["High", "Medium", "Low"];

function loadDemoAssignedTasks(): AssignedTask[] {
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!saved) return DEMO_TASKS;
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every((t) => typeof t === "object" && t !== null && typeof (t as AssignedTask).title === "string")) {
      return parsed as AssignedTask[];
    }
  } catch {
    /* fall back to demo tasks */
  }
  return DEMO_TASKS;
}

function persistDemoAssignedTasks(tasks: AssignedTask[]) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    /* ignore storage failures */
  }
}

function queryEmployeeName(query: QueryItem): string {
  const employee = query.employee;
  if (typeof employee === "object" && employee !== null) {
    const first = field(employee, "firstName");
    const last = field(employee, "lastName");
    const full = `${first} ${last}`.trim();
    if (full) return full;
    const name = field(employee, "name");
    if (name) return name;
  }
  return "Team member";
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function apiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: unknown }).response;
    if (typeof response === "object" && response !== null && "data" in response) {
      const data = (response as { data?: unknown }).data;
      if (typeof data === "object" && data !== null && "message" in data && typeof (data as { message?: unknown }).message === "string") {
        return (data as { message: string }).message;
      }
    }
  }
  return fallback;
}

const AssignTask: React.FC = () => {
  const [team, setTeam] = React.useState<TeamMember[]>(DEMO_TEAM);
  const [tasks, setTasks] = React.useState<AssignedTask[]>([]);
  const [queries, setQueries] = React.useState<QueryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [demoMode, setDemoMode] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [assignee, setAssignee] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<Priority>("Medium");

  const [querySearch, setQuerySearch] = React.useState("");
  const [activeQueryId, setActiveQueryId] = React.useState<string | null>(null);
  const [review, setReview] = React.useState("");
  const [solving, setSolving] = React.useState(false);
  const [now] = React.useState(() => Date.now());

  React.useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [teamRes, tasksRes, queriesRes] = await Promise.allSettled([
        employeeApi.get<{ rows: TeamMember[] }>("/team/attendance/rows"),
        employeeApi.get<{ tasks: AssignedTask[] }>("/tasks"),
        employeeApi.get<{ queries: QueryItem[] }>("/queries"),
      ]);

      if (!mounted) return;

      if (teamRes.status === "fulfilled" && Array.isArray(teamRes.value.data?.rows) && teamRes.value.data.rows.length > 0) {
        setTeam(teamRes.value.data.rows);
      }

      let usedDemo = false;
      if (tasksRes.status === "fulfilled" && Array.isArray(tasksRes.value.data?.tasks)) {
        setTasks(tasksRes.value.data.tasks);
      } else {
        setTasks(loadDemoAssignedTasks());
        usedDemo = true;
      }

      if (queriesRes.status === "fulfilled" && Array.isArray(queriesRes.value.data?.queries)) {
        setQueries(queriesRes.value.data.queries);
      } else {
        try {
          setQueries(getAllDemoEmployeeQueries() as QueryItem[]);
        } catch {
          setQueries([]);
        }
        usedDemo = true;
      }

      setDemoMode(usedDemo);
      setLoading(false);
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredQueries = React.useMemo(() => {
    const text = querySearch.trim().toLowerCase();
    if (!text) return queries;
    return queries.filter((query) => `${query.message} ${queryEmployeeName(query)} ${query.review ?? ""}`.toLowerCase().includes(text));
  }, [queries, querySearch]);

  const activeQuery = filteredQueries.find((query) => query._id === activeQueryId) ?? filteredQueries[0] ?? null;

  const counts = React.useMemo(
    () => ({
      total: tasks.length,
      inProgress: tasks.filter((task) => task.status === "In Progress").length,
      completed: tasks.filter((task) => task.status === "Completed").length,
      overdue: tasks.filter((task) => task.status !== "Completed" && task.dueDate && new Date(task.dueDate).getTime() < now).length,
      openQueries: queries.filter((query) => !query.review?.trim()).length,
    }),
    [tasks, queries, now],
  );

  const assignTask = async () => {
    setError(null);
    setNotice(null);

    if (!title.trim()) {
      setError("Enter a task title.");
      return;
    }
    if (!assignee) {
      setError("Select a team member to assign the task to.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      assignedTo: assignee,
      dueDate: dueDate || null,
      priority,
      status: "Not Started" as TaskStatus,
    };

    setSaving(true);
    try {
      const res = await employeeApi.post<AssignedTask>("/tasks", payload);
      const created = res.data;
      setTasks((current) => [
        {
          _id: created?._id ?? `task-${Date.now()}`,
          title: created?.title ?? payload.title,
          description: created?.description ?? payload.description,
          assignee: created?.assignee ?? assignee,
          dueDate: created?.dueDate ?? payload.dueDate ?? "",
          priority: created?.priority ?? priority,
          status: created?.status ?? "Not Started",
        },
        ...current,
      ]);
      setNotice(`Task assigned to ${assignee}.`);
    } catch (assignError) {
      const newTask: AssignedTask = {
        _id: `local-task-${Date.now()}`,
        title: payload.title,
        description: payload.description,
        assignee,
        dueDate: payload.dueDate ?? "",
        priority,
        status: "Not Started",
      };
      const next = [newTask, ...tasks];
      setTasks(next);
      persistDemoAssignedTasks(next);
      setDemoMode(true);
      setNotice(`Task assigned to ${assignee} (saved on this device — ${apiErrorMessage(assignError, "task service unavailable")}).`);
    } finally {
      setSaving(false);
      setTitle("");
      setDescription("");
      setAssignee("");
      setDueDate("");
      setPriority("Medium");
    }
  };

  const solveQuery = async () => {
    if (!activeQuery) return;
    setError(null);
    setNotice(null);
    if (!review.trim()) {
      setError("Write a response before resolving the query.");
      return;
    }

    setSolving(true);
    try {
      await employeeApi.patch(`/queries/${activeQuery._id}/review`, { review: review.trim(), status: "resolved" });
      setQueries((current) =>
        current.map((query) =>
          query._id === activeQuery._id
            ? { ...query, status: "resolved", review: review.trim(), reviewedAt: new Date().toISOString() }
            : query,
        ),
      );
      setNotice("Query resolved and the employee has been notified.");
    } catch {
      try {
        const updated = saveDemoEmployeeQueryReview(activeQuery._id, review);
        if (updated) {
          setQueries((current) =>
            current.map((query) => (query._id === updated._id ? (updated as QueryItem) : query)),
          );
          setNotice("Query resolved (saved on this device).");
        } else {
          setQueries((current) =>
            current.map((query) =>
              query._id === activeQuery._id
                ? { ...query, status: "resolved", review: review.trim(), reviewedAt: new Date().toISOString() }
                : query,
            ),
          );
          setNotice("Query marked as resolved on this device.");
        }
        setDemoMode(true);
      } catch (fallbackError) {
        setError(apiErrorMessage(fallbackError, "Could not resolve the query."));
      }
    } finally {
      setSolving(false);
      setReview("");
    }
  };

  return (
    <PageShell crumb="Assign Task" title="Assign Task" subtitle="Assign work to your team and resolve employee queries." icon={UserPlus}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned" value={counts.total} sub="Total tasks" icon={ClipboardList} tone="blue" />
        <StatCard label="In Progress" value={counts.inProgress} sub="Being worked on" icon={Clock3} tone="purple" />
        <StatCard label="Completed" value={counts.completed} sub="Finished tasks" icon={CheckCircle2} tone="green" />
        <StatCard label="Overdue" value={counts.overdue} sub="Past due date" icon={AlertTriangle} tone="red" />
      </div>

      {demoMode && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-[12px] font-medium text-amber-700">
          Sample data is shown. Changes are saved on this device while the task service is unavailable.
        </p>
      )}
      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-[12px] text-rose-600">{error}</p>}
      {notice && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-[12px] text-emerald-700">{notice}</p>}

      {/* Assign form */}
      <Card>
        <CardTitle icon={Plus} title="Assign a new task" />
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            className="h-10 rounded-lg border border-[#DCE6F7] px-3 text-[13px] text-[#10284A] outline-none focus:border-[#1F63E8]"
          />
          <SelectBox
            value={assignee}
            onChange={setAssignee}
            allLabel="Select team member"
            options={team.map((member) => member.name)}
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Task details (optional)"
            rows={2}
            className="resize-none rounded-lg border border-[#DCE6F7] px-3 py-2 text-[13px] text-[#10284A] outline-none focus:border-[#1F63E8] lg:col-span-2"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className="h-10 rounded-lg border border-[#DCE6F7] px-3 text-[13px] text-[#10284A] outline-none focus:border-[#1F63E8]"
          />
          <SelectBox
            value={priority}
            onChange={(value) => setPriority(value as Priority)}
            allLabel="Priority"
            options={PRIORITIES}
          />
        </div>
        <div className="mt-4 flex justify-end">
          <PrimaryButton onClick={() => void assignTask()} disabled={saving}>
            <Send size={15} /> {saving ? "Assigning..." : "Assign Task"}
          </PrimaryButton>
        </div>
      </Card>

      {/* Assigned tasks */}
      <Card>
        <CardTitle icon={ClipboardList} title="Assigned tasks" />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead>
              <tr className="bg-[#F3F6FC] text-[12px] font-bold text-[#10284A]">
                <Th first>Task</Th>
                <Th>Assignee</Th>
                <Th>Due date</Th>
                <Th>Priority</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="h-16 text-center text-[12px] text-[#8795AA]">Loading tasks…</td></tr>
              ) : tasks.length === 0 ? (
                <tr><td colSpan={5} className="h-16 text-center text-[12px] text-[#8795AA]">No tasks assigned yet.</td></tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task._id} className="border-b border-[#F0F3F8] last:border-0">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={task.assignee} size={30} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#10284A]">{task.title}</p>
                          {task.description && <p className="truncate text-[11px] text-[#8795AA]">{task.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td>{task.assignee}</td>
                    <td>{formatDate(task.dueDate)}</td>
                    <td><Pill text={task.priority} tone={task.priority === "High" ? "red" : task.priority === "Medium" ? "orange" : "green"} /></td>
                    <td><Pill text={task.status} tone={toneFor(task.status)} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Query solving */}
      <Card>
        <div className="flex items-center justify-between gap-3">
          <CardTitle icon={MessageSquareText} title="Query solving" />
          <span className="rounded-full bg-[#EEF3FD] px-2.5 py-1 text-[11px] font-bold text-[#2459A6]">{counts.openQueries} open</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Query list */}
          <div className="min-w-0">
            <div className="flex items-center gap-3 rounded-full border border-[#DCE6F7] bg-white px-4 py-2.5 shadow-sm">
              <Search size={16} className="shrink-0 text-gray-400" />
              <input
                type="text"
                value={querySearch}
                onChange={(event) => setQuerySearch(event.target.value)}
                placeholder="Search queries..."
                className="w-full bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400"
              />
            </div>

            <div className="mt-3 max-h-[22rem] min-h-[14rem] overflow-y-auto rounded-2xl border border-[#DCE6F7] bg-white">
              {loading ? (
                <p className="px-4 py-6 text-sm text-gray-400">Loading queries…</p>
              ) : filteredQueries.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-400">
                  {queries.length === 0 ? "No employee queries to solve." : "No queries match your search."}
                </p>
              ) : (
                <ul>
                  {filteredQueries.map((query) => {
                    const isActive = query._id === activeQuery?._id;
                    const resolved = Boolean(query.review?.trim());
                    return (
                      <li key={query._id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveQueryId(query._id);
                            setReview("");
                          }}
                          className={`w-full border-b border-[#F0F3F8] px-4 py-3 text-left transition last:border-0 ${isActive ? "bg-[#F1F7FF]" : "hover:bg-gray-50"}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-[13px] font-bold text-[#10284A]">{query.message}</p>
                            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${resolved ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                              {resolved ? "Resolved" : "Open"}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#8795AA]">
                            {queryEmployeeName(query)} · {formatDate(query.createdAt)}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Detail + resolve */}
          {!activeQuery ? (
            <div className="flex min-h-[14rem] items-center justify-center rounded-2xl border border-dashed border-[#DCE6F7] text-sm text-gray-400 lg:h-[22rem]">
              Select a query to respond.
            </div>
          ) : (
            <div className="flex min-w-0 flex-col gap-3 lg:h-[22rem]">
              <div className="min-h-[8rem] overflow-y-auto rounded-2xl border border-[#DCE6F7] bg-[#F8FAFF] p-4 lg:min-h-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-gray-400">Employee query</p>
                  <span className={`shrink-0 rounded-full px-3 py-0.5 text-[11px] font-bold ${activeQuery.review?.trim() ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                    {activeQuery.review?.trim() ? "Resolved" : "Open"}
                  </span>
                </div>
                <p className="mt-2 text-[15px] font-bold text-[#10284A]">{activeQuery.message}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-gray-500">
                  <span className="flex items-center gap-1.5"><Users2 size={13} /> {queryEmployeeName(activeQuery)}</span>
                  <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(activeQuery.createdAt)}</span>
                  {activeQuery.task?.title && (
                    <span className="flex items-center gap-1.5"><Paperclip size={13} /> {activeQuery.task.title}</span>
                  )}
                </div>
              </div>

              <div className="flex min-h-[8rem] flex-1 flex-col rounded-2xl border border-[#DCE6F7] bg-white p-4 lg:min-h-0">
                {activeQuery.review?.trim() ? (
                  <div className="flex items-start gap-3">
                    <CheckCheck size={18} className="mt-0.5 text-[#1D4ED8]" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-[#10284A]">Your response</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{activeQuery.review}</p>
                      {activeQuery.reviewedAt && (
                        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500"><Hourglass size={12} /> Resolved on {formatDate(activeQuery.reviewedAt)}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <textarea
                      value={review}
                      onChange={(event) => setReview(event.target.value)}
                      placeholder="Write a response to resolve this query..."
                      rows={3}
                      className="w-full flex-1 resize-none rounded-xl border border-[#DCE6F7] px-3 py-2 text-sm text-[#10284A] outline-none focus:border-[#1F63E8]"
                    />
                    <div className="mt-2 flex justify-end">
                      <PrimaryButton onClick={() => void solveQuery()} disabled={solving}>
                        <CheckCheck size={15} /> {solving ? "Resolving..." : "Resolve Query"}
                      </PrimaryButton>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
    </PageShell>
  );
};

export default AssignTask;