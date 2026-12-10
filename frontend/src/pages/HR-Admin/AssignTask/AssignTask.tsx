import React from "react";
import { ClipboardList, ListChecks, UserRoundCheck } from "lucide-react";
import { Card, CardTitle, Pill } from "../../ManagerDashboard/ui";
import FilterResetButton from "../../../components/FilterResetButton";
import StatCardPanel from "../../../components/StatCardPanel";
import TaskDetailsModal, { TaskViewButton } from "../../../components/TaskDetailsModal";
import TaskDateFilter from "../../../components/TaskDateFilter";
import {
  DataTable,
  OrgStatCard,
  PageShell,
  Select,
  TextAreaField,
  TextField,
} from "../../OrgDashboard/Layout";
import { newId } from "../../OrgDashboard/data";
import type { OrgTaskPriority, OrgTaskStatus } from "../../OrgDashboard/data";
import { employeeAdminApi } from "../../../lib/employeeApi";
import { INITIAL_MANAGERS } from "../directoryData";
import type { ManagerOption } from "../../../types/Employee";

const STORAGE_KEY = "onexhr.hr-admin.manager-task-assignments.v1";
const PRIORITIES: OrgTaskPriority[] = ["Low", "Medium", "High"];
const STATUSES: OrgTaskStatus[] = ["Not Started", "In Progress", "On Hold", "Pending", "Completed"];

type ManagerRecipient = {
  id: string;
  apiId: string | null;
  name: string;
  email: string;
  department: string;
  designation: string;
};

type Assignment = {
  id: string;
  taskId: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  dueDate: string | null;
  priority: OrgTaskPriority;
  status: OrgTaskStatus;
  createdAt: string;
};

function isAssignment(value: unknown): value is Assignment {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const task = value as Record<string, unknown>;
  return (
    typeof task.id === "string" &&
    typeof task.taskId === "string" &&
    typeof task.title === "string" &&
    typeof task.description === "string" &&
    typeof task.assignedTo === "string" &&
    typeof task.assignedBy === "string" &&
    (typeof task.dueDate === "string" || task.dueDate === null) &&
    typeof task.priority === "string" &&
    PRIORITIES.includes(task.priority as OrgTaskPriority) &&
    typeof task.status === "string" &&
    STATUSES.includes(task.status as OrgTaskStatus) &&
    typeof task.createdAt === "string"
  );
}

function readAssignments(): Assignment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isAssignment) : [];
  } catch (error) {
    console.error("Could not read the HR Admin task assignment history.", error);
    return [];
  }
}

function getDemoManagers(): ManagerRecipient[] {
  return INITIAL_MANAGERS
    .filter((manager) => manager.status === "Active")
    .map((manager) => ({
      id: manager.employeeCode,
      apiId: null,
      name: manager.name,
      email: manager.email,
      department: manager.department,
      designation: manager.designation,
    }));
}

