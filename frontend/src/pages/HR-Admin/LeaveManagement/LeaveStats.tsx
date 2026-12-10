import React from 'react'
import { Users, CircleCheck, CircleX, CalendarDays } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Pending Requests',
    value: '5',
    icon: Users,
    tone: 'blue',
    subtitle: '→ View All',
  },
  {
    title: 'Approved This Month',
    value: '23',
    icon: CircleCheck,
    tone: 'green',
    subtitle: '↑ +12%',
  },
  {
    title: 'Rejected This Month',
    value: '4',
    icon: CircleX,
    tone: 'orange',
    subtitle: '↓ -20%',
  },
  {
    title: 'Team On Leave Today',
    value: '8',
    icon: CalendarDays,
    tone: 'purple',
    subtitle: '',
  },
] as const

const LeaveStats: React.FC = () => {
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
            tone={stat.tone}
            detail={stat.subtitle}
          />
        )
      })}
    </StatCardPanel>
  )
}

export default LeaveStats
