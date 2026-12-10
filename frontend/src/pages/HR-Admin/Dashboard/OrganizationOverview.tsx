import React from 'react'
import { Building2, Users, BriefcaseBusiness, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import AdminStatCard from '../AdminStatCard'

const departments = [
  { name: 'Engineering', employees: 86, percentage: 35, color: 'bg-blue-600' },
  { name: 'Sales', employees: 54, percentage: 22, color: 'bg-emerald-500' },
  { name: 'Marketing', employees: 42, percentage: 17, color: 'bg-purple-500' },
  { name: 'Human Resources', employees: 28, percentage: 11, color: 'bg-orange-500' },
  { name: 'Design', employees: 22, percentage: 9, color: 'bg-pink-500' },
  { name: 'Finance', employees: 16, percentage: 6, color: 'bg-cyan-500' },
]

const OrganizationOverview: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 size={23} className="text-blue-600" />
          <div>
            <h2 className="font-bold text-blue-950">Organization Overview</h2>
          </div>
        </div>
        <Link
          to="/admin/engagement"
          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          View All →
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminStatCard title="Total Employees" value="248" icon={Users} tone="blue" />
        <AdminStatCard title="Departments" value="6" icon={BriefcaseBusiness} tone="purple" />
        <AdminStatCard title="Active Workforce" value="94%" icon={TrendingUp} tone="green" />
      </div>

      <h3 className="mb-3 text-sm font-semibold text-slate-800">Department Distribution</h3>

      <div className="space-y-2.5">
        {departments.map((department) => (
          <div key={department.name}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{department.name}</span>
              <span className="text-slate-500">{department.employees} employees</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${department.color}`}
                style={{ width: `${department.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OrganizationOverview
