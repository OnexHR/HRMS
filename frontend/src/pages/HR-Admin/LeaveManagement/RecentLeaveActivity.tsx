import React from "react";
import { Activity } from "lucide-react";

const activities = [
  {
    employee: "Rahul Sharma",
    action: "Leave request approved",
    type: "Casual Leave",
    date: "Today, 10:30 AM",
    status: "Approved",
  },
  {
    employee: "Neha Gupta",
    action: "Leave request submitted",
    type: "Sick Leave",
    date: "Today, 09:45 AM",
    status: "Pending",
  },
  {
    employee: "Karan Patel",
    action: "Leave request rejected",
    type: "Earned Leave",
    date: "Yesterday, 04:15 PM",
    status: "Rejected",
  },
  {
    employee: "Sneha Kapoor",
    action: "Leave request approved",
    type: "Casual Leave",
    date: "Yesterday, 02:20 PM",
    status: "Approved",
  },
];

const RecentLeaveActivity: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Recent Leave Activity
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View All →
        </button>
      </div>

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={`${activity.employee}-${index}`}
            className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {activity.employee
                  .split(" ")
                  .map((word) => word[0])
                  .join("")}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {activity.employee}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {activity.action}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.type} · {activity.date}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                activity.status === "Approved"
                  ? "bg-green-100 text-green-700"
                  : activity.status === "Rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-orange-100 text-orange-700"
              }`}
            >
              {activity.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentLeaveActivity;