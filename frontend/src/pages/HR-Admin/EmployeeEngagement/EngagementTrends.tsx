
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";

const data = [
  { month: "Jan", engagement: 78, satisfaction: 71, rating: "4.0" },
  { month: "Feb", engagement: 80, satisfaction: 73, rating: "4.1" },
  { month: "Mar", engagement: 82, satisfaction: 76, rating: "4.2" },
  { month: "Apr", engagement: 85, satisfaction: 78, rating: "4.3" },
  { month: "May", engagement: 86, satisfaction: 79, rating: "4.3" },
  { month: "Jun", engagement: 87, satisfaction: 80, rating: "4.4" },
];

const EngagementTrends: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Engagement Trends
          </h2>
        </div>

        <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500">
          <option>Last 6 Months</option>
          <option>Last 3 Months</option>
          <option>Last 12 Months</option>
        </select>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" tick={{ fill: "#334155", fontSize: 12 }} />
            <YAxis
              domain={[60, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: "#334155", fontSize: 12 }}
            />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="engagement"
              name="Engagement Score"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="satisfaction"
              name="Satisfaction Score"
              stroke="#a855f7"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EngagementTrends;
