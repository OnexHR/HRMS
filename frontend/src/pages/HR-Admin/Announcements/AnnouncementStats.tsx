
import React from "react";
import {
  Megaphone,
  Eye,
  Users,
  Clock,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

const stats = [
  {
    title: "Total Announcements",
    value: "24",
    change: "+12%",
    icon: Megaphone,
    bg: "bg-blue-50",
    border: "border-blue-200",
    color: "text-blue-600",
  },
  {
    title: "Total Views",
    value: "8.5K",
    change: "+18%",
    icon: Eye,
    bg: "bg-green-50",
    border: "border-green-200",
    color: "text-green-600",
  },
  {
    title: "Active Announcements",
    value: "3",
    icon: Users,
    bg: "bg-purple-50",
    border: "border-purple-200",
    color: "text-purple-600",
  },
  {
    title: "Scheduled",
    value: "2",
    icon: Clock,
    bg: "bg-orange-50",
    border: "border-orange-200",
    color: "text-orange-500",
  },
];

const AnnouncementStats: React.FC = () => {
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
              <Icon className={`h-8 w-8 ${stat.color}`} />
              {stat.change ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <CalendarDays className={`h-5 w-5 ${stat.color}`} />
              )}
            </div>

            <p className="mt-3 text-sm font-medium text-slate-700">
              {stat.title}
            </p>

            <div className="mt-1 flex items-center gap-3">
              <h3 className="text-3xl font-bold text-slate-900">
                {stat.value}
              </h3>
              {stat.change && (
                <span className="text-sm font-semibold text-green-600">
                  ↑ {stat.change}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AnnouncementStats;
