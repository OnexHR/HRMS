
import React from "react";
import { BarChart3, Eye } from "lucide-react";

const quickStats = [
  {
    label: "Most Viewed",
    title: "Welcome to TechNova!",
    detail: "Top performer this month",
    views: "2.4K views",
  },
  {
    label: "Recent Post",
    title: "New Attendance Policy",
    detail: "Recently shared with all employees",
    views: "1.2K views",
  },
  {
    label: "Most Discussed",
    title: "Open Enrollment Reminder",
    detail: "Benefits update · strong engagement",
    views: "980 views",
  },
  {
    label: "Latest Update",
    title: "Security Awareness Training",
    detail: "Training update · viewed by employees",
    views: "1.4K views",
  },
  {
    label: "Popular Event",
    title: "Monthly Team Celebration",
    detail: "Company event · high readership",
    views: "850 views",
  },
  {
    label: "Staff Favorite",
    title: "New Learning Resources",
    detail: "Learning update · frequently viewed",
    views: "1.1K views",
  },
];

const AnnouncementQuickStats: React.FC = () => {
  return (
    <div className="flex h-[406px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex shrink-0 items-center gap-3">
        <BarChart3 className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Quick Stats
        </h2>
      </div>

      <div
        role="region"
        aria-label="Announcement quick stats"
        tabIndex={0}
        className="announcement-list-scroll min-h-0 flex-1 divide-y divide-slate-100"
      >
        {quickStats.map((stat) => (
          <div
            key={stat.label}
            className="flex h-[84px] shrink-0 items-center justify-between gap-3 px-1"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">
                {stat.label}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-800">
                {stat.title}
              </p>
              <p className="mt-1 truncate text-xs text-slate-500">
                {stat.detail}
              </p>
            </div>

            <span className="flex shrink-0 items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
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
