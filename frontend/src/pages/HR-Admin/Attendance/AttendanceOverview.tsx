import React from "react";
import { BarChart3 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const data = [
  { month: "Jan", present: 240, absent: 20, leave: 18 },
  { month: "Feb", present: 245, absent: 15, leave: 20 },
  { month: "Mar", present: 250, absent: 12, leave: 16 },
  { month: "Apr", present: 247, absent: 14, leave: 17 },
  { month: "May", present: 249, absent: 13, leave: 19 },
  { month: "Jun", present: 248, absent: 12, leave: 18 },
];

const AttendanceOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Attendance Overview
          </h2>
        </div>

        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500">
          <option>Last 6 Months</option>
          <option>Last 3 Months</option>
          <option>This Year</option>
        </select>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={3}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis domain={[0, 250]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="present" name="Present" fill="#2878f0" radius={[4, 4, 0, 0]} />
            <Bar dataKey="absent" name="Absent" fill="#f0445e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="leave" name="Leave" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AttendanceOverview;