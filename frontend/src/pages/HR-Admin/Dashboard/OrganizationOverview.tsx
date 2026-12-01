
import React from "react";
import {
  Building2,
  Users,
  BriefcaseBusiness,
  TrendingUp,
} from "lucide-react";

const departments = [
  { name: "Engineering", employees: 86, percentage: 35, color: "bg-blue-600" },
  { name: "Sales", employees: 54, percentage: 22, color: "bg-emerald-500" },
  { name: "Marketing", employees: 42, percentage: 17, color: "bg-purple-500" },
  { name: "Human Resources", employees: 28, percentage: 11, color: "bg-orange-500" },
  { name: "Design", employees: 22, percentage: 9, color: "bg-pink-500" },
  { name: "Finance", employees: 16, percentage: 6, color: "bg-cyan-500" },
];

const OrganizationOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 size={23} className="text-blue-600" />
          <div>
            <h2 className="font-bold text-blue-950">Organization Overview</h2>
            <p className="mt-1 text-xs text-slate-500">
              Employee distribution across departments
            </p>
          </div>
        </div>
        <button className="text-sm font-semibold text-blue-600">
          View All →
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-blue-50 p-4">
          <Users className="text-blue-600" size={21} />
          <p className="mt-3 text-2xl font-bold text-slate-900">248</p>
          <p className="text-xs text-slate-500">Total Employees</p>
        </div>

        <div className="rounded-lg bg-purple-50 p-4">
          <BriefcaseBusiness className="text-purple-600" size={21} />
          <p className="mt-3 text-2xl font-bold text-slate-900">6</p>
          <p className="text-xs text-slate-500">Departments</p>
        </div>

        <div className="rounded-lg bg-emerald-50 p-4">
          <TrendingUp className="text-emerald-600" size={21} />
          <p className="mt-3 text-2xl font-bold text-slate-900">94%</p>
          <p className="text-xs text-slate-500">Active Workforce</p>
        </div>
      </div>

      <h3 className="mb-4 text-sm font-semibold text-slate-800">
        Department Distribution
      </h3>

      <div className="space-y-4">
        {departments.map((department) => (
          <div key={department.name}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                {department.name}
              </span>
              <span className="text-slate-500">
                {department.employees} employees
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${department.color}`}
                style={{ width: `${department.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrganizationOverview;
