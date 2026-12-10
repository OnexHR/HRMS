import React from 'react'
import { Activity, Building2, HeartHandshake, Star } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'
import { employeeFeedbackData } from './EmployeeFeedback'
import { highestParticipation } from './EngagementByDepartment'
import { monthlyEngagementData } from './EngagementTrends'

const latestMonth = monthlyEngagementData[monthlyEngagementData.length - 1]
const averageFeedbackRating =
  employeeFeedbackData.reduce((total, item) => total + item.rating, 0) /
  employeeFeedbackData.length

const stats = [
  {
    title: 'Activity Participation',
    value: `${latestMonth.activityParticipation}%`,
    icon: Activity,
    color: 'blue',
  },
  {
    title: 'Peer Recognition',
    value: `${latestMonth.peerRecognition}%`,
    icon: HeartHandshake,
    color: 'green',
  },
  {
    title: 'Average Feedback Rating',
    value: `${averageFeedbackRating.toFixed(1)} / 5`,
    icon: Star,
    color: 'purple',
  },
  {
    title: `Top Department: ${highestParticipation.name}`,
    value: `${highestParticipation.activityParticipation}%`,
    icon: Building2,
    color: 'orange',
  },
] as const

const EngagementStats: React.FC = () => {
  return (
    <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={Icon}
            tone={stat.color}
          />
        )
      })}
    </StatCardPanel>
  )
}

export default EngagementStats
