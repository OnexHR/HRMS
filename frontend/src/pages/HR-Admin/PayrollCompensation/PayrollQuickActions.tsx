
import React from "react";
import {
  PlayCircle,
  FileText,
  Download,
  Settings,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Run Payroll",
    description: "Process the current month's payroll",
    icon: PlayCircle,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Generate Payslips",
    description: "Create employee salary slips",
    icon: FileText,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "Export Payroll Report",
    description: "Download payroll information",
    icon: Download,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Payroll Settings",
    description: "Manage payroll configurations",
    icon: Settings,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
];

const PayrollQuickActions: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
        <p className="mt-0.5 text-xs text-slate-500">Common payroll tasks</p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-slate-200 p-2.5 text-left transition hover:border-blue-200 hover:bg-blue-50/40"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className={`shrink-0 rounded-lg p-1.5 ${action.bg}`}>
                  <Icon className={`h-4 w-4 ${action.color}`} />
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-4 text-slate-800">
                    {action.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                    {action.description}
                  </p>
                </div>
              </div>

              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PayrollQuickActions;
