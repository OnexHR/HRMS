import React from "react";
import { Clock } from "lucide-react";

const activities = [
  {
    name: "Rohan Mehta",
    department: "Engineering",
    joiningDate: "Jun 10, 2025",
    status: "In Progress",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Priya Das",
    department: "Product",
    joiningDate: "Jun 12, 2025",
    status: "Scheduled",
    color: "bg-purple-100 text-purple-700",
  },
  {
    name: "Arjun Singh",
    department: "Design",
    joiningDate: "Jun 15, 2025",
    status: "Pending Docs",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Sneha Roy",
    department: "HR",
    joiningDate: "Jun 18, 2025",
    status: "Offer Accepted",
    color: "bg-green-100 text-green-700",
  },
  {
    name: "Rahul Mehta",
    department: "Engineering",
    joiningDate: "Jun 20, 2025",
    status: "In Progress",
    color: "bg-blue-100 text-blue-700",
  },
];

const RecentOnboardingActivities: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Recent Onboarding Activities
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-blue-50 text-slate-800">
            <tr>
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Employee Name</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Joining Date</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {activities.map((activity, index) => (
              <tr key={activity.name} className="hover:bg-slate-50">
                <td className="px-5 py-3">{index + 1}</td>
                <td className="px-5 py-3 font-semibold text-slate-900">
                  {activity.name}
                </td>
                <td className="px-5 py-3">{activity.department}</td>
                <td className="px-5 py-3">{activity.joiningDate}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${activity.color}`}
                  >
                    {activity.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <button className="rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">
                    View⌄
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600">
          ‹
        </button>
        <button className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white">
          1
        </button>
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600">
          2
        </button>
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600">
          3
        </button>
        <button className="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-600">
          ›
        </button>
      </div>
    </div>
  );
};

export default RecentOnboardingActivities;