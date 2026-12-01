import React, { useState } from "react";
import { ClipboardList, Search, Filter } from "lucide-react";

const records = [
  { id: "EMP001", name: "Rahul Sharma", department: "Engineering", checkIn: "09:02 AM", checkOut: "06:05 PM", hours: "9h 03m", status: "Present" },
  { id: "EMP002", name: "Priya Verma", department: "HR", checkIn: "09:25 AM", checkOut: "06:10 PM", hours: "8h 45m", status: "Late" },
  { id: "EMP003", name: "Amit Singh", department: "Finance", checkIn: "--", checkOut: "--", hours: "--", status: "Absent" },
  { id: "EMP004", name: "Neha Gupta", department: "Marketing", checkIn: "08:55 AM", checkOut: "05:55 PM", hours: "9h 00m", status: "Present" },
  { id: "EMP005", name: "Karan Mehta", department: "Engineering", checkIn: "09:10 AM", checkOut: "06:00 PM", hours: "8h 50m", status: "Late" },
];

const AttendanceRecords: React.FC = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.name.toLowerCase().includes(search.toLowerCase()) ||
      record.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || record.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Attendance Records
          </h2>
        </div>

        <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          View All
        </button>
      </div>

      <div className="flex flex-col gap-3 px-5 pb-5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee name or ID..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option>All</option>
            <option>Present</option>
            <option>Absent</option>
            <option>Late</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="px-5 py-3">Employee ID</th>
              <th className="px-5 py-3">Employee Name</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Check In</th>
              <th className="px-5 py-3">Check Out</th>
              <th className="px-5 py-3">Working Hours</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredRecords.map((record) => (
              <tr key={record.id} className="hover:bg-slate-50">
                <td className="px-5 py-4 font-medium text-slate-600">{record.id}</td>
                <td className="px-5 py-4 font-semibold text-slate-900">{record.name}</td>
                <td className="px-5 py-4">{record.department}</td>
                <td className="px-5 py-4">{record.checkIn}</td>
                <td className="px-5 py-4">{record.checkOut}</td>
                <td className="px-5 py-4">{record.hours}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      record.status === "Present"
                        ? "bg-green-100 text-green-700"
                        : record.status === "Late"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {record.status}
                  </span>
                </td>
              </tr>
            ))}

            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceRecords;