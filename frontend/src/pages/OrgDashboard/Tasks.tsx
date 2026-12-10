import React from "react";
import { ClipboardList, ListChecks, UserRoundCheck } from "lucide-react";
import { Card, CardTitle, Pill } from "../ManagerDashboard/ui";
import FilterResetButton from "../../components/FilterResetButton";
import { DataTable, OrgStatCard, PageShell, Select, TextAreaField, TextField } from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import { newId, TODAY } from "./data";
import type { OrgTask, OrgTaskPriority, OrgTaskStatus } from "./data";
import { useOrg } from "./store";
import TaskDetailsModal, { TaskViewButton } from "../../components/TaskDetailsModal";
import TaskDateFilter from "../../components/TaskDateFilter";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";

const PRIORITIES: OrgTaskPriority[] = ["Low", "Medium", "High"];

const Tasks: React.FC = () => {
  const { data, set, log, notify, nameOf } = useOrg();
  const hrAdmins = data.admins.filter((admin) => admin.status === "Active" && admin.role.startsWith("HR"));
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [assignee, setAssignee] = React.useState(hrAdmins[0]?.id ?? "");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<OrgTaskPriority>("Medium");
  const [errors, setErrors] = React.useState<{ title?: string; assignee?: string }>({});
  const [viewingTask, setViewingTask] = React.useState<OrgTask | null>(null);
  const [dueDateFilter, setDueDateFilter] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | OrgTaskStatus>("All");

  const assignTask = () => {
    const nextErrors: typeof errors = {};
    if (!title.trim()) nextErrors.title = "Enter a task title.";
    if (!hrAdmins.some((admin) => admin.id === assignee)) nextErrors.assignee = "Select an active HR Admin or HR Manager.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const recipient = hrAdmins.find((admin) => admin.id === assignee);
    if (!recipient) {
      notify("No active HR Admin or HR Manager is available.", "danger");
      return;
    }

    const id = newId("TASK");
    const task: OrgTask = {
      id,
      taskId: `ORG-${id.slice(-6).toUpperCase()}`,
      title: title.trim(),
      description: description.trim(),
      assignedTo: recipient.id,
      assignedBy: data.admin.name,
      dueDate: dueDate || null,
      priority,
      status: "Not Started",
      createdAt: TODAY,
    };
    set("tasks", (current) => [task, ...current]);
    log(`Assigned "${task.title}" to ${recipient.name}`, "blue");
    notify(`Task assigned to ${recipient.name}.`);
    setTitle("");
    setDescription("");
    setDueDate("");
    setPriority("Medium");
    setErrors({});
  };

  const openTasks = data.tasks.filter((task) => task.status !== "Completed");
  const inProgress = data.tasks.filter((task) => task.status === "In Progress");
  const completed = data.tasks.filter((task) => task.status === "Completed");
  const tasks = [...data.tasks]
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
      subtitle="Assign work to active HR Admins and HR Managers, then track progress."
      icon={ClipboardList}
    >
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Total Assignments" value={data.tasks.length} sub="All task records" icon={ClipboardList} tone="blue" />
        <OrgStatCard label="Open Tasks" value={openTasks.length} sub="Not yet completed" icon={ListChecks} tone="orange" />
        <OrgStatCard label="In Progress" value={inProgress.length} sub="Being worked on" icon={UserRoundCheck} tone="purple" />
        <OrgStatCard label="Completed" value={completed.length} sub="Finished assignments" icon={ListChecks} tone="green" />
      </StatCardPanel>

      <Card>
        <CardTitle icon={ClipboardList} title="Assign a Task" />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField label="Task title" value={title} onChange={setTitle} error={errors.title} placeholder="e.g. Prepare the monthly HR report" />
          <label className="block">
            <span className="text-[12px] font-semibold text-[#4B5F7D]">Assign to</span>
            <Select
              ariaLabel="Assign to HR team member"
              variant="field"
              invalid={Boolean(errors.assignee)}
              value={assignee}
              onChange={setAssignee}
              placeholder="Select an HR team member"
              options={hrAdmins.map((admin) => ({ value: admin.id, label: `${admin.name} · ${admin.role}` }))}
            />
            {errors.assignee && <span role="alert" className="mt-1 block text-[11px] font-semibold text-[#D2444F]">{errors.assignee}</span>}
            {!hrAdmins.length && <span className="mt-1 block text-[11px] text-[#8795AA]">Invite an active HR Admin or HR Manager before assigning tasks.</span>}
          </label>
          <TextField label="Due date (optional)" type="date" value={dueDate} onChange={setDueDate} />
          <label className="block">
            <span className="text-[12px] font-semibold text-[#4B5F7D]">Priority</span>
            <Select
              ariaLabel="Task priority"
              variant="field"
              value={priority}
              onChange={(value) => {
                if (value === "Low" || value === "Medium" || value === "High") setPriority(value);
              }}
              options={PRIORITIES.map((value) => ({ value, label: value }))}
            />
          </label>
          <TextAreaField
            label="Task details (optional)"
            value={description}
            onChange={setDescription}
            placeholder="Add context or instructions for the assignee."
            className="md:col-span-2"
          />
        </div>
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={assignTask} disabled={!hrAdmins.length} className="employee-primary-action inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50">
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
                <StyledSelect
                  value={statusFilter}
                  onChange={(value) => {
                    if (value === "All" || ["Not Started", "In Progress", "On Hold", "Pending", "Completed"].includes(value)) {
                      setStatusFilter(value as "All" | OrgTaskStatus);
                    }
                  }}
                  options={[
                    { value: "All", label: "All Status" },
                    ...["Not Started", "In Progress", "On Hold", "Pending", "Completed"].map((value) => ({ value, label: value })),
                  ]}
                  ariaLabel="Filter tasks by status"
                  triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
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
        <DataTable<OrgTask>
          rows={tasks}
          rowKey={(task) => task.id}
          empty={data.tasks.length ? "No tasks match the selected filters." : "No tasks have been assigned yet."}
          pageSize={Math.max(8, tasks.length)}
          maxHeight="min(80vh, 520px)"
          columns={[
            { label: "Task ID", render: (task) => <span className="font-bold text-[#1D4ED8]">{task.taskId}</span> },
            { label: "Task", render: (task) => <p className="font-semibold">{task.title}</p> },
            { label: "Assigned To", render: (task) => {
              const admin = data.admins.find((person) => person.id === task.assignedTo);
              return (
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#10284A]">{nameOf(task.assignedTo)}</p>
                  <p className="truncate text-[11px] text-[#8795AA]">{admin?.designation ?? admin?.role ?? "HR team"}</p>
                </div>
              );
            } },
            { label: "Due Date", render: (task) => task.dueDate ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—" },
            { label: "Priority", render: (task) => <Pill text={task.priority} tone={task.priority === "High" ? "red" : task.priority === "Medium" ? "orange" : "grey"} /> },
            { label: "Status", render: (task) => <Pill text={task.status} tone={statusTone[task.status]} /> },
            { label: "Assigned On", render: (task) => new Date(`${task.createdAt}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) },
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
              const admin = data.admins.find((person) => person.id === viewingTask.assignedTo);
              return admin ? `${admin.name} · ${admin.role} · ${admin.department}` : nameOf(viewingTask.assignedTo);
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

export default Tasks;
