import type { DemoEmployeeTask } from "./employeeTaskDemo";

export const DEMO_HR_ADMIN_TASKS: DemoEmployeeTask[] = [
  {
    _id: "demo-hr-admin-task-001",
    taskId: "WRK101",
    title: "Review monthly workforce report",
    description:
      "Check headcount changes, department updates, and open positions before the monthly review.",
    dueDate: "2026-12-10",
    attachments: [],
    priority: "High",
    status: "In Progress",
  },
  {
    _id: "demo-hr-admin-task-002",
    taskId: "WRK102",
    title: "Approve employee onboarding documentation",
    description:
      "Review the latest onboarding files and confirm that all required documents are complete.",
    dueDate: "2026-12-08",
    attachments: [],
    priority: "Medium",
    status: "Pending",
  },
  {
    _id: "demo-hr-admin-task-003",
    taskId: "WRK103",
    title: "Resolve attendance exceptions",
    description:
      "Investigate flagged attendance records and share any corrections with the Organization Admin.",
    dueDate: "2026-12-12",
    attachments: [],
    priority: "High",
    status: "Not Started",
  },
  {
    _id: "demo-hr-admin-task-004",
    taskId: "WRK104",
    title: "Audit leave balance requests",
    description:
      "Verify pending leave balance adjustments and record any items that need approval.",
    dueDate: "2026-12-09",
    attachments: [],
    priority: "Medium",
    status: "On Hold",
  },
  {
    _id: "demo-hr-admin-task-005",
    taskId: "WRK105",
    title: "Prepare payroll variance summary",
    description:
      "Summarize payroll variances and send the completed notes to the Organization Admin.",
    dueDate: "2026-12-01",
    attachments: [],
    priority: "Low",
    status: "Completed",
  },
];
