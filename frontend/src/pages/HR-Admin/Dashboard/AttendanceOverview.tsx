
import React from "react";
import { BarChart3 } from "lucide-react";

const AttendanceOverview: React.FC = () => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const present = [100, 118, 108, 92, 118, 128, 132];
  const absent = [38, 42, 49, 43, 52, 50, 48];

  const points = (values: number[]) =>
    values
      .map((value, index) => `${48 + index * 48},${180 - value}`)
      .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="text-blue-600" size={23} />
          <h2 className="font-bold text-blue-950">Attendance Overview</h2>
        </div>

        <button className="text-sm font-semibold text-blue-600">
          View Details →
        </button>
      </div>

      <div className="mb-4 flex justify-end gap-5 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          Present
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
          Absent
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 400 230"
          className="w-full"
          role="img"
          aria-label="Weekly attendance chart"
        >
          {[0, 50, 100, 150].map((value) => {
            const y = 180 - value;

            return (
              <g key={value}>
                <line
                  x1="42"
                  y1={y}
                  x2="390"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text
                  x="30"
                  y={y + 4}
                  fontSize="11"
                  textAnchor="end"
                  fill="#64748b"
                >
                  {value}
                </text>
              </g>
            );
          })}

          <polyline
            points={points(present)}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={points(absent)}
            fill="none"
            stroke="#a78bfa"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {present.map((value, index) => (
            <circle
              key={`present-${index}`}
              cx={48 + index * 48}
              cy={180 - value}
              r="4.5"
              fill="#3b82f6"
            />
          ))}

          {absent.map((value, index) => (
            <circle
              key={`absent-${index}`}
              cx={48 + index * 48}
              cy={180 - value}
              r="4.5"
              fill="#a78bfa"
            />
          ))}

          {days.map((day, index) => (
            <text
              key={day}
              x={48 + index * 48}
              y="205"
              fontSize="11"
              textAnchor="middle"
              fill="#64748b"
            >
              {day}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default AttendanceOverview;
