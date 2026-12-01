import React from "react";
import { CalendarDays, Clock, Plane, AlarmClock } from "lucide-react";

const stats = [
  {
    title: "Present Today",
    value: "248",
    total: "/ 260",
    change: "95.4%",
    icon: CalendarDays,
    bg: "bg-blue-50",
    color: "text-blue-600",
    changeColor: "text-green-600",
  },
  {
    title: "Absent Today",
    value: "12",
    total: "",
    change: "4.6%",
    icon: Clock,
    bg: "bg-green-50",
    color: "text-green-600",
    changeColor: "text-red-500",
  },
  {
    title: "On Leave",
    value: "18",
    total: "",
    change: "6.9%",
    icon: Plane,
    bg: "bg-purple-50",
    color: "text-purple-600",
    changeColor: "text-purple-600",
  },
  {
    title: "Late Today",
    value: "22",
    total: "",
    change: "8.5%",
    icon: AlarmClock,
    bg: "bg-orange-50",
    color: "text-orange-500",
    changeColor: "text-orange-600",
  },
];

const AttendanceStats: React.FC = () => {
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

            <div className="mt-1 flex items-center gap-2">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
              {stat.total && (
                <span className="text-sm text-slate-600">{stat.total}</span>
              )}
              <span className={`ml-auto text-xs font-semibold ${stat.changeColor}`}>
                {stat.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AttendanceStats;