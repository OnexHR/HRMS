import React from "react";
import { LogOut } from "lucide-react";

const requests = [
  {
    name: "Amit Sharma",
    department: "Engineering",
    lastDate: "Jun 15, 2025",
    reason: "Personal",
    status: "Pending",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Neha Verma",
    department: "Marketing",
    lastDate: "Jun 18, 2025",
    reason: "Career Growth",
    status: "In Progress",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Karan Patel",
    department: "Finance",
    lastDate: "Jun 20, 2025",
    reason: "Relocation",
    status: "Completed",
    color: "bg-green-100 text-green-700",
  },
  {
    name: "Priya Singh",
    department: "HR",
    lastDate: "Jun 25, 2025",
    reason: "Personal",
    status: "Pending",
    color: "bg-orange-100 text-orange-700",
  },
];

const RecentOffboardingRequests: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <LogOut className="h-6 w-6 text-purple-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Recent Offboarding Requests
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-purple-50 text-slate-800">
            <tr>
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Employee</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Last Working Day</th>
              <th className="px-5 py-3">Reason</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {requests.map((request, index) => (
              <tr key={request.name} className="hover:bg-slate-50">
                <td className="px-5 py-4">{index + 1}</td>
                <td className="px-5 py-4 font-semibold text-slate-900">
                  {request.name}
                </td>
                <td className="px-5 py-4">{request.department}</td>
                <td className="px-5 py-4">{request.lastDate}</td>
                <td className="px-5 py-4">{request.reason}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${request.color}`}
                  >
                    {request.status}
                  </span>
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
          ›
        </button>
      </div>
    </div>
  );
};

export default RecentOffboardingRequests;