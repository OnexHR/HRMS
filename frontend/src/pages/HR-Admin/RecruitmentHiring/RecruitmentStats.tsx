import React from 'react'
import { BriefcaseBusiness, Users, CheckCircle2, CalendarDays, TrendingUp } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Total Openings',
    value: '12',
    change: '+1',
    icon: BriefcaseBusiness,
    color: 'blue',
  },
  {
    title: 'Total Applicants',
    value: '156',
    change: '+24',
    icon: Users,
    color: 'green',
  },
  {
    title: 'Shortlisted',
    value: '28',
    change: '+6',
    icon: CheckCircle2,
    color: 'orange',
  },
  {
    title: 'Hired This Month',
    value: '12',
    change: '+3',
    icon: CalendarDays,
    color: 'purple',
  },
] as const

const RecruitmentStats: React.FC = () => {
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
              <span className="inline-flex items-center gap-1 text-green-600">
                <TrendingUp size={12} />
                {stat.change}
              </span>
            }
          />
        )
      })}
    </StatCardPanel>
  )
}

export default RecruitmentStats
