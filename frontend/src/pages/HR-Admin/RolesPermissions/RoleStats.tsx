
import React from "react";
import {
  Users,
  ShieldCheck,
  PauseCircle,
  KeyRound,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const stats = [
  {
    title: "Total Roles",
    value: "6",
    change: "+1",
    icon: Users,
    bg: "bg-blue-50",
    border: "border-blue-200",
    color: "text-blue-600",
    trend: "up",
  },
  {
    title: "Active Roles",
    value: "5",
    change: "+0",
    icon: ShieldCheck,
    bg: "bg-green-50",
    border: "border-green-200",
    color: "text-green-600",
    trend: "up",
  },
  {
    title: "Inactive Roles",
    value: "1",
    change: "-1",
    icon: PauseCircle,
    bg: "bg-orange-50",
    border: "border-orange-200",
    color: "text-orange-500",
    trend: "down",
  },
  {
    title: "Total Users",
    value: "124",
    change: "+6",
    icon: KeyRound,
    bg: "bg-purple-50",
    border: "border-purple-200",
    color: "text-purple-600",
    trend: "up",
  },
];

const RoleStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const TrendIcon =
          stat.trend === "down" ? TrendingDown : TrendingUp;

        return (
          <div
            key={stat.title}
            className={`rounded-xl border ${stat.border} ${stat.bg} p-5 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <Icon className={`h-8 w-8 ${stat.color}`} />
              <TrendIcon
                className={`h-4 w-4 ${
                  stat.trend === "down"
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <div className="mt-1 flex items-center gap-3">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
              <span
                className={`text-sm font-semibold ${
                  stat.trend === "down"
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {stat.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RoleStats;
