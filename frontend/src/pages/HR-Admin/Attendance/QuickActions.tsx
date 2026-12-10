import React from 'react'
import { Zap, Users, CalendarDays, Download } from 'lucide-react'

const actions = [
  {
    title: 'Mark Attendance (Manual)',
    icon: Users,
    targetId: 'manual-attendance',
  },
  {
    title: 'View Attendance Calendar',
    icon: CalendarDays,
    targetId: 'attendance-calendar-select-person',
  },
  {
    title: 'Download Report',
    icon: Download,
  },
]

const QuickActions: React.FC<{ onDownload?: () => void }> = ({ onDownload }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:shrink-0">
      <div className="mb-3 flex items-center gap-3">
        <Zap className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
      </div>

      <div className="space-y-2">
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <button
              key={action.title}
              type="button"
              onClick={
                action.targetId
                  ? () =>
                      document
                        .getElementById(action.targetId)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  : action.title === 'Download Report'
                    ? onDownload
                    : undefined
              }
              className="flex w-full items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5 text-left text-sm font-medium text-slate-800 transition hover:bg-blue-100"
            >
              <Icon className="h-5 w-5 shrink-0 text-blue-700" />
              {action.title}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default QuickActions
