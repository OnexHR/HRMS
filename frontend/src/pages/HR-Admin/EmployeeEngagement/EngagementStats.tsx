
import React from "react";
import {
  Users,
  Smile,
  Star,
  Gift,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Overall Engagement Score",
    value: "87%",
    change: "+2.5%",
    icon: Users,
    color: "blue",
    bg: "bg-blue-50",
    border: "border-blue-200",
    iconColor: "text-blue-600",
  },
  {
    title: "Employee Satisfaction Score",
    value: "4.4",
    suffix: "/ 5",
    change: "+0.1",
    icon: Smile,
    color: "green",
    bg: "bg-green-50",
    border: "border-green-200",
    iconColor: "text-green-600",
  },
  {
    title: "Participation Rate (in Activities)",
    value: "78%",
    change: "+5%",
    icon: Star,
    color: "purple",
    bg: "bg-purple-50",
    border: "border-purple-200",
    iconColor: "text-purple-600",
  },
  {
    title: "Active Employees (Engaged)",
    value: "92%",
    change: "+1%",
    icon: Gift,
    color: "orange",
    bg: "bg-orange-50",
    border: "border-orange-200",
    iconColor: "text-orange-500",
  },
];

const EngagementStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border ${stat.border} ${stat.bg} p-5 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <Icon className={`h-8 w-8 ${stat.iconColor}`} />
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>

            <p className="mt-3 min-h-10 text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">
                {stat.value}
              </span>
              {stat.suffix && (
                <span className="text-sm font-medium text-slate-600">
                  {stat.suffix}
                </span>
              )}
              <span className="text-sm font-semibold text-green-600">
                ↑ {stat.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default EngagementStats;
