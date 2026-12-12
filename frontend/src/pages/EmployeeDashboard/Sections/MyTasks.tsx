import React from "react";
import { ClipboardList } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer2 from "../../../components/Footer2";
// import DateAndAssignedTask from "../components/DateAndAssignedTasks";
import TaskDetails from "../components/TasksDetails";
import TodaysWorkSummary from "../components/TodaysWorkSummary";
import EmployeeQuery from "../components/EmployeeQuery";
import AllQueries from "../components/AllQueries";
import employeeApi from "../../../lib/employeeApi";
import {
  DEMO_EMPLOYEE_TASKS,
  getDemoTaskSummary,
  type DemoEmployeeTask,
} from "../../../lib/employeeTaskDemo";
import type { TodayWorkSummaryData } from "../components/TodaysWorkSummary";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import { readSessionIdentity } from "../../../lib/sessionIdentity";

const MANAGER_ASSIGNMENTS_KEY = "onexhr.manager.employee-task-assignments.v1";
const ASSIGNMENT_PRIORITIES = ["Low", "Medium", "High"] as const;
const ASSIGNMENT_STATUSES = ["Not Started", "In Progress", "On Hold", "Pending", "Completed"] as const;

type ManagerAssignment = {
  id: string;
  taskId: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  dueDate: string | null;
  priority: (typeof ASSIGNMENT_PRIORITIES)[number];
  status: (typeof ASSIGNMENT_STATUSES)[number];
  createdAt: string;
};

function isManagerAssignment(value: unknown): value is ManagerAssignment {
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
    ASSIGNMENT_PRIORITIES.includes(task.priority as ManagerAssignment["priority"]) &&
    typeof task.status === "string" &&
    ASSIGNMENT_STATUSES.includes(task.status as ManagerAssignment["status"]) &&
    typeof task.createdAt === "string"
  );
}

function readManagerAssignments(identityKey: string): DemoEmployeeTask[] {
  const identities = new Set(identityKey.split("|").map((value) => value.trim().toLowerCase()).filter(Boolean));
  if (!identities.size) return [];

  try {
    const raw = localStorage.getItem(MANAGER_ASSIGNMENTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isManagerAssignment)
      .filter((task) => identities.has(task.assignedTo.trim().toLowerCase()))
      .map((task) => ({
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
      }));
  } catch (error) {
    console.error("Could not read tasks assigned by the Manager.", error);
    return [];
  }
}

function persistManagerAssignmentStatuses(
  tasks: ReadonlyArray<Pick<DemoEmployeeTask, "status"> & Partial<Pick<DemoEmployeeTask, "_id">>>,
) {
  const statuses = new Map(
    tasks.filter((task): task is Pick<DemoEmployeeTask, "status"> & { _id: string } =>
      typeof task._id === "string" && task._id.length > 0,
    )
      .map((task) => [task._id, task.status]),
  );
  if (!statuses.size) return;

  const raw = localStorage.getItem(MANAGER_ASSIGNMENTS_KEY);
  if (!raw) return;
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("Saved Manager assignments are invalid.");

  let changed = false;
  const updated = parsed.map((value) => {
    if (!isManagerAssignment(value)) return value;
    const status = statuses.get(value.id);
    if (!status || status === value.status) return value;
    changed = true;
    return { ...value, status };
  });
  if (changed) localStorage.setItem(MANAGER_ASSIGNMENTS_KEY, JSON.stringify(updated));
}

const MyTasks: React.FC = () => {
  const { employee } = useEmployeeAuth();
  const sessionIdentity = readSessionIdentity();
  const identityKey = [
    employee?.employeeCode,
    employee?._id,
    employee?.email,
    `${employee?.firstName ?? ""} ${employee?.lastName ?? ""}`.trim(),
    sessionIdentity.employeeCode,
    sessionIdentity.id,
    sessionIdentity._id,
    sessionIdentity.email,
    sessionIdentity.fullName,
    sessionIdentity.name,
  ].filter((value): value is string => Boolean(value?.trim())).join("|");
  const managerAssignments = React.useMemo(
    () => readManagerAssignments(identityKey),
    [identityKey],
  );
  const demoTasks = React.useMemo(
    () => [...DEMO_EMPLOYEE_TASKS, ...managerAssignments],
    [managerAssignments],
  );
  const [summary, setSummary] = React.useState<TodayWorkSummaryData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [assignmentError, setAssignmentError] = React.useState("");

  // Returns a Promise so callers can await it / chain .finally().
  const fetchSummary = React.useCallback(async (
    changedTasks?: ReadonlyArray<Pick<DemoEmployeeTask, "status"> & Partial<Pick<DemoEmployeeTask, "_id">>>,
  ) => {
    if (changedTasks) {
      setSummary(getDemoTaskSummary(changedTasks));
      setAssignmentError("");
      try {
        persistManagerAssignmentStatuses(changedTasks);
      } catch (error) {
        console.error("Could not save the updated Manager assignment status.", error);
        setAssignmentError("Task status changed, but the update could not be saved on this device.");
      }
      return;
    }

    try {
      const res = await employeeApi.get<{ todayWorkSummary?: TodayWorkSummaryData }>("/dashboard");
      setSummary(res?.data?.todayWorkSummary ?? getDemoTaskSummary(demoTasks));
    } catch (summaryError) {
      console.error("Could not load task summary from the API; showing sample summary.", summaryError);
      setSummary(getDemoTaskSummary(demoTasks));
    }
  }, [demoTasks]);

  React.useEffect(() => {
    let mounted = true;

    employeeApi
      .get<{ todayWorkSummary?: TodayWorkSummaryData }>("/dashboard")
      .then((res) => {
        if (mounted)         setSummary(res?.data?.todayWorkSummary ?? getDemoTaskSummary(demoTasks));
      })
      .catch((summaryError) => {
        if (!mounted) return;
        console.error("Could not load task summary from the API; showing sample summary.", summaryError);
        setSummary(getDemoTaskSummary(demoTasks));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [demoTasks]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active="my-tasks" />

      <main className="ml-60">
        <Header hideBanner />

        <div className="space-y-6 p-6 pt-5">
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
                  Manage your assigned work and track your progress.
                </p>
              </div>
            </div>
          </div>

          {assignmentError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {assignmentError}
            </p>
          )}

          {/* <DateAndAssignedTask /> */}
          <TaskDetails demoTasks={demoTasks} onStatusChanged={fetchSummary} onTasksLoaded={fetchSummary} />
          {!loading && <TodaysWorkSummary summary={summary ?? undefined} />}
          <EmployeeQuery />
          <AllQueries />
        </div>
        <Footer2 />
      </main>
    </div>
  );
};

export default MyTasks;