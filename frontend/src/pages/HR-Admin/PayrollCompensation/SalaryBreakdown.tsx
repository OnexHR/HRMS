
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ShieldCheck } from "lucide-react";

const salaryData = [
  { name: "Basic Salary", value: 60, color: "#2563eb" },
  { name: "Allowances", value: 20, color: "#a855f7" },
  { name: "Deductions", value: 12, color: "#f59e0b" },
  { name: "Bonuses", value: 8, color: "#10b981" },
];

const SalaryBreakdown: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <ShieldCheck className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Salary Breakdown
        </h2>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-56 w-full sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={salaryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2}
              >
                {salaryData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-900">₹12.85L</span>
            <span className="text-sm text-slate-600">Total</span>
          </div>
        </div>

        <div className="w-full space-y-5 sm:w-1/2">
          {salaryData.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-slate-700">{item.name}</span>
              </div>

              <span className="text-sm font-bold text-slate-900">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SalaryBreakdown;
