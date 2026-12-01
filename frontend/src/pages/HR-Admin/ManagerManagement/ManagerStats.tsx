
import React from "react";
import {
  Users,
  CheckCircle2,
  PauseCircle,
  UserRound,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Total Managers",
    value: "12",
    change: "+1%",
    icon: Users,
    color: "blue",
  },
  {
    title: "Active Managers",
    value: "10",
    change: "+0%",
    icon: CheckCircle2,
    color: "green",
  },
  {
    title: "On Leave",
    value: "2",
    change: "",
    icon: PauseCircle,
    color: "orange",
  },
  {
    title: "Total Teams",
    value: "24",
    change: "+2%",
    icon: UserRound,
    color: "purple",
  },
];

const colorStyles: Record<string, string> = {
  blue: "bg-blue-50 border-blue-100 text-blue-600",
  green: "bg-emerald-50 border-emerald-100 text-emerald-600",
  orange: "bg-orange-50 border-orange-100 text-orange-600",
  purple: "bg-purple-50 border-purple-100 text-purple-600",
};

const ManagerStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`relative overflow-hidden rounded-xl border p-5 ${colorStyles[stat.color]}`}
          >
            <div className="flex items-center justify-between">
              <Icon size={30} />
              {stat.change && (
                <span className="flex items-center gap-1 text-sm font-semibold text-emerald-600">
                  <TrendingUp size={15} />
                  {stat.change}
                </span>
              )}
            </div>

            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {stat.value}
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {stat.title}
            </p>

            <svg
              viewBox="0 0 140 45"
              className="absolute bottom-0 right-0 w-32 opacity-50"
              fill="none"
            >
              <path
                d="M0 40 C25 35 30 25 50 30 S85 5 100 15 S125 5 140 10"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export default ManagerStats;
