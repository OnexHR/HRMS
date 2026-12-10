import React from 'react'
import { LogOut, CircleCheck, Clock, CalendarDays } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Total Exits',
    value: '42',
    change: '+1',
    icon: LogOut,
    tone: 'purple',
    changeColor: 'text-green-600',
  },
  {
    title: 'Completed Exits',
    value: '38',
    change: '+2',
    icon: CircleCheck,
    tone: 'green',
    changeColor: 'text-green-600',
  },
  {
    title: 'Pending Clearance',
    value: '4',
    change: '-1',
    icon: Clock,
    tone: 'orange',
    changeColor: 'text-orange-600',
  },
  {
    title: 'This Month',
    value: '3',
    change: '+0',
    icon: CalendarDays,
    tone: 'blue',
    changeColor: 'text-green-600',
  },
] as const

const OffboardingStats: React.FC = () => {
  return (
    <StatCardPanel className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={Icon}
            tone={stat.tone}
            detail={`${stat.change.startsWith('-') ? '↓' : '↑'} ${stat.change.replace('+', '').replace('-', '')}`}
            detailClassName={stat.changeColor}
          />
        )
      })}
    </StatCardPanel>
  )
}

export default OffboardingStats
