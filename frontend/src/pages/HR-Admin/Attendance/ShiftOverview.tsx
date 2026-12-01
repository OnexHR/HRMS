import React from "react";
import { Clock } from "lucide-react";

const shifts = [
  {
    name: "Morning Shift",
    time: "09:00 AM – 05:00 PM",
    color: "bg-blue-600",
  },
  {
    name: "Evening Shift",
    time: "01:00 PM – 09:00 PM",
    color: "bg-purple-500",
  },
  {
    name: "General Shift",
    time: "10:00 AM – 06:00 PM",
    color: "bg-green-500",
  },
];

const ShiftOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Clock className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Shift Overview
        </h2>
      </div>

      <div className="space-y-4">
        {shifts.map((shift) => (
          <div
            key={shift.name}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${shift.color}`} />
              <span className="text-sm font-semibold text-slate-800">
                {shift.name}
              </span>
            </div>

            <span className="text-sm font-medium text-slate-600">
              {shift.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShiftOverview;