
import React from "react";
import {
  Megaphone,
  CalendarDays,
  ArrowUpRight,
  Pin,
} from "lucide-react";
import { Link } from "react-router-dom";

const announcements = [
  {
    title: "Annual Company Celebration",
    description:
      "Join us for our annual company celebration and recognize our team's achievements.",
    date: "20 November 2026",
    category: "Company Event",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Updated Work From Home Policy",
    description:
      "Please review the updated remote work guidelines effective from next month.",
    date: "18 November 2026",
    category: "Policy Update",
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "November Payroll Schedule",
    description:
      "The November salary processing schedule and payment dates have been announced.",
    date: "15 November 2026",
    category: "Payroll",
    color: "bg-green-100 text-green-700",
  },
];

const Announcements: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Megaphone size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Announcements</h2>
        </div>

        <Link
          to="/admin/announcements"
          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          View All →
        </Link>
      </div>

      <div className="space-y-3">
        {announcements.map((announcement, index) => (
          <div
            key={announcement.title}
            className="rounded-lg border border-slate-100 p-3 transition hover:bg-slate-50"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                {index === 0 && (
                  <Pin size={15} className="text-blue-600" />
                )}
                <h3 className="text-sm font-semibold text-slate-800">
                  {announcement.title}
                </h3>
              </div>

              <ArrowUpRight
                size={17}
                className="shrink-0 text-slate-400"
              />
            </div>

            <p className="text-xs leading-4 text-slate-500">
              {announcement.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${announcement.color}`}>
                {announcement.category}
              </span>

              <span className="flex items-center gap-1 text-xs text-slate-400">
                <CalendarDays size={13} />
                {announcement.date}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcements;
