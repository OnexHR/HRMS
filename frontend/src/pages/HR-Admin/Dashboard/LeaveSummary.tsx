
import React from "react";
import { CalendarDays } from "lucide-react";

const LeaveSummary: React.FC = () => {
  const leaves = [
    { name: "Casual Leave", count: 8, color: "#3b82f6" },
    { name: "Sick Leave", count: 7, color: "#a78bfa" },
    { name: "Earned Leave", count: 9, color: "#f59e0b" },
  ];

  const total = leaves.reduce((sum, leave) => sum + leave.count, 0);

  let currentAngle = 0;

  const segments = leaves.map((leave) => {
    const startAngle = currentAngle;
    const angle = (leave.count / total) * 360;
    currentAngle += angle;

    return `${leave.color} ${startAngle}deg ${currentAngle}deg`;
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="text-blue-600" size={23} />
          <h2 className="font-bold text-blue-950">Leave Summary</h2>
        </div>

        <button className="text-sm font-semibold text-blue-600">
          View All →
        </button>
      </div>

      <div className="flex flex-col items-center justify-center gap-7 sm:flex-row">
        <div
          className="relative flex h-48 w-48 shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${segments.join(", ")})`,
          }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-3xl font-bold text-blue-950">
              {total}
            </span>
            <span className="text-sm font-semibold text-slate-600">
              Total Leaves
            </span>
          </div>
        </div>

        <div className="w-full space-y-5 sm:w-auto">
          {leaves.map((leave) => (
            <div
              key={leave.name}
              className="flex min-w-40 items-center justify-between gap-5"
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: leave.color }}
                />
                <span className="text-sm text-slate-600">
                  {leave.name}
                </span>
              </div>

              <span className="text-sm font-bold text-slate-800">
                {leave.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LeaveSummary;
