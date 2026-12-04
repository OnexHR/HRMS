
import React, { useState } from "react";
import {
  Info,
  Pencil,
  Copy,
  Trash2,
  Users,
  CheckCircle2,
} from "lucide-react";

const rolePermissions: Record<string, string[]> = {
  "Super Admin": [
    "View dashboard and reports",
    "Manage all employees",
    "Manage all user roles",
    "Approve leave requests",
    "Manage payroll and compensation",
    "Access all organization settings",
  ],
  "HR Manager": [
    "View dashboard and reports",
    "Manage employee records",
    "Manage recruitment and onboarding",
    "Approve leave requests",
    "View payroll information",
  ],
  Manager: [
    "View dashboard and reports",
    "Manage team members",
    "Approve leave requests",
    "View payroll (team)",
    "Access performance data",
  ],
  Employee: [
    "View personal dashboard",
    "View personal attendance",
    "Apply for leave",
    "View personal payslips",
  ],
  Finance: [
    "View dashboard and reports",
    "View payroll information",
    "Manage compensation records",
    "Export financial reports",
  ],
  Guest: ["View limited dashboard information"],
};

const RoleDetails: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState("Manager");

  const permissions = rolePermissions[selectedRole] || [];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Info className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Role Details
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            <Pencil size={15} />
            Edit Role
          </button>

          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            <Copy size={15} />
            Clone Role
          </button>

          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <Trash2 size={15} />
            Delete Role
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Role
            </label>

            <select
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {Object.keys(rolePermissions).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <p className="text-sm text-slate-600">
            {selectedRole === "Manager"
              ? "Can manage team members, approve leave requests and access team reports."
              : `Permissions and access assigned to the ${selectedRole} role.`}
          </p>

          <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
            <Users className="h-7 w-7 text-blue-600" />
            <div>
              <p className="text-xs text-slate-600">Assigned Users</p>
              <p className="text-lg font-bold text-slate-900">
                {selectedRole === "Super Admin"
                  ? 1
                  : selectedRole === "HR Manager"
                  ? 2
                  : selectedRole === "Manager"
                  ? 18
                  : selectedRole === "Employee"
                  ? 102
                  : selectedRole === "Finance"
                  ? 3
                  : 1}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5 md:col-span-2 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <h3 className="mb-4 font-bold text-slate-800">
            Permissions
          </h3>

          <div className="space-y-3">
            {permissions.map((permission) => (
              <div key={permission} className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 fill-blue-600 text-blue-600 [&>path:last-child]:text-white" />
                <span className="text-sm text-slate-700">
                  {permission}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleDetails;
