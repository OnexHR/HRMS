import React, { useState } from "react";
import { Clock, Check, X } from "lucide-react";

const initialRequests = [
  { name: "Rohan Mehta", type: "Sick Leave", dates: "Jun 20 – Jun 21, 2025", days: 2, reason: "Fever", status: "Pending" },
  { name: "Priya Das", type: "Casual Leave", dates: "Jun 23 – Jun 24, 2025", days: 2, reason: "Personal Work", status: "Pending" },
  { name: "Arjun Singh", type: "Earned Leave", dates: "Jun 25 – Jun 27, 2025", days: 3, reason: "Family Function", status: "Pending" },
  { name: "Sneha Roy", type: "Casual Leave", dates: "Jun 26, 2025", days: 1, reason: "Health Checkup", status: "Pending" },
  { name: "Rahul Mehta", type: "Earned Leave", dates: "Jun 28 – Jun 29, 2025", days: 2, reason: "Travel", status: "Pending" },
];

const ManagerLeaveRequests: React.FC = () => {
  const [requests, setRequests] = useState(initialRequests);

  const updateStatus = (index: number, status: "Approved" | "Rejected") => {
    setRequests((previous) =>
      previous.map((request, i) =>
        i === index ? { ...request, status } : request
      )
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <Clock className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Pending Manager Leave Requests
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-700">
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Manager Name</th>
              <th className="px-4 py-3">Leave Type</th>
              <th className="px-4 py-3">From - To</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {requests.map((request, index) => (
              <tr key={request.name} className="hover:bg-slate-50">
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {request.name}
                </td>
                <td className="px-4 py-3">{request.type}</td>
                <td className="px-4 py-3">{request.dates}</td>
                <td className="px-4 py-3">{request.days}</td>
                <td className="px-4 py-3">{request.reason}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      request.status === "Pending"
                        ? "bg-orange-100 text-orange-700"
                        : request.status === "Approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {request.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {request.status === "Pending" ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateStatus(index, "Approved")}
                        title="Approve request"
                        className="rounded-lg border border-green-300 p-1.5 text-green-600 hover:bg-green-50"
                      >
                        <Check size={17} />
                      </button>
                      <button
                        onClick={() => updateStatus(index, "Rejected")}
                        title="Reject request"
                        className="rounded-lg border border-red-300 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Processed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManagerLeaveRequests;