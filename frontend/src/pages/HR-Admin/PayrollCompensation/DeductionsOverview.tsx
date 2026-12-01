
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ShieldCheck, ArrowRight } from "lucide-react";

const deductionData = [
  { name: "PF", amount: 120000 },
  { name: "ESI", amount: 95000 },
  { name: "TDS", amount: 75000 },
  { name: "PT", amount: 60000 },
  { name: "Other", amount: 40000 },
];

const DeductionsOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Deductions Overview
          </h2>
        </div>

        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View Details <ArrowRight size={17} />
        </button>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={deductionData}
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
