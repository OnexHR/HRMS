import React from 'react'
import type { LucideIcon } from 'lucide-react'
import UnifiedStatCard from '../../components/UnifiedStatCard'

export type AdminStatTone = 'blue' | 'green' | 'orange' | 'purple' | 'slate'

type AdminStatCardProps = {
  title: string
  value: React.ReactNode
  icon: LucideIcon
  tone: AdminStatTone
  detail?: React.ReactNode
  detailClassName?: string
  className?: string
}

const tones: Record<AdminStatTone, string> = {
  blue: 'bg-[#E4ECFF] border-blue-200 text-blue-600',
  green: 'bg-[#DDF6E6] border-emerald-200 text-emerald-600',
  orange: 'bg-[#FFE9D6] border-orange-200 text-orange-600',
  purple: 'bg-[#F0E4FF] border-purple-200 text-purple-600',
  slate: 'bg-[#F1F5F9] border-slate-200 text-slate-600',
}

const AdminStatCard: React.FC<AdminStatCardProps> = ({ title, value, icon: Icon, tone, detail, detailClassName, className }) => (
  <UnifiedStatCard
    label={title}
    value={value}
    icon={<Icon size={18} />}
    tone={tones[tone]}
    detail={detail}
    detailClassName={detailClassName}
    className={className}
  />
)

export default AdminStatCard
