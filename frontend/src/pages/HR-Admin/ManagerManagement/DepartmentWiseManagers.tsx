import React from "react";
import { Building2 } from "lucide-react";
import { INITIAL_MANAGERS } from "../directoryData";

const COLORS = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#06b6d4",
  "#f43f5e",
  "#84cc16",
  "#a855f7",
];

const departmentCounts = INITIAL_MANAGERS.reduce<Record<string, number>>(
  (counts, manager) => {
    counts[manager.department] = (counts[manager.department] ?? 0) + 1;
    return counts;
  },
  {},
);
const departments = Object.entries(departmentCounts).map(([name, managers], index) => ({
  name,
  managers,
  color: COLORS[index % COLORS.length],
}));
const totalManagers = departments.reduce((total, department) => total + department.managers, 0);
const largestDepartment = Math.max(1, ...departments.map((department) => department.managers));
const chartBackground = departments.length
  ? `conic-gradient(${departments
      .map((department, index) => {
        const start = departments
          .slice(0, index)
          .reduce((total, item) => total + item.managers, 0);
        const end = start + department.managers;
        return `${department.color} ${(start / totalManagers) * 100}% ${(end / totalManagers) * 100}%`;
      })
      .join(", ")})`
  : "#EEF2F7";

const DepartmentWiseManagers: React.FC = () => (
  <section className="rounded-2xl border border-[#DCE6F7] bg-white p-5 shadow-[0_4px_16px_rgba(30,64,120,.06)]">
    <div className="mb-6 flex items-center gap-3">
      <div className="rounded-lg bg-blue-50 p-2">
        <Building2 className="h-6 w-6 text-blue-600" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-blue-950">Department-wise Managers</h2>
        <p className="text-sm text-gray-500">Manager distribution across departments</p>
      </div>
    </div>

    <div className="flex flex-col items-center gap-8 md:flex-row md:justify-around">
      <div
        className="group relative flex h-52 w-52 shrink-0 items-center justify-center rounded-full"
        style={{ background: chartBackground }}
        role="img"
        aria-label={`Department-wise manager distribution, ${totalManagers} managers total`}
      >
        <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
          <span className="text-3xl font-bold text-blue-950">{totalManagers}</span>
          <span className="text-center text-sm text-gray-500">Total Managers</span>
        </div>
        <span className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#10284A] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          {totalManagers} managers · {departments.length} departments
        </span>
      </div>

      <div className="w-full space-y-4">
        {departments.map((department) => (
          <div
            key={department.name}
            className="group relative space-y-2 rounded-sm focus-visible:outline-none"
            tabIndex={0}
            aria-label={`${department.name}: ${department.managers} managers (${Math.round((department.managers / totalManagers) * 100)}%)`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: department.color }}
                />
                <span className="truncate text-sm font-semibold text-slate-700">
                  {department.name}
                </span>
              </div>
              <div className="flex shrink-0 items-baseline gap-2">
                <span className="text-sm font-bold text-blue-950">{department.managers}</span>
                <span className="w-10 text-right text-xs font-medium text-slate-500">
                  {Math.round((department.managers / totalManagers) * 100)}%
                </span>
              </div>
            </div>
            <div
              role="progressbar"
              aria-label={`${department.name} managers relative to the largest department`}
              aria-valuemin={0}
              aria-valuemax={largestDepartment}
              aria-valuenow={department.managers}
              className="h-2 cursor-help overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{
                  width: `${(department.managers / largestDepartment) * 100}%`,
                  backgroundColor: department.color,
                }}
              />
            </div>
            <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#10284A] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {department.name}: {department.managers} managers · {Math.round((department.managers / totalManagers) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default DepartmentWiseManagers;
