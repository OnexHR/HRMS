import React from "react";
import { Users, CircleCheck, CircleX, CalendarDays } from "lucide-react";

const stats = [
  {
    title: "Pending Requests",
    value: "5",
    icon: Users,
    bg: "bg-blue-50",
    color: "text-blue-600",
    subtitle: "→ View All",
  },
  {
    title: "Approved This Month",
    value: "23",
    icon: CircleCheck,
    bg: "bg-green-50",
    color: "text-green-600",
    subtitle: "↑ +12%",
  },
  {
    title: "Rejected This Month",
    value: "4",
    icon: CircleX,
    bg: "bg-orange-50",
    color: "text-orange-500",
    subtitle: "↓ -20%",
  },
  {
    title: "Team On Leave Today",
    value: "8",
    icon: CalendarDays,
    bg: "bg-purple-50",
    color: "text-purple-600",
    subtitle: "",
  },
];

const LeaveStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border border-slate-200 ${stat.bg} p-5 shadow-sm`}
          >
            <Icon className={`mb-3 h-8 w-8 ${stat.color}`} />

            <p className="text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <div className="mt-1 flex items-center justify-between">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>

              {stat.subtitle && (
                <span className={`text-sm font-semibold ${stat.color}`}>
                  {stat.subtitle}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeaveStats;