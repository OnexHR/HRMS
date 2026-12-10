import React from "react";
import { BarChart3 } from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", present: 240, absent: 20, leave: 18, overtime: 8 },
  { month: "Feb", present: 245, absent: 15, leave: 20, overtime: 7 },
  { month: "Mar", present: 250, absent: 12, leave: 16, overtime: 11 },
  { month: "Apr", present: 247, absent: 14, leave: 17, overtime: 9 },
  { month: "May", present: 249, absent: 13, leave: 19, overtime: 10 },
  { month: "Jun", present: 248, absent: 12, leave: 18, overtime: 8 },
  { month: "Jul", present: 252, absent: 14, leave: 17, overtime: 9 },
  { month: "Aug", present: 251, absent: 16, leave: 20, overtime: 12 },
  { month: "Sep", present: 246, absent: 13, leave: 18, overtime: 7 },
  { month: "Oct", present: 253, absent: 11, leave: 16, overtime: 10 },
  { month: "Nov", present: 248, absent: 12, leave: 18, overtime: 8 },
  { month: "Dec", present: 250, absent: 14, leave: 19, overtime: 9 },
];

type Range = "Last 6 Months" | "Last 3 Months" | "This Year";
const ranges: { value: Range; label: string }[] = [
  { value: "Last 6 Months", label: "Last 6 Months" },
  { value: "Last 3 Months", label: "Last 3 Months" },
  { value: "This Year", label: "This Year" },
];
const legendItems = [
  { label: "Present", color: "#3B82F6" },
  { label: "Absent", color: "#A78BFA" },
  { label: "Leave", color: "#10C267" },
  { label: "Overtime", color: "#F59E0B" },
];

const AttendanceOverview: React.FC = () => {
  const [range, setRange] = React.useState<Range>("This Year");
  const currentMonth = new Date().getMonth();
  const monthsToShow = range === "Last 3 Months" ? 3 : 6;
  const firstMonth = currentMonth - monthsToShow + 1;
  const visibleData =
    range === "This Year"
      ? data
      : Array.from(
          { length: monthsToShow },
          (_, index) => data[(firstMonth + index + 12) % 12],
        );

  return (
    <div className="rounded-2xl border border-[#DCE6FF] bg-white p-5 shadow-[0_12px_30px_rgba(37,70,170,0.10)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-6 w-6 text-[#2878F0]" />
          <h2 className="text-lg font-bold text-blue-950 sm:text-xl">
            Attendance Overview
          </h2>
        </div>

        <div className="w-full sm:w-56">
          <StyledSelect
            value={range}
            options={ranges}
            onChange={(selectedValue) => {
              const selectedRange = ranges.find((option) => option.value === selectedValue);
              if (selectedRange) setRange(selectedRange.value);
            }}
            ariaLabel="Attendance chart date range"
          />
        </div>
      </div>

      <div className="h-64 w-full rounded-xl bg-gradient-to-b from-[#F8FAFF] to-white pt-2 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={visibleData} barGap={3} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#D8DEEA" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={{ stroke: "#94A3B8" }}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 13 }}
              dy={8}
            />
            <YAxis
              domain={[0, 260]}
              ticks={[0, 65, 130, 195, 260]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 13 }}
              width={42}
            />
            <Tooltip
              contentStyle={{
                border: "1px solid #DCE6FF",
                borderRadius: 12,
                boxShadow: "0 8px 24px rgba(37,70,170,0.12)",
              }}
              cursor={{ fill: "#EEF3FF" }}
            />
            <Bar dataKey="present" name="Present" fill="#3B82F6" radius={[5, 5, 0, 0]} />
            <Bar dataKey="absent" name="Absent" fill="#A78BFA" radius={[5, 5, 0, 0]} />
            <Bar dataKey="leave" name="Leave" fill="#10C267" radius={[5, 5, 0, 0]} />
            <Bar dataKey="overtime" name="Overtime" fill="#F59E0B" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 pt-5 text-sm text-slate-600">
        {legendItems.map(({ label, color }) => (
          <span key={label} className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default AttendanceOverview;