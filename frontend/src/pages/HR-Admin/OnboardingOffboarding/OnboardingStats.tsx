import React from 'react'
import { Users, CircleCheck, LogOut, CalendarDays } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Active Onboarding',
    value: '18',
    change: '+2',
    icon: Users,
    color: 'blue',
    bg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    title: 'Completed Joins',
    value: '124',
    change: '+8',
    icon: CircleCheck,
    color: 'green',
    bg: 'bg-green-50',
    iconColor: 'text-green-600',
  },
  {
    title: 'Offboarding',
    value: '7',
    change: '+1',
    icon: LogOut,
    color: 'purple',
    bg: 'bg-purple-50',
    iconColor: 'text-purple-600',
  },
  {
    title: 'Pending Actions',
    value: '12',
    change: '+3',
    icon: CalendarDays,
    color: 'orange',
    bg: 'bg-orange-50',
    iconColor: 'text-orange-500',
  },
] as const

const OnboardingStats: React.FC = () => {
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
            detail={`↑ ${stat.change}`}
            detailClassName="text-green-600"
          />
        )
      })}
    </StatCardPanel>
  )
}

export default OnboardingStats
