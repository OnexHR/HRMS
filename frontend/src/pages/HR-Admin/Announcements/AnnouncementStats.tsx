import React from 'react'
import { Megaphone, Eye, Users } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'

const stats = [
  {
    title: 'Total Announcements',
    value: '24',
    change: '+12%',
    icon: Megaphone,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    color: 'text-blue-600',
  },
  {
    title: 'Total Views',
    value: '8.5K',
    change: '+18%',
    icon: Eye,
    bg: 'bg-green-50',
    border: 'border-green-200',
    color: 'text-green-600',
  },
  {
    title: 'Active Announcements',
    value: '3',
    icon: Users,
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    color: 'text-purple-600',
  },
]

const AnnouncementStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={Icon}
            tone={
              stat.title === 'Total Announcements'
                ? 'blue'
                : stat.title === 'Total Views'
                  ? 'green'
                  : stat.title === 'Active Announcements'
                    ? 'purple'
                    : 'orange'
            }
            detail={stat.change ? `↑ ${stat.change}` : undefined}
            detailClassName="text-green-600"
          />
        )
      })}
    </div>
  )
}

export default AnnouncementStats
