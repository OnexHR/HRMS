import React from 'react'
import { Activity } from 'lucide-react'

export type LeaveActivity = {
  employee: string
  action: string
  type: string
  date: string
  status: 'Approved' | 'Pending' | 'Rejected'
}

const defaultActivities: LeaveActivity[] = [
  {
    employee: 'Rahul Sharma',
    action: 'Leave request approved',
    type: 'Casual Leave',
    date: 'Today, 10:30 AM',
    status: 'Approved',
  },
  {
    employee: 'Neha Gupta',
    action: 'Leave request submitted',
    type: 'Sick Leave',
    date: 'Today, 09:45 AM',
    status: 'Pending',
  },
  {
    employee: 'Karan Patel',
    action: 'Leave request rejected',
    type: 'Earned Leave',
    date: 'Yesterday, 04:15 PM',
    status: 'Rejected',
  },
  {
    employee: 'Sneha Kapoor',
    action: 'Leave request approved',
    type: 'Casual Leave',
    date: 'Yesterday, 02:20 PM',
    status: 'Approved',
  },
  {
    employee: 'Aman Joshi',
    action: 'Leave request approved',
    type: 'Earned Leave',
    date: 'Yesterday, 11:10 AM',
    status: 'Approved',
  },
  {
    employee: 'Meera Iyer',
    action: 'Leave request submitted',
    type: 'Maternity Leave',
    date: 'Dec 1, 2026, 04:45 PM',
    status: 'Pending',
  },
  {
    employee: 'Dev Malhotra',
    action: 'Leave request approved',
    type: 'Casual Leave',
    date: 'Dec 1, 2026, 02:30 PM',
    status: 'Approved',
  },
  {
    employee: 'Ishita Rao',
    action: 'Leave request rejected',
    type: 'Sick Leave',
    date: 'Dec 1, 2026, 10:15 AM',
    status: 'Rejected',
  },
]

const RecentLeaveActivity: React.FC<{ activities?: LeaveActivity[] }> = ({
  activities = defaultActivities,
}) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700">
            <Activity className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-bold text-slate-900">Recent Leave Activity</h2>
        </div>
        <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {activities.length} updates
        </span>
      </div>

      <div
        aria-label="Recent leave activity"
        className="leave-requests-scrollbar -mr-2 h-[352px] overflow-y-auto pr-1"
      >
        {activities.map((activity, index) => (
          <div
            key={`${activity.employee}-${index}`}
            className="flex min-h-[88px] items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-0"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {activity.employee
                  .split(' ')
                  .map((word) => word[0])
                  .join('')}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{activity.employee}</p>
                <p className="mt-1 text-xs text-slate-600">{activity.action}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.type} · {activity.date}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                activity.status === 'Approved'
                  ? 'bg-green-100 text-green-700'
                  : activity.status === 'Rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-orange-100 text-orange-700'
              }`}
            >
              {activity.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecentLeaveActivity
