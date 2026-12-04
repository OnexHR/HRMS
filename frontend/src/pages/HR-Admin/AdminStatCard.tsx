import React from 'react'
import type { LucideIcon } from 'lucide-react'

export type AdminStatTone = 'blue' | 'green' | 'orange' | 'purple'

type AdminStatCardProps = {
  title: string
  value: React.ReactNode
  icon: LucideIcon
  tone: AdminStatTone
  detail?: React.ReactNode
  detailClassName?: string
}

const tones: Record<AdminStatTone, string> = {
  blue: 'bg-[#E4ECFF] border-blue-200 text-blue-600',
  green: 'bg-[#DDF6E6] border-emerald-200 text-emerald-600',
  orange: 'bg-[#FFE9D6] border-orange-200 text-orange-600',
  purple: 'bg-[#F0E4FF] border-purple-200 text-purple-600',
}

const AdminStatCard: React.FC<AdminStatCardProps> = ({
  title,
  value,
  icon: Icon,
  tone,
}) => (
  <div
    className={`admin-stat-card min-w-0 rounded-2xl border p-3.5 ${tones[tone]}`}
    style={{ containerType: 'inline-size' }}
  >
    <div className="flex min-w-0 items-center gap-2">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
        <Icon size={18} />
      </div>
      <p
        className="min-w-0 flex-1 break-words font-medium leading-tight text-[#14226B]"
        style={{ fontSize: 'clamp(10px, 5.2cqw, 13px)' }}
      >
        {title}
      </p>
    </div>

    <div className="mt-4 flex min-w-0 items-baseline justify-center gap-1.5">
      <h2
        className="whitespace-nowrap text-center font-extrabold leading-tight text-[#14226B]"
        style={{ fontSize: 'clamp(20px, 10.5cqw, 28px)' }}
      >
        {value}
      </h2>
    </div>
  </div>
)

export default AdminStatCard
