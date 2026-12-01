import React from "react";
import {
  UserPlus,
  FileDown,
  CalendarPlus,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    title: "Add Employee",
    description: "Create a new employee profile",
    icon: UserPlus,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Export Employees",
    description: "Download employee records",
    icon: FileDown,
    color: "bg-green-50 text-green-700",
  },
  {
    title: "Manage Leaves",
    description: "Review leave requests",
    icon: CalendarPlus,
    color: "bg-orange-50 text-orange-700",
  },
  {
    title: "View Reports",
    description: "Check workforce reports",
    icon: ClipboardList,
    color: "bg-purple-50 text-purple-700",
  },
];

const QuickActions: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-800">Quick Actions</h2>
        <p className="mt-1 text-sm text-slate-500">
          Frequently used employee management tools
        </p>
      </div>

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
                <Icon size={20} />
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
                size={16}
                className="text-slate-400 transition group-hover:text-blue-700"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;