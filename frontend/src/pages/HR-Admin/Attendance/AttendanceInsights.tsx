import React from "react";
import { TrendingUp, TrendingDown, Lightbulb } from "lucide-react";

const insights = [
  {
    title: "Attendance Rate",
    value: "95.4%",
    description: "Overall attendance rate this month",
    trend: "+2.4%",
    positive: true,
  },
  {
    title: "Average Working Hours",
    value: "8.6 hrs",
    description: "Average daily working hours",
    trend: "+0.3 hrs",
    positive: true,
  },
  {
    title: "Late Arrivals",
    value: "22",
    description: "Employees arrived late today",
    trend: "-5%",
    positive: true,
  },
];

const AttendanceInsights: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm xl:min-h-0 xl:flex-1">
      <div className="mb-3 flex items-center gap-2.5">
        <Lightbulb className="h-5 w-5 text-orange-500" />
        <h2 className="text-base font-bold text-slate-900">
          Attendance Insights
        </h2>
      </div>

      <div className="space-y-1.5">
        {insights.map((insight) => (
          <div
            key={insight.title}
            className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-700">{insight.title}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-500">
                {insight.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {insight.value}
              </h3>
              <span
                className={`flex items-center gap-0.5 text-[10px] font-semibold ${
                  insight.positive ? "text-green-600" : "text-red-600"
                }`}
              >
                {insight.positive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {insight.trend}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceInsights;