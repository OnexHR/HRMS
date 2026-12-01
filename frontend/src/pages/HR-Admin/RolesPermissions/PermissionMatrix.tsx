
import React, { useState } from "react";
import { Grid3X3, Check, Minus } from "lucide-react";

const modules = [
  "Dashboard",
  "Employee Mgmt",
  "Leave Management",
  "Payroll",
  "Reports",
  "Settings",
];

const roles = ["Super Admin", "HR Manager", "Manager", "Employee"];

const permissions = [
  [true, true, true, true],
  [true, true, true, false],
  [true, true, true, false],
  [true, true, false, false],
  [true, true, true, false],
  [true, true, false, false],
];

const PermissionMatrix: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Modules");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Grid3X3 className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Permission Matrix
        </h2>
      </div>

      <div className="mb-4 flex border-b border-slate-200">
        {["Modules", "Roles", "Actions"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-semibold ${
              activeTab === tab
                ? "border-b-2 border-blue-600 text-blue-700"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        {activeTab === "Modules" ? (
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-700">
                <th className="px-2 py-3 text-left font-semibold">Module</th>
                {roles.map((role) => (
                  <th
                    key={role}
                    className="px-2 py-3 text-center text-xs font-semibold"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {modules.map((module, rowIndex) => (
                <tr key={module} className="border-b border-slate-100">
                  <td className="px-2 py-3 font-medium text-slate-700">
                    {module}
                  </td>

                  {permissions[rowIndex].map((allowed, columnIndex) => (
                    <td key={columnIndex} className="px-2 py-3 text-center">
                      {allowed ? (
                        <Check className="mx-auto h-4 w-4 rounded-full bg-green-100 p-0.5 text-green-700" />
                      ) : (
                        <Minus className="mx-auto h-4 w-4 text-slate-400" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="rounded-lg bg-slate-50 p-5 text-sm text-slate-600">
            {activeTab === "Roles"
              ? "Role definitions and assigned access levels."
              : "Available actions and their access permissions."}
            <p className="mt-2 text-xs text-slate-500">
              This tab is a UI preview. Permission editing is not connected yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionMatrix;
