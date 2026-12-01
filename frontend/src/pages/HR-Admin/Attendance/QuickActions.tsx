import React from "react";
import {
  Zap,
  Users,
  CalendarDays,
  Download,
  BriefcaseBusiness,
} from "lucide-react";

const actions = [
  {
    title: "Mark Attendance (Manual)",
    icon: Users,
  },
  {
    title: "View Attendance Calendar",
    icon: CalendarDays,
  },
  {
    title: "Download Report",
    icon: Download,
  },
  {
    title: "Manage Shifts",
    icon: BriefcaseBusiness,
  },
];

const QuickActions: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Zap className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
      </div>

      <div className="space-y-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              className="flex w-full items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-left text-sm font-medium text-slate-800 transition hover:bg-blue-100"
            >
              <Icon className="h-5 w-5 shrink-0 text-blue-700" />
              {action.title}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;