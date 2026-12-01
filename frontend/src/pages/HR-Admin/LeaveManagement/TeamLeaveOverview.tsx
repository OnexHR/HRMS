import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Users } from "lucide-react";

const data = [
  { name: "Present", value: 252, color: "#16a34a" },
  { name: "On Leave", value: 8, color: "#f59e0b" },
];

const upcomingLeaves = [
  { name: "Rohan Mehta", department: "Engineering", date: "Jun 20, 2025", type: "Sick Leave" },
  { name: "Priya Das", department: "HR", date: "Jun 22, 2025", type: "Casual Leave" },
  { name: "Arjun Singh", department: "Finance", date: "Jun 24, 2025", type: "Earned Leave" },
];

const TeamLeaveOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Users className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Team Leave Overview
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">
            Today's Team Status
          </h3>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-4 text-xs">
            {data.map((item) => (
              <span key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-700">
            Upcoming Leaves
          </h3>

          <div className="space-y-3">
            {upcomingLeaves.map((leave) => (
              <div
                key={leave.name}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {leave.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {leave.department} · {leave.type}
                </p>
                <p className="mt-1 text-xs font-medium text-blue-700">
                  {leave.date}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamLeaveOverview;