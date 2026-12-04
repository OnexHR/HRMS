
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

const totalCompensation = 1285000;
const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

const SalaryBreakdown: React.FC = () => {
  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Salary Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Monthly compensation mix
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col items-center gap-3 sm:flex-row sm:gap-4">
        <div className="relative h-60 w-full min-w-0 sm:h-64 sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={salaryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={72}
                outerRadius={104}
                paddingAngle={2}
                stroke="white"
                strokeWidth={2}
              >
                {salaryData.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              ₹{(totalCompensation / 100000).toFixed(2)}L
            </span>
            <span className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">
              Total payroll
            </span>
          </div>
        </div>

        <div className="w-full space-y-2.5 sm:w-1/2">
          {salaryData.map((item) => {
            const amount = Math.round(
              (totalCompensation * item.value) / 100,
            );

            return (
              <div
                key={item.name}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition hover:border-slate-200 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-sm font-medium text-slate-700">
                      {item.name}
                    </span>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-slate-900">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.value}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <span className="w-9 text-right text-xs font-semibold text-slate-500">
                    {item.value}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SalaryBreakdown;
