
import React from "react";
import { ShieldCheck, Eye, Pencil, Trash2, ArrowRight } from "lucide-react";

const roles = [
  {
    name: "Super Admin",
    description: "Full system access",
    users: 1,
    status: "Active",
  },
  {
    name: "HR Manager",
    description: "Manage HR operations",
    users: 2,
    status: "Active",
  },
  {
    name: "Manager",
    description: "Manage team & requests",
    users: 18,
    status: "Active",
  },
  {
    name: "Employee",
    description: "Access to basic features",
    users: 102,
    status: "Active",
  },
  {
    name: "Finance",
    description: "Handle payroll & finance",
    users: 3,
    status: "Active",
  },
  {
    name: "Guest",
    description: "Limited access",
    users: 1,
    status: "Inactive",
  },
];

const RolesOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Roles Overview
          </h2>
        </div>

        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All <ArrowRight size={17} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-700">
              <th className="px-3 py-3 font-semibold">Role Name</th>
              <th className="px-3 py-3 font-semibold">Description</th>
              <th className="px-3 py-3 text-center font-semibold">Users</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {roles.map((role) => (
              <tr key={role.name} className="border-b border-slate-100">
                <td className="px-3 py-3 font-semibold text-slate-800">
                  {role.name}
                </td>
                <td className="px-3 py-3 text-slate-600">
                  {role.description}
                </td>
                <td className="px-3 py-3 text-center text-slate-700">
                  {role.users}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      role.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {role.status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      aria-label={`View ${role.name}`}
                      className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${role.name}`}
                      className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${role.name}`}
                      className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RolesOverview;
