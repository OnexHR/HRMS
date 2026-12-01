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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Lightbulb className="h-6 w-6 text-orange-500" />
        <h2 className="text-lg font-bold text-slate-900">
          Attendance Insights
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {insights.map((insight) => (
          <div
            key={insight.title}
            className="rounded-lg border border-slate-100 bg-slate-50 p-4"
          >
            <p className="text-sm font-medium text-slate-600">
              {insight.title}
            </p>

            <div className="mt-2 flex items-center justify-between gap-2">
              <h3 className="text-2xl font-bold text-slate-900">
                {insight.value}
              </h3>

              <span
                className={`flex items-center gap-1 text-xs font-semibold ${
                  insight.positive ? "text-green-600" : "text-red-600"
                }`}
              >
                {insight.positive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                {insight.trend}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              {insight.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceInsights;