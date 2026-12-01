
import React from "react";
import { BarChart3 } from "lucide-react";

const TeamOverview: React.FC = () => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const values = [11, 15, 16, 14, 17, 18];

  const points = values
    .map((value, index) => `${45 + index * 65},${175 - value * 8}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Team Overview</h2>
        </div>

        <select className="rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none">
          <option>Last 6 Months</option>
          <option>Last 3 Months</option>
          <option>This Year</option>
        </select>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 400 230"
          className="w-full"
          role="img"
          aria-label="Monthly team size overview"
        >
          {[0, 5, 10, 15, 20].map((value) => {
            const y = 175 - value * 8;

            return (
              <g key={value}>
                <line
                  x1="40"
                  y1={y}
                  x2="390"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text
                  x="30"
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                >
                  {value}
                </text>
              </g>
            );
          })}

          <polyline
            points={points}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {values.map((value, index) => (
            <circle
              key={months[index]}
              cx={45 + index * 65}
              cy={175 - value * 8}
              r="4.5"
              fill="#2563eb"
              stroke="white"
              strokeWidth="2"
            />
          ))}

          {months.map((month, index) => (
            <text
              key={month}
              x={45 + index * 65}
              y="205"
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              {month}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default TeamOverview;
