import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ClipboardList } from "lucide-react";
import TaskDetails from "../EmployeeDashboard/components/TasksDetails";
import EmployeeQuery from "../EmployeeDashboard/components/EmployeeQuery";
import AllQueries from "../EmployeeDashboard/components/AllQueries";
import TodaysWorkSummary, {
  type TodayWorkSummaryData,
} from "../EmployeeDashboard/components/TodaysWorkSummary";
import { DEMO_MANAGER_TASKS } from "../../lib/managerTaskDemo";
import { getDemoTaskSummary, type DemoEmployeeTask } from "../../lib/employeeTaskDemo";
import { readSessionIdentity } from "../../lib/sessionIdentity";

const HR_ADMIN_ASSIGNMENTS_KEY = "onexhr.hr-admin.manager-task-assignments.v1";

type HrAdminAssignment = {
  id: string;
  taskId: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  dueDate: string | null;
  priority: "Low" | "Medium" | "High";
  status: "Not Started" | "In Progress" | "On Hold" | "Pending" | "Completed";
  createdAt: string;
};

function readHrAdminAssignments(): HrAdminAssignment[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(HR_ADMIN_ASSIGNMENTS_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((task): task is HrAdminAssignment =>
      typeof task === "object" &&
      task !== null &&
      typeof (task as HrAdminAssignment).id === "string" &&
      typeof (task as HrAdminAssignment).title === "string" &&
      typeof (task as HrAdminAssignment).assignedTo === "string",
    );
  } catch {
    return [];
  }
}

function managerMatches(assignedTo: string) {
  const session = readSessionIdentity();
  return [session.employeeCode, session.id, session._id].some((value) => value && value === assignedTo);
}

function toDemoTask(task: HrAdminAssignment): DemoEmployeeTask {
  return {
    _id: task.id,
    taskId: task.taskId,
    title: task.title,
    description: task.description,
    dueDate: task.dueDate ?? "",
    attachments: [],
    priority: task.priority,
    status: task.status,
    assignedTo: task.assignedTo,
    assignedBy: task.assignedBy,
    createdAt: task.createdAt,
  };
}

const Worklist: React.FC = () => {
  const [hrAdminAssignments, setHrAdminAssignments] = useState(readHrAdminAssignments);
  const [assignmentError, setAssignmentError] = useState("");
  const hrAdminTasks = useMemo(
    () => hrAdminAssignments.filter((task) => managerMatches(task.assignedTo)).map(toDemoTask),
    [hrAdminAssignments],
  );
  const demoTasks = useMemo(
    () => [...DEMO_MANAGER_TASKS, ...hrAdminTasks],
    [hrAdminTasks],
  );
  const [summary, setSummary] = useState<TodayWorkSummaryData>(() =>
    getDemoTaskSummary(demoTasks),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === HR_ADMIN_ASSIGNMENTS_KEY) {
        setHrAdminAssignments(readHrAdminAssignments());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSummary = useCallback(
    (tasks?: ReadonlyArray<Pick<DemoEmployeeTask, "status"> & Partial<Pick<DemoEmployeeTask, "_id">>>) => {
      setSummary(getDemoTaskSummary(tasks ?? demoTasks));
      if (!tasks) return;

      const statuses = new Map(
        tasks
          .filter((task): task is Pick<DemoEmployeeTask, "status"> & { _id: string } =>
            typeof task._id === "string" && task._id.length > 0,
          )
          .map((task) => [task._id, task.status]),
      );
      if (!statuses.size) return;

      try {
        const raw = localStorage.getItem(HR_ADMIN_ASSIGNMENTS_KEY);
        if (!raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error("Saved HR Admin assignments are invalid.");

        let changed = false;
        const updated = parsed.map((value) => {
          if (typeof value !== "object" || value === null || Array.isArray(value)) return value;
          const assignment = value as Record<string, unknown>;
          if (typeof assignment.id !== "string") return value;
          const status = statuses.get(assignment.id);
          if (!status || status === assignment.status) return value;
          changed = true;
          return { ...assignment, status };
        });
        if (changed) localStorage.setItem(HR_ADMIN_ASSIGNMENTS_KEY, JSON.stringify(updated));
        setAssignmentError("");
      } catch (error) {
        console.error("Could not save the updated HR Admin assignment status.", error);
        setAssignmentError("Task status changed, but the update could not be saved on this device.");
      }
    },
    [demoTasks],
  );

  return (
    <div className="admin-workspace space-y-6 p-6">
      <div className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <ClipboardList size={25} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
              Worklist
            </h2>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Work assigned to you by your HR Admin.
            </p>
          </div>
        </div>
      </div>

      {assignmentError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {assignmentError}
        </p>
      )}

      <TaskDetails
        audience="manager"
        demoTasks={demoTasks}
        onStatusChanged={updateSummary}
        onTasksLoaded={updateSummary}
      />
      <TodaysWorkSummary summary={summary} />
      <EmployeeQuery
        audience="manager"
        sampleTasks={demoTasks}
        demoDefaults
      />
      <AllQueries audience="manager" />
    </div>
  );
};

export default Worklist;
