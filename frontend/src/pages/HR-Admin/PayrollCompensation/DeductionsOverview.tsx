
import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const monthlyDeductionData = [
  {
    month: "January 2025",
    deductions: [
      { name: "PF", amount: 108000 },
      { name: "ESI", amount: 86000 },
      { name: "TDS", amount: 68000 },
      { name: "PT", amount: 55000 },
      { name: "Other", amount: 36000 },
    ],
  },
  {
    month: "February 2025",
    deductions: [
      { name: "PF", amount: 112000 },
      { name: "ESI", amount: 88000 },
      { name: "TDS", amount: 70000 },
      { name: "PT", amount: 56000 },
      { name: "Other", amount: 37000 },
    ],
  },
  {
    month: "March 2025",
    deductions: [
      { name: "PF", amount: 115000 },
      { name: "ESI", amount: 90000 },
      { name: "TDS", amount: 71000 },
      { name: "PT", amount: 57000 },
      { name: "Other", amount: 38000 },
    ],
  },
  {
    month: "April 2025",
    deductions: [
      { name: "PF", amount: 117000 },
      { name: "ESI", amount: 92000 },
      { name: "TDS", amount: 73000 },
      { name: "PT", amount: 58000 },
      { name: "Other", amount: 39000 },
    ],
  },
  {
    month: "May 2025",
    deductions: [
      { name: "PF", amount: 118000 },
      { name: "ESI", amount: 93000 },
      { name: "TDS", amount: 74000 },
      { name: "PT", amount: 59000 },
      { name: "Other", amount: 39500 },
    ],
  },
  {
    month: "June 2025",
    deductions: [
      { name: "PF", amount: 120000 },
      { name: "ESI", amount: 95000 },
      { name: "TDS", amount: 75000 },
      { name: "PT", amount: 60000 },
      { name: "Other", amount: 40000 },
    ],
  },
];

const DeductionsOverview: React.FC = () => {
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(
    monthlyDeductionData.length - 1,
  );
  const selectedMonth = monthlyDeductionData[selectedMonthIndex];

  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900">Deductions Overview</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Monthly statutory and other deductions
            </p>
          </div>
        </div>

        <div
          aria-label="Select deduction month"
          className="flex shrink-0 items-center gap-1 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-1.5 shadow-inner"
        >
          <button
            type="button"
            aria-label="Previous month"
            disabled={selectedMonthIndex === 0}
            onClick={() =>
              setSelectedMonthIndex((index) => Math.max(0, index - 1))
            }
            className="grid h-9 w-9 place-items-center rounded-xl border border-blue-100 bg-white text-blue-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
          </button>
          <div
            aria-live="polite"
            className="flex min-w-[7rem] items-center justify-center gap-2 px-1.5 text-center sm:min-w-[7.5rem]"
          >
            <CalendarDays size={16} className="shrink-0 text-blue-600" />
            <span className="text-sm font-bold text-[#14226B]">
              {selectedMonth.month}
            </span>
          </div>
          <button
            type="button"
            aria-label="Next month"
            disabled={selectedMonthIndex === monthlyDeductionData.length - 1}
            onClick={() =>
              setSelectedMonthIndex((index) =>
                Math.min(monthlyDeductionData.length - 1, index + 1),
              )
            }
            className="grid h-9 w-9 place-items-center rounded-xl border border-blue-100 bg-white text-blue-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={selectedMonth.deductions}
            margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fill: "#334155", fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(value) =>
                value >= 100000
                  ? `${(value / 100000).toFixed(1)}L`
                  : `${value / 1000}k`
              }
              tick={{ fill: "#334155", fontSize: 12 }}
            />
            <Tooltip
              formatter={(value) =>
                `₹${Number(value).toLocaleString("en-IN")}`
              }
            />
            <Bar
              dataKey="amount"
              name="Deduction Amount"
              fill="#2563eb"
              radius={[6, 6, 0, 0]}
              barSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DeductionsOverview;
