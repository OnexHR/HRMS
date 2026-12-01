import React from "react";
import {
  Users,
  CircleCheck,
  LogOut,
  CalendarDays,
} from "lucide-react";

const stats = [
  {
    title: "Active Onboarding",
    value: "18",
    change: "+2",
    icon: Users,
    color: "blue",
    bg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Completed Joins",
    value: "124",
    change: "+8",
    icon: CircleCheck,
    color: "green",
    bg: "bg-green-50",
    iconColor: "text-green-600",
  },
  {
    title: "Offboarding",
    value: "7",
    change: "+1",
    icon: LogOut,
    color: "purple",
    bg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    title: "Pending Actions",
    value: "12",
    change: "+3",
    icon: CalendarDays,
    color: "orange",
    bg: "bg-orange-50",
    iconColor: "text-orange-500",
  },
];

const OnboardingStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border border-slate-200 ${stat.bg} p-5 shadow-sm`}
          >
            <div className="mb-3 flex items-center justify-between">
              <Icon className={`h-8 w-8 ${stat.iconColor}`} />
            </div>

            <p className="text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <div className="mt-1 flex items-center gap-3">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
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

export default OnboardingStats;