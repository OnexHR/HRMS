import type { DemoEmployeeTask } from "./employeeTaskDemo";

export const DEMO_MANAGER_TASKS: DemoEmployeeTask[] = [
  {
    _id: "demo-manager-task-001",
    taskId: "WRK201",
    title: "Submit monthly team performance summary",
    description:
      "Review team progress, highlight key outcomes, and submit the summary for the HR Admin's monthly review.",
    dueDate: "2026-12-15",
    attachments: [],
    priority: "High",
    status: "In Progress",
  },
  {
    _id: "demo-manager-task-002",
    taskId: "WRK202",
    title: "Review team training requirements",
    description:
      "Collect training needs from your team and share the consolidated requirements with the HR Admin.",
    dueDate: "2026-12-18",
    attachments: [],
    priority: "Medium",
    status: "Pending",
  },
  {
    _id: "demo-manager-task-003",
    taskId: "WRK203",
    title: "Verify team attendance exceptions",
    description:
      "Check flagged attendance records for your team and send any corrections to the HR Admin.",
    dueDate: "2026-12-12",
    attachments: [],
    priority: "High",
    status: "Not Started",
  },
  {
    _id: "demo-manager-task-004",
    taskId: "WRK204",
    title: "Complete quarterly manager review",
    description:
      "Prepare the manager review notes and submit them to the HR Admin.",
    dueDate: "2026-12-05",
    attachments: [],
    priority: "Low",
    status: "Completed",
  },
];
