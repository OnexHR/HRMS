import React from "react";
import { AlarmClock } from "lucide-react";

const lateEmployees = [
  {
    name: "Priya Verma",
    department: "Human Resources",
    checkIn: "09:25 AM",
    delay: "25 min",
  },
  {
    name: "Karan Mehta",
    department: "Engineering",
    checkIn: "09:10 AM",
    delay: "10 min",
  },
  {
    name: "Aarav Singh",
    department: "Finance",
    checkIn: "09:18 AM",
    delay: "18 min",
  },
  {
    name: "Sneha Kapoor",
    department: "Marketing",
    checkIn: "09:35 AM",
    delay: "35 min",
  },
];

const LateArrivals: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <AlarmClock className="h-6 w-6 text-orange-500" />
          <h2 className="text-lg font-bold text-slate-900">
            Late Arrivals
          </h2>
        </div>

        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
          {lateEmployees.length} Employees
        </span>
      </div>

      <div className="space-y-3 px-5 pb-5">
        {lateEmployees.map((employee) => (
          <div
            key={employee.name}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {employee.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {employee.department}
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm font-medium text-slate-700">
                {employee.checkIn}
              </p>
              <p className="mt-1 text-xs font-semibold text-red-600">
                {employee.delay} late
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 p-4 text-right">
        <button className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View All →
        </button>
      </div>
    </div>
  );
};

export default LateArrivals;