
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Droplet } from "lucide-react";

const departmentData = [
  { name: "Engineering", value: 92, color: "#2563eb" },
  { name: "Product", value: 88, color: "#f59e0b" },
  { name: "Design", value: 84, color: "#c026d3" },
  { name: "HR", value: 81, color: "#a855f7" },
  { name: "Others", value: 79, color: "#fbbf24" },
];

const EngagementByDepartment: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Droplet className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Engagement by Department
        </h2>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-56 w-full sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={departmentData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2}
              >
                {departmentData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-900">87%</span>
            <span className="text-sm text-slate-600">Overall</span>
          </div>
        </div>

        <div className="w-full space-y-4 sm:w-1/2">
          {departmentData.map((department) => (
            <div
              key={department.name}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: department.color }}
                />
                <span className="text-sm text-slate-700">
                  {department.name}
                </span>
              </div>

              <span className="text-sm font-bold text-slate-900">
                {department.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EngagementByDepartment;