function dateLabel(date: string | null) {
  if (!date) return "—";
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

const AssignTask: React.FC = () => {
  const [managers, setManagers] = React.useState<ManagerRecipient[]>([]);
  const [isDemoMode, setIsDemoMode] = React.useState(false);
  const [loadError, setLoadError] = React.useState("");
  const [assignments, setAssignments] = React.useState(readAssignments);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [assignee, setAssignee] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<OrgTaskPriority>("Medium");
  const [errors, setErrors] = React.useState<{ title?: string; assignee?: string }>({});
  const [dueDateFilter, setDueDateFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | OrgTaskStatus>("All");
  const [viewingTask, setViewingTask] = React.useState<Assignment | null>(null);
  const [notice, setNotice] = React.useState<{ message: string; tone: "success" | "error" } | null>(null);

  React.useEffect(() => {
    let active = true;
    employeeAdminApi
      .get<{ managers: Array<ManagerOption & { department?: string; designation?: string; status?: string }> }>("/admin/managers")
      .then(({ data }) => {
        if (!Array.isArray(data?.managers)) throw new Error("The manager list response was invalid.");
        const recipients = data.managers
          .filter((manager) => !manager.status || manager.status.toLowerCase() === "active")
          .map((manager) => {
            const firstName = typeof manager.firstName === "string" ? manager.firstName : "";
            const lastName = typeof manager.lastName === "string" ? manager.lastName : "";
            const employeeCode = typeof manager.employeeCode === "string" ? manager.employeeCode : "";
            return {
              id: manager._id,
              apiId: manager._id,
              name: `${firstName} ${lastName}`.trim() || employeeCode || "Manager",
              email: typeof manager.email === "string" ? manager.email : "",
              department: typeof manager.department === "string" ? manager.department : "",
              designation: typeof manager.designation === "string" ? manager.designation : "Manager",
            };
          });
        if (!active) return;
        setManagers(recipients);
        setAssignee((current) => current || recipients[0]?.id || "");
      })
      .catch((error: unknown) => {
        console.error("Could not load managers for task assignment.", error);
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "Manager list is unavailable.");
        const demo = getDemoManagers();
        setManagers(demo);
        setAssignee((current) => current || demo[0]?.id || "");
        setIsDemoMode(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveAssignments = (next: Assignment[]) => {
    setAssignments(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Could not save the HR Admin task assignment history.", error);
      setNotice({ message: "The assignment could not be saved in this browser.", tone: "error" });
    }
  };

  const assignTask = async () => {
    const nextErrors: typeof errors = {};
    if (!title.trim()) nextErrors.title = "Enter a task title.";
    if (!managers.some((manager) => manager.id === assignee)) {
      nextErrors.assignee = "Select an active manager.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const recipient = managers.find((manager) => manager.id === assignee);
    if (!recipient) return;

    const id = newId("TASK");
    const assignment: Assignment = {
      id,
      taskId: `HR-${id.slice(-6).toUpperCase()}`,
      title: title.trim(),
      description: description.trim(),
      assignedTo: recipient.id,
      assignedBy: "HR Admin",
      dueDate: dueDate || null,
      priority,
      status: "Not Started",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setNotice(null);

    try {
      if (!isDemoMode && recipient.apiId) {
        await employeeAdminApi.post("/tasks", {
          title: assignment.title,
          description: assignment.description,
          assignedTo: recipient.apiId,
          dueDate: assignment.dueDate,
          priority,
          attachments: [],
        });
      }
      saveAssignments([assignment, ...assignments]);
      setNotice({
        message: isDemoMode
          ? `Task assigned to ${recipient.name} in this browser's demo workspace.`
          : `Task assigned to ${recipient.name}.`,
        tone: "success",
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setPriority("Medium");
      setErrors({});
    } catch (error) {
      console.error("Could not assign a task to the manager.", error);
      setNotice({
        message: error instanceof Error ? error.message : "Could not assign this task. Please try again.",
        tone: "error",
      });
    }
  };

  const openTasks = assignments.filter((task) => task.status !== "Completed");
  const inProgress = assignments.filter((task) => task.status === "In Progress");
  const completed = assignments.filter((task) => task.status === "Completed");
  const visibleTasks = assignments
    .filter((task) => !dueDateFilter || task.dueDate?.slice(0, 10) === dueDateFilter)
    .filter((task) => statusFilter === "All" || task.status === statusFilter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const statusTone: Record<OrgTaskStatus, "blue" | "green" | "orange" | "purple"> = {
    "Not Started": "purple",
    "In Progress": "blue",
    "On Hold": "orange",
    Pending: "orange",
    Completed: "green",
  };

  return (
    <PageShell
      crumb="Assign Task"
      title="Assign Task"
      subtitle="Assign work to managers, then track the tasks you've created."
      icon={ClipboardList}
    >
      {isDemoMode && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Could not load the live manager directory ({loadError}). Demo managers are available; assignments are saved in this browser.
        </div>
      )}
      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-xs ${
            notice.tone === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.message}
        </div>
      )}

      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Total Assignments" value={assignments.length} sub="All task records" icon={ClipboardList} tone="blue" />
        <OrgStatCard label="Open Tasks" value={openTasks.length} sub="Not yet completed" icon={ListChecks} tone="orange" />
        <OrgStatCard label="In Progress" value={inProgress.length} sub="Being worked on" icon={UserRoundCheck} tone="purple" />
        <OrgStatCard label="Completed" value={completed.length} sub="Finished assignments" icon={ListChecks} tone="green" />
      </StatCardPanel>

      <Card>
        <CardTitle icon={ClipboardList} title="Assign a Task" />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            label="Task title"
            value={title}
            onChange={setTitle}
            error={errors.title}
            placeholder="e.g. Prepare the monthly team report"
          />
          <label className="block">
            <span className="text-[12px] font-semibold text-[#4B5F7D]">Assign to</span>
            <Select
              ariaLabel="Assign to manager"
              variant="field"
              invalid={Boolean(errors.assignee)}
              value={assignee}
              onChange={setAssignee}
              placeholder="Select a manager"
              options={managers.map((manager) => ({
                value: manager.id,
                label: `${manager.name} · ${manager.designation}${manager.department ? ` · ${manager.department}` : ""}`,
              }))}
            />
            {errors.assignee && (
              <span role="alert" className="mt-1 block text-[11px] font-semibold text-[#D2444F]">{errors.assignee}</span>
            )}
            {!managers.length && (
              <span className="mt-1 block text-[11px] text-[#8795AA]">Add an active manager before assigning tasks.</span>
            )}
          </label>
          <TextField label="Due date (optional)" type="date" value={dueDate} onChange={setDueDate} />
          <label className="block">
            <span className="text-[12px] font-semibold text-[#4B5F7D]">Priority</span>
            <Select
              ariaLabel="Task priority"
              variant="field"
              value={priority}
              onChange={(value) => {
                if (PRIORITIES.includes(value as OrgTaskPriority)) setPriority(value as OrgTaskPriority);
              }}
              options={PRIORITIES.map((value) => ({ value, label: value }))}
            />
          </label>
          <TextAreaField
            label="Task details (optional)"
            value={description}
            onChange={setDescription}
            placeholder="Add context or instructions for the manager."
            className="md:col-span-2"
          />
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => void assignTask()}
            disabled={!managers.length}
            className="employee-primary-action inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardList size={15} />Assign Task
          </button>
        </div>
      </Card>

      <Card>
        <CardTitle
          icon={ListChecks}
          title="Assigned Tasks"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <TaskDateFilter value={dueDateFilter} onChange={setDueDateFilter} />
              <div className="w-[160px]">
                <Select
                  value={statusFilter}
                  onChange={(value) => {
                    if (value === "All" || STATUSES.includes(value as OrgTaskStatus)) {
                      setStatusFilter(value as "All" | OrgTaskStatus);
                    }
                  }}
                  options={[
                    { value: "All", label: "All Status" },
                    ...STATUSES.map((value) => ({ value, label: value })),
                  ]}
                  ariaLabel="Filter tasks by status"
                />
              </div>
              <FilterResetButton
                onClick={() => {
                  setDueDateFilter("");
                  setStatusFilter("All");
                }}
                disabled={!dueDateFilter && statusFilter === "All"}
              />
            </div>
          }
        />
        <DataTable<Assignment>
          rows={visibleTasks}
          rowKey={(task) => task.id}
          empty={assignments.length ? "No tasks match the selected filters." : "No tasks have been assigned yet."}
          pageSize={Math.max(8, visibleTasks.length)}
          maxHeight="min(80vh, 520px)"
          columns={[
            { label: "Task ID", render: (task) => <span className="font-bold text-[#1D4ED8]">{task.taskId}</span> },
            { label: "Task", render: (task) => <p className="font-semibold">{task.title}</p> },
            {
              label: "Assigned To",
              render: (task) => {
                const manager = managers.find((item) => item.id === task.assignedTo);
                return (
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#10284A]">{manager?.name ?? task.assignedTo}</p>
                    <p className="truncate text-[11px] text-[#8795AA]">
                      {manager ? `${manager.designation} · ${manager.department}` : "Manager"}
                    </p>
                  </div>
                );
              },
            },
            { label: "Due Date", render: (task) => dateLabel(task.dueDate) },
            {
              label: "Priority",
              render: (task) => (
                <Pill
                  text={task.priority}
                  tone={task.priority === "High" ? "red" : task.priority === "Medium" ? "orange" : "grey"}
                />
              ),
            },
            { label: "Status", render: (task) => <Pill text={task.status} tone={statusTone[task.status]} /> },
            { label: "Assigned On", render: (task) => dateLabel(task.createdAt) },
            {
              label: "View",
              render: (task) => (
                <TaskViewButton taskTitle={task.title} onClick={() => setViewingTask(task)} />
              ),
            },
          ]}
        />
      </Card>

      {viewingTask && (
        <TaskDetailsModal
          task={{
            taskId: viewingTask.taskId,
            title: viewingTask.title,
            description: viewingTask.description,
            assignedTo: (() => {
              const manager = managers.find((item) => item.id === viewingTask.assignedTo);
              return manager
                ? `${manager.name} · ${manager.designation} · ${manager.department}`
                : viewingTask.assignedTo;
            })(),
            assignedBy: viewingTask.assignedBy,
            dueDate: viewingTask.dueDate,
            priority: viewingTask.priority,
            status: viewingTask.status,
            assignedOn: viewingTask.createdAt,
          }}
          onClose={() => setViewingTask(null)}
        />
      )}
    </PageShell>
  );
};

export default AssignTask;
