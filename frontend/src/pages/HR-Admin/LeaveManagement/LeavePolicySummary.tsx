import React from "react";
import { BookOpen, CalendarDays } from "lucide-react";

const policies = [
  {
    name: "Casual Leave",
    days: "12 days / year",
    used: 7,
    total: 12,
    color: "bg-blue-500",
  },
  {
    name: "Sick Leave",
    days: "10 days / year",
    used: 4,
    total: 10,
    color: "bg-green-500",
  },
  {
    name: "Earned Leave",
    days: "15 days / year",
    used: 9,
    total: 15,
    color: "bg-purple-500",
  },
  {
    name: "Maternity Leave",
    days: "As per policy",
    used: 0,
    total: 0,
    color: "bg-orange-500",
  },
];

const LeavePolicySummary: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Leave Policy Summary
        </h2>
      </div>

      <div className="space-y-5">
        {policies.map((policy) => (
          <div key={policy.name}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {policy.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {policy.days}
                </p>
              </div>

              {policy.total > 0 && (
                <span className="text-xs font-medium text-slate-600">
                  {policy.used}/{policy.total} used
                </span>
              )}
            </div>

            {policy.total > 0 ? (
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${policy.color}`}
                  style={{
                    width: `${(policy.used / policy.total) * 100}%`,
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays className="h-4 w-4" />
                Refer to company leave policy
              </div>
            )}
          </div>
        ))}
      </div>

      <button className="mt-6 w-full rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100">
        View Full Leave Policy
      </button>
    </div>
  );
};

export default LeavePolicySummary;