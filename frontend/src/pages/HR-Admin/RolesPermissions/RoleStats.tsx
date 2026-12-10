import React from 'react'
import { Users, ShieldCheck, PauseCircle, KeyRound } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Total Roles',
    value: '6',
    change: '+1',
    icon: Users,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    color: 'text-blue-600',
    trend: 'up',
  },
  {
    title: 'Active Roles',
    value: '5',
    change: '+0',
    icon: ShieldCheck,
    bg: 'bg-green-50',
    border: 'border-green-200',
    color: 'text-green-600',
    trend: 'up',
  },
  {
    title: 'Inactive Roles',
    value: '1',
    change: '-1',
    icon: PauseCircle,
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    color: 'text-orange-500',
    trend: 'down',
  },
  {
    title: 'Total Users',
    value: '124',
    change: '+6',
    icon: KeyRound,
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    color: 'text-purple-600',
    trend: 'up',
  },
]

const RoleStats: React.FC = () => {
  return (
    <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={Icon}
            tone={
              stat.title === 'Total Roles'
                ? 'blue'
                : stat.title === 'Active Roles'
                  ? 'green'
                  : stat.title === 'Inactive Roles'
                    ? 'orange'
                    : 'purple'
            }
            detail={`${stat.trend === 'down' ? '↓' : '↑'} ${stat.change}`}
            detailClassName={stat.trend === 'down' ? 'text-red-600' : 'text-green-600'}
          />
        )
      })}
    </StatCardPanel>
  )
}

export default RoleStats
