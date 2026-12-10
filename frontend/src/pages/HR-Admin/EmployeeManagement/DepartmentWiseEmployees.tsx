import React from 'react'
import { Building2 } from 'lucide-react'

const departments = [
  { name: 'Engineering', employees: 86, color: '#2563eb' },
  { name: 'Sales', employees: 54, color: '#10b981' },
  { name: 'Marketing', employees: 42, color: '#f59e0b' },
  { name: 'HR', employees: 28, color: '#8b5cf6' },
  { name: 'Design', employees: 22, color: '#ec4899' },
  { name: 'Finance', employees: 16, color: '#64748b' },
]

const totalEmployees = departments.reduce((total, department) => total + department.employees, 0)
const largestDepartmentSize = Math.max(...departments.map((department) => department.employees))

const chartBackground = `conic-gradient(${departments
  .map((department, index) => {
    const start = departments.slice(0, index).reduce((total, item) => total + item.employees, 0)

    const end = start + department.employees

    return `${department.color} ${(start / totalEmployees) * 100}% ${(end / totalEmployees) * 100}%`
  })
  .join(', ')})`

const DepartmentWiseEmployees: React.FC = () => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2">
          <Building2 className="h-6 w-6 text-blue-600" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-blue-950">Department-wise Employees</h2>
          <p className="text-sm text-gray-500">Employee distribution across departments</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 md:flex-row md:justify-around">
        <div
          className="group relative flex h-52 w-52 shrink-0 items-center justify-center rounded-full"
          style={{ background: chartBackground }}
          role="img"
          aria-label={`Department-wise employee distribution, ${totalEmployees} employees total`}
        >
          <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-3xl font-bold text-blue-950">{totalEmployees}</span>
            <span className="text-sm text-gray-500">Total Employees</span>
          </div>
          <span className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#10284A] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            {totalEmployees} employees · {departments.length} departments
          </span>
        </div>

        <div className="w-full space-y-4">
          {departments.map((department) => (
            <div
              key={department.name}
              className="group relative space-y-2 rounded-sm focus-visible:outline-none"
              tabIndex={0}
              aria-label={`${department.name}: ${department.employees} employees (${Math.round((department.employees / totalEmployees) * 100)}%)`}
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
                  <span className="text-sm font-bold text-blue-950">
                    {department.employees}
                  </span>
                  <span className="w-10 text-right text-xs font-medium text-slate-500">
                    {Math.round((department.employees / totalEmployees) * 100)}%
                  </span>
                </div>
              </div>
              <div
                role="progressbar"
                aria-label={`${department.name} employees relative to the largest department`}
                aria-valuemin={0}
                aria-valuemax={largestDepartmentSize}
                aria-valuenow={department.employees}
                className="h-2 cursor-help overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${(department.employees / largestDepartmentSize) * 100}%`,
                    backgroundColor: department.color,
                  }}
                />
              </div>
              <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#10284A] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {department.name}: {department.employees} employees · {Math.round((department.employees / totalEmployees) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DepartmentWiseEmployees
