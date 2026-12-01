
import React from "react";
import {
  PlusCircle,
  ClipboardList,
  CalendarPlus,
  MessageSquare,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Create Engagement Activity",
    description: "Plan a new employee activity",
    icon: PlusCircle,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Launch Employee Survey",
    description: "Collect employee feedback",
    icon: ClipboardList,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "Schedule Team Event",
    description: "Organize a team celebration",
    icon: CalendarPlus,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Send Appreciation",
    description: "Recognize employee contributions",
    icon: MessageSquare,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
];

const EngagementQuickActions: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-slate-900">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 text-left transition hover:border-blue-300 hover:bg-slate-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className={`rounded-lg p-2 ${action.bg}`}>
                  <Icon className={`h-5 w-5 ${action.color}`} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">
                    {action.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {action.description}
                  </p>
                </div>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EngagementQuickActions;
