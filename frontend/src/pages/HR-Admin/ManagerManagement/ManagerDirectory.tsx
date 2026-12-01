
import React, { useState } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  Pencil,
  MoreVertical,
  Users,
} from "lucide-react";

const managers = [
  {
    id: "EMP003",
    name: "Rohan Mehta",
    designation: "Senior Manager",
    department: "Engineering",
    teamSize: 24,
    status: "Active",
    image: "https://i.pravatar.cc/100?img=12",
  },
  {
    id: "EMP004",
    name: "Priya Das",
    designation: "Engineering Manager",
    department: "Engineering",
    teamSize: 18,
    status: "Active",
    image: "https://i.pravatar.cc/100?img=47",
  },
  {
    id: "EMP005",
    name: "Arjun Singh",
    designation: "Product Manager",
    department: "Product",
    teamSize: 16,
    status: "Active",
    image: "https://i.pravatar.cc/100?img=13",
  },
  {
    id: "EMP006",
    name: "Tanya Kapoor",
    designation: "HR Manager",
    department: "HR",
    teamSize: 12,
    status: "Active",
    image: "https://i.pravatar.cc/100?img=44",
  },
  {
    id: "EMP007",
    name: "Sneha Roy",
    designation: "Design Manager",
    department: "Design",
    teamSize: 14,
    status: "On Leave",
    image: "https://i.pravatar.cc/100?img=45",
  },
];

const ManagerDirectory: React.FC = () => {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [designation, setDesignation] = useState("All Designations");
  const [status, setStatus] = useState("All Status");

  const filteredManagers = managers.filter((manager) => {
    const matchesSearch =
      manager.name.toLowerCase().includes(search.toLowerCase()) ||
      manager.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All Departments" ||
      manager.department === department;

    const matchesDesignation =
      designation === "All Designations" ||
      manager.designation === designation;

    const matchesStatus =
      status === "All Status" || manager.status === status;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesDesignation &&
      matchesStatus
    );
  });

  const resetFilters = () => {
    setSearch("");
    setDepartment("All Departments");
    setDesignation("All Designations");
    setStatus("All Status");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or employee ID..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none"
        >
          <option>All Departments</option>
          <option>Engineering</option>
          <option>Product</option>
          <option>HR</option>
          <option>Design</option>
        </select>

        <select
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none"
        >
          <option>All Designations</option>
          <option>Senior Manager</option>
          <option>Engineering Manager</option>
          <option>Product Manager</option>
          <option>HR Manager</option>
          <option>Design Manager</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none"
        >
          <option>All Status</option>
          <option>Active</option>
          <option>On Leave</option>
        </select>

        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-blue-50 text-sm text-blue-950">
            <tr>
              <th className="px-5 py-4">#</th>
              <th className="px-5 py-4">Manager Name</th>
              <th className="px-5 py-4">Employee ID</th>
              <th className="px-5 py-4">Department</th>
              <th className="px-5 py-4">Team Size</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredManagers.map((manager, index) => (
              <tr key={manager.id} className="hover:bg-slate-50">
                <td className="px-5 py-4 text-sm text-slate-600">
                  {index + 1}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={manager.image}
                      alt={manager.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-blue-950">
                        {manager.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {manager.designation}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-700">
                  {manager.id}
                </td>

                <td className="px-5 py-4 text-sm text-slate-700">
                  {manager.department}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-700">
                    <Users size={18} className="text-blue-600" />
                    {manager.teamSize}
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      manager.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {manager.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="View manager"
                      className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      title="Edit manager"
                      className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      title="More options"
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredManagers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                  No managers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
        Showing {filteredManagers.length} of 12 managers
      </div>
    </div>
  );
};

export default ManagerDirectory;
