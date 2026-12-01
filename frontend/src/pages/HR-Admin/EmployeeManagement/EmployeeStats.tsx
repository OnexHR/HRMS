
import React from "react";
import {
  Users,
  Clock3,
  CalendarDays,
  UserRoundPlus,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Total Employees",
    value: "248",
    change: "+2%",
    icon: Users,
    color: "blue",
    bg: "bg-blue-50",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    changeColor: "text-green-600",
  },
  {
    title: "Active Employees",
    value: "221",
    change: "+1%",
    icon: Clock3,
    color: "green",
    bg: "bg-emerald-50",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    changeColor: "text-green-600",
  },
  {
    title: "On Leave Today",
    value: "12",
    change: "",
    icon: CalendarDays,
    color: "orange",
    bg: "bg-orange-50",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-500",
    changeColor: "text-gray-400",
  },
  {
    title: "New Joiners",
    value: "15",
    change: "This month",
    icon: UserRoundPlus,
    color: "purple",
    bg: "bg-purple-50",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    changeColor: "text-purple-600",
  },
];

const EmployeeStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`${stat.bg} relative overflow-hidden rounded-xl border border-gray-200 p-5 shadow-sm`}
          >
            <div className="flex items-start justify-between">
              <div className={`rounded-full p-3 ${stat.iconBg}`}>
                <Icon className={`h-7 w-7 ${stat.iconColor}`} />
              </div>

              {stat.change && (
                <span className={`flex items-center gap-1 text-sm font-semibold ${stat.changeColor}`}>
                  {stat.color !== "purple" && (
                    <TrendingUp size={15} />
                  )}
                  {stat.change}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-3xl font-bold text-blue-950">
              {stat.value}
            </h2>

            <p className="mt-1 text-sm font-medium text-gray-600">
              {stat.title}
            </p>

            <svg
              viewBox="0 0 160 45"
              className="absolute bottom-0 right-0 h-14 w-36 opacity-40"
              fill="none"
            >
              <path
                d="M0 40 C25 35 35 20 55 28 S90 5 110 18 S140 2 160 8"
                stroke="currentColor"
                strokeWidth="2"
                className={stat.iconColor}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export default EmployeeStats;
