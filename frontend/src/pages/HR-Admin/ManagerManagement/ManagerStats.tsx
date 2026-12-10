import React from 'react'
import { Users, CheckCircle2, PauseCircle, UserRound, TrendingUp } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Total Managers',
    value: '12',
    change: '+1%',
    icon: Users,
    color: 'blue',
  },
  {
    title: 'Active Managers',
    value: '10',
    change: '+0%',
    icon: CheckCircle2,
    color: 'green',
  },
  {
    title: 'On Leave',
    value: '2',
    change: '',
    icon: PauseCircle,
    color: 'orange',
  },
  {
    title: 'Total Teams',
    value: '24',
    change: '+2%',
    icon: UserRound,
    color: 'purple',
  },
] as const

const ManagerStats: React.FC = () => {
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
            tone={stat.color}
            detail={
              stat.change && (
                <span className="inline-flex items-center gap-1 text-green-600">
                  <TrendingUp size={12} />
                  {stat.change}
                </span>
              )
            }
          />
        )
      })}
    </StatCardPanel>
  )
}

export default ManagerStats
