import React, { useState } from "react";
import { History, Search } from "lucide-react";

const history = [
  { name: "Rohan Mehta", type: "Sick Leave", dates: "Jun 10 – Jun 11, 2025", days: 2, decision: "Approved", decidedBy: "HR Admin" },
  { name: "Priya Das", type: "Casual Leave", dates: "Jun 12, 2025", days: 1, decision: "Approved", decidedBy: "HR Admin" },
  { name: "Arjun Singh", type: "Earned Leave", dates: "Jun 14 – Jun 16, 2025", days: 3, decision: "Rejected", decidedBy: "HR Admin" },
  { name: "Sneha Roy", type: "Sick Leave", dates: "Jun 17, 2025", days: 1, decision: "Approved", decidedBy: "HR Admin" },
  { name: "Rahul Mehta", type: "Casual Leave", dates: "Jun 18 – Jun 19, 2025", days: 2, decision: "Rejected", decidedBy: "HR Admin" },
];

const LeaveHistory: React.FC = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || item.decision === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <History className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">Leave History</h2>
        </div>

        <button className="text-sm font-semibold text-blue-700">
          View All →
        </button>
      </div>

      <div className="flex flex-col gap-3 px-5 pb-5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option>All</option>
          <option>Approved</option>
          <option>Rejected</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Employee Name</th>
              <th className="px-4 py-3">Leave Type</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Decision</th>
              <th className="px-4 py-3">Decided By</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredHistory.map((item, index) => (
              <tr key={`${item.name}-${item.dates}`} className="hover:bg-slate-50">
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{item.name}</td>
                <td className="px-4 py-3">{item.type}</td>
                <td className="px-4 py-3">{item.dates}</td>
                <td className="px-4 py-3">{item.days}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.decision === "Approved"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}>
                    {item.decision}
                  </span>
                </td>
                <td className="px-4 py-3">{item.decidedBy}</td>
              </tr>
            ))}

            {filteredHistory.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No leave history found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveHistory;