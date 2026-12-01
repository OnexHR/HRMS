
import React from "react";
import { CalendarClock, Clock, Users, MoreVertical } from "lucide-react";

const scheduledItems = [
  {
    title: "Quarterly Performance Review",
    date: "June 25, 2025",
    time: "10:00 AM",
    audience: "All Employees",
    category: "HR",
  },
  {
    title: "Company Annual Day Celebration",
    date: "June 28, 2025",
    time: "02:00 PM",
    audience: "All Employees",
    category: "Events",
  },
];

const ScheduledAnnouncements: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <CalendarClock className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Scheduled Announcements
        </h2>
      </div>

      <div className="space-y-3">
        {scheduledItems.map((item) => (
          <div
            key={item.title}
            className="rounded-lg border border-slate-100 p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  {item.title}
                </h3>
                <span className="mt-2 inline-block rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                  {item.category}
                </span>
              </div>

              <button
                type="button"
                aria-label={`More options for ${item.title}`}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100"
              >
                <MoreVertical size={18} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <CalendarClock size={14} />
                {item.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {item.time}
              </span>
              <span className="flex items-center gap-1">
                <Users size={14} />
                {item.audience}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduledAnnouncements;
