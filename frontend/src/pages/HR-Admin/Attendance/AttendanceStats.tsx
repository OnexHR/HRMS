import React from 'react'
import { CalendarDays, Clock, Plane, AlarmClock } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Present Today',
    value: '248',
    total: '/ 260',
    change: '95.4%',
    icon: CalendarDays,
    tone: 'blue',
    changeColor: 'text-green-600',
  },
  {
    title: 'Absent Today',
    value: '12',
    total: '',
    change: '4.6%',
    icon: Clock,
    tone: 'green',
    changeColor: 'text-red-500',
  },
  {
    title: 'On Leave',
    value: '18',
    total: '',
    change: '6.9%',
    icon: Plane,
    tone: 'purple',
    changeColor: 'text-purple-600',
  },
  {
    title: 'Late Today',
    value: '22',
    total: '',
    change: '8.5%',
    icon: AlarmClock,
    tone: 'orange',
    changeColor: 'text-orange-600',
  },
] as const

const AttendanceStats: React.FC = () => {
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
            detail={
              <>
                {stat.total && <span className="mr-1 text-slate-500">{stat.total}</span>}
                <span className={stat.changeColor}>{stat.change}</span>
              </>
            }
          />
        )
      })}
    </StatCardPanel>
  )
}

export default AttendanceStats
