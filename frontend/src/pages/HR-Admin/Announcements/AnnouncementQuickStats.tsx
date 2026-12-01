
import React from "react";
import { BarChart3, Eye } from "lucide-react";

const quickStats = [
  {
    label: "Most Viewed",
    title: "Welcome to TechNova!",
    views: "2.4K views",
  },
  {
    label: "Recent Post",
    title: "New Attendance Policy",
    views: "1.2K views",
  },
];

const AnnouncementQuickStats: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <BarChart3 className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Quick Stats
        </h2>
      </div>

      <div className="divide-y divide-slate-100">
        {quickStats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">
                {stat.label}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {stat.title}
              </p>
            </div>

            <span className="flex shrink-0 items-center gap-1 rounded-lg bg-blue-50 px-2 py-1.5 text-xs font-semibold text-blue-700">
              <Eye size={14} />
              {stat.views}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnnouncementQuickStats;
