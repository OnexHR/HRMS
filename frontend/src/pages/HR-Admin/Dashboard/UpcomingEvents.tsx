
import React from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";

const events = [
  {
    title: "Monthly Town Hall",
    date: "24 November 2026",
    time: "10:00 AM - 11:30 AM",
    location: "Conference Hall",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Leadership Workshop",
    date: "26 November 2026",
    time: "02:00 PM - 04:00 PM",
    location: "Meeting Room A",
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Employee Birthday Celebration",
    date: "28 November 2026",
    time: "04:00 PM - 05:00 PM",
    location: "Cafeteria",
    color: "bg-orange-100 text-orange-700",
  },
];

const UpcomingEvents: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Upcoming Events</h2>
        </div>

        <button className="text-sm font-semibold text-blue-600">
          View All →
        </button>
      </div>

      <div className="space-y-2">
        {events.map((event) => (
          <div
            key={event.title}
            className="flex gap-2.5 rounded-xl border border-blue-100 p-2.5"
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${event.color}`}>
              <CalendarDays size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-800">
                {event.title}
              </h3>

              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays size={12} />
                {event.date}
              </p>

              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <Clock size={12} />
                {event.time}
              </p>

              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <MapPin size={12} />
                {event.location}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEvents;
