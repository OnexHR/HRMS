import React from "react";
import { CalendarDays } from "lucide-react";

const Calendar: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F8FC] p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1D4ED8] shadow-sm">
          <CalendarDays size={25} strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[#10284A]">My Calendar</h1>
          <p className="mt-1 text-sm text-gray-500">
            View your meetings and scheduled activities.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-[20px] font-extrabold text-[#14226B]">
          September 2026
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          Calendar events will appear here.
        </p>
      </div>
    </div>
  );
};

export default Calendar;