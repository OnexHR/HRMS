import React from 'react'
import { Users, Clock3, CalendarDays, UserRoundPlus, TrendingUp } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'

const stats = [
  {
    title: 'Total Employees',
    value: '248',
    change: '+2%',
    icon: Users,
    color: 'blue',
    bg: 'bg-blue-50',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    changeColor: 'text-green-600',
  },
  {
    title: 'Active Employees',
    value: '221',
    change: '+1%',
    icon: Clock3,
    color: 'green',
    bg: 'bg-emerald-50',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    changeColor: 'text-green-600',
  },
  {
    title: 'On Leave Today',
    value: '12',
    change: '',
    icon: CalendarDays,
    color: 'orange',
    bg: 'bg-orange-50',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-500',
    changeColor: 'text-gray-400',
  },
  {
    title: 'New Joiners',
    value: '15',
    change: 'This month',
    icon: UserRoundPlus,
    color: 'purple',
    bg: 'bg-purple-50',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    changeColor: 'text-purple-600',
  },
] as const

const EmployeeStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={Icon}
            tone={stat.color}
            detail={
              stat.change && (
                <span className={`inline-flex items-center gap-1 ${stat.changeColor}`}>
                  {stat.color !== 'purple' && <TrendingUp size={12} />}
                  {stat.change}
                </span>
              )
            }
          />
        )
      })}
    </div>
  )
}

export default EmployeeStats
