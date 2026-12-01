import React from "react";
import { Users, Eye } from "lucide-react";

const requests = [
  { name: "Aarav Sharma", department: "Engineering", type: "Casual Leave", dates: "Jun 20 – Jun 21, 2025", days: 2, status: "Pending" },
  { name: "Neha Gupta", department: "Marketing", type: "Sick Leave", dates: "Jun 22, 2025", days: 1, status: "Approved" },
  { name: "Karan Patel", department: "Finance", type: "Earned Leave", dates: "Jun 24 – Jun 26, 2025", days: 3, status: "Pending" },
  { name: "Sneha Kapoor", department: "HR", type: "Casual Leave", dates: "Jun 27, 2025", days: 1, status: "Rejected" },
];

const EmployeeLeaveRequests: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Leave Requests
          </h2>
        </div>
        <button className="text-sm font-semibold text-blue-700">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Employee Name</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Leave Type</th>
              <th className="px-4 py-3">From - To</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((request, index) => (
              <tr key={request.name} className="hover:bg-slate-50">
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{request.name}</td>
                <td className="px-4 py-3">{request.department}</td>
                <td className="px-4 py-3">{request.type}</td>
                <td className="px-4 py-3">{request.dates}</td>
                <td className="px-4 py-3">{request.days}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    request.status === "Approved"
                      ? "bg-green-100 text-green-700"
                      : request.status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-orange-100 text-orange-700"
                  }`}>
                    {request.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button className="rounded-lg border border-slate-300 p-2 text-blue-600 hover:bg-blue-50">
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeLeaveRequests;