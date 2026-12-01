import React, { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const AttendanceCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 5, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const getStatus = (day: number) => {
    if ([2, 5, 9, 12, 16, 19, 23, 26].includes(day)) return "present";
    if ([4, 11, 18, 25].includes(day)) return "absent";
    if ([6, 13, 20, 27].includes(day)) return "leave";
    return "none";
  };

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Attendance Calendar
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={previousMonth} className="rounded-lg border p-2 hover:bg-slate-100">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-28 text-center text-sm font-semibold text-slate-800">
            {currentDate.toLocaleString("en-US", { month: "long", year: "numeric" })}
          </span>
          <button onClick={nextMonth} className="rounded-lg border p-2 hover:bg-slate-100">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-xs">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Present
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Absent
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Leave
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-2 text-xs font-semibold text-slate-500">
            {day}
          </div>
        ))}

        {days.map((day, index) => {
          const status = day ? getStatus(day) : "none";

          return (
            <div
              key={index}
              className={`flex min-h-10 items-center justify-center rounded-lg text-sm ${
                !day
                  ? ""
                  : status === "present"
                    ? "bg-green-100 font-semibold text-green-700"
                    : status === "absent"
                      ? "bg-red-100 font-semibold text-red-700"
                      : status === "leave"
                        ? "bg-purple-100 font-semibold text-purple-700"
                        : "bg-slate-50 text-slate-700"
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AttendanceCalendar;