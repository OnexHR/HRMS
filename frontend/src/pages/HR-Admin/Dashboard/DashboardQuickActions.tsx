
import React from "react";
import {
  UserPlus,
  CalendarCheck,
  FileText,
  Megaphone,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    title: "Add Employee",
    description: "Add a new employee to your organization",
    icon: UserPlus,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Manage Leaves",
    description: "Review pending leave requests",
    icon: CalendarCheck,
    color: "bg-green-50 text-green-700",
  },
  {
    title: "Generate Report",
    description: "Download workforce reports",
    icon: FileText,
    color: "bg-purple-50 text-purple-700",
  },
  {
    title: "Create Announcement",
    description: "Share updates with employees",
    icon: Megaphone,
    color: "bg-orange-50 text-orange-700",
  },
];

const DashboardQuickActions: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-5 font-bold text-blue-950">Quick Actions</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              className="group flex items-center gap-3 rounded-lg border border-slate-100 p-4 text-left transition hover:border-blue-200 hover:bg-slate-50"
            >
              <div className={`rounded-lg p-3 ${action.color}`}>
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-800">
                  {action.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {action.description}
                </p>
              </div>

              <ArrowUpRight
                size={17}
                className="text-slate-400 group-hover:text-blue-700"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardQuickActions;
