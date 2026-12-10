import React from 'react'
import { Wallet, Users, Star, Gift } from 'lucide-react'
import AdminStatCard from '../AdminStatCard'
import StatCardPanel from '../../../components/StatCardPanel'

const stats = [
  {
    title: 'Total Payroll Expense',
    value: '₹12,85,000',
    change: '+5.2%',
    icon: Wallet,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    color: 'text-blue-600',
  },
  {
    title: 'Average Salary',
    value: '₹58,200',
    change: '+3.1%',
    icon: Users,
    bg: 'bg-green-50',
    border: 'border-green-200',
    color: 'text-green-600',
  },
  {
    title: 'Total Employees',
    value: '48',
    change: '0%',
    icon: Star,
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    color: 'text-purple-600',
  },
  {
    title: 'Bonus Distributed',
    value: '₹2,40,000',
    change: '+8.3%',
    icon: Gift,
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    color: 'text-orange-500',
  },
]

const PayrollStats: React.FC = () => {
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
              stat.title === 'Total Payroll Expense'
                ? 'blue'
                : stat.title === 'Average Salary'
                  ? 'green'
                  : stat.title === 'Total Employees'
                    ? 'purple'
                    : 'orange'
            }
            detail={`${stat.change === '0%' ? '→' : '↑'} ${stat.change}`}
            detailClassName="text-green-600"
          />
        )
      })}
    </StatCardPanel>
  )
}

export default PayrollStats
