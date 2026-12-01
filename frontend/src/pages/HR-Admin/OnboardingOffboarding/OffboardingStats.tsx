import React from "react";
import { LogOut, CircleCheck, Clock, CalendarDays } from "lucide-react";

const stats = [
  {
    title: "Total Exits",
    value: "42",
    change: "+1",
    icon: LogOut,
    bg: "bg-purple-50",
    color: "text-purple-600",
    changeColor: "text-green-600",
  },
  {
    title: "Completed Exits",
    value: "38",
    change: "+2",
    icon: CircleCheck,
    bg: "bg-green-50",
    color: "text-green-600",
    changeColor: "text-green-600",
  },
  {
    title: "Pending Clearance",
    value: "4",
    change: "-1",
    icon: Clock,
    bg: "bg-orange-50",
    color: "text-orange-500",
    changeColor: "text-orange-600",
  },
  {
    title: "This Month",
    value: "3",
    change: "+0",
    icon: CalendarDays,
    bg: "bg-blue-50",
    color: "text-blue-600",
    changeColor: "text-green-600",
  },
];

const OffboardingStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border border-slate-200 ${stat.bg} p-5`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`h-8 w-8 ${stat.color}`} />
              <p className="text-sm font-medium text-slate-700">
                {stat.title}
              </p>
            </div>

            <div className="mt-2 flex items-center gap-3 pl-11">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
              <span className={`text-sm font-semibold ${stat.changeColor}`}>
                {stat.change.startsWith("-") ? "↓" : "↑"} {stat.change.replace("+", "").replace("-", "")}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OffboardingStats;