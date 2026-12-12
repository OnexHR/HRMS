import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, Check, Eye, Paperclip, RotateCcw, Users, X } from 'lucide-react'

type RequestStatus = 'Pending' | 'Approved' | 'Rejected'
type DayType = 'Full Day' | 'First Half' | 'Second Half'

export type EmployeeLeaveRequest = {
  requestId?: string
  employeeId: string
  name: string
  role?: string
  department: string
  type: string
  dates: string
  fromDate: string
  toDate: string
  days: number
  dayType: DayType
  reportingManager: string
  contactWhileOnLeave: string
  reason: string
  attachments: string[]
  status: RequestStatus
}

const initialRequests: EmployeeLeaveRequest[] = [
  {
    employeeId: 'EMP-001',
    name: 'Aarav Sharma',
    department: 'Engineering',
    type: 'Casual Leave',
    dates: 'Jun 20 – Jun 21, 2025',
    fromDate: '2025-06-20',
    toDate: '2025-06-21',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Rohan Mehta',
    contactWhileOnLeave: 'Not provided',
    reason: 'Family event',
    attachments: ['family-invitation.pdf'],
    status: 'Pending',
  },
  {
    employeeId: 'EMP-002',
    name: 'Neha Gupta',
    department: 'Marketing',
    type: 'Sick Leave',
    dates: 'Jun 22, 2025',
    fromDate: '2025-06-22',
    toDate: '2025-06-22',
    days: 1,
    dayType: 'Full Day',
    reportingManager: 'Priya Das',
    contactWhileOnLeave: 'Not provided',
    reason: 'Fever and recovery',
    attachments: ['medical-certificate.pdf'],
    status: 'Approved',
  },
  {
    employeeId: 'EMP-003',
    name: 'Karan Patel',
    department: 'Finance',
    type: 'Earned Leave',
    dates: 'Jun 24 – Jun 26, 2025',
    fromDate: '2025-06-24',
    toDate: '2025-06-26',
    days: 3,
    dayType: 'Full Day',
    reportingManager: 'Arjun Singh',
    contactWhileOnLeave: 'Not provided',
    reason: 'Family function',
    attachments: [],
    status: 'Pending',
  },
  {
    employeeId: 'EMP-004',
    name: 'Sneha Kapoor',
    department: 'HR',
    type: 'Casual Leave',
    dates: 'Jun 27, 2025',
    fromDate: '2025-06-27',
    toDate: '2025-06-27',
    days: 1,
    dayType: 'First Half',
    reportingManager: 'Tanya Kapoor',
    contactWhileOnLeave: 'Not provided',
    reason: 'Health checkup',
    attachments: [],
    status: 'Rejected',
  },
  {
    employeeId: 'EMP-005',
    name: 'Rahul Verma',
    department: 'Engineering',
    type: 'Earned Leave',
    dates: 'Jun 28 – Jun 29, 2025',
    fromDate: '2025-06-28',
    toDate: '2025-06-29',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Rohan Mehta',
    contactWhileOnLeave: 'Not provided',
    reason: 'Travel',
    attachments: ['travel-itinerary.pdf'],
    status: 'Pending',
  },
  {
    employeeId: 'EMP-006',
    name: 'Pooja Nair',
    department: 'Product',
    type: 'Sick Leave',
    dates: 'Jun 30, 2025',
    fromDate: '2025-06-30',
    toDate: '2025-06-30',
    days: 1,
    dayType: 'First Half',
    reportingManager: 'Priya Das',
    contactWhileOnLeave: 'Not provided',
    reason: 'Doctor appointment',
    attachments: ['appointment-note.pdf'],
    status: 'Pending',
  },
  {
    employeeId: 'EMP-007',
    name: 'Vikram Rao',
    department: 'Operations',
    type: 'Casual Leave',
    dates: 'Jul 1 – Jul 2, 2025',
    fromDate: '2025-07-01',
    toDate: '2025-07-02',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Karan Malhotra',
    contactWhileOnLeave: 'Not provided',
    reason: 'Personal work',
    attachments: [],
    status: 'Pending',
  },
  {
    employeeId: 'EMP-008',
    name: 'Ananya Shah',
    department: 'Design',
    type: 'Unpaid Leave',
    dates: 'Jul 3, 2025',
    fromDate: '2025-07-03',
    toDate: '2025-07-03',
    days: 1,
    dayType: 'Second Half',
    reportingManager: 'Neha Kapoor',
    contactWhileOnLeave: 'Not provided',
    reason: 'Family commitment',
    attachments: [],
    status: 'Pending',
  },
]

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

const statusClass = (status: RequestStatus) =>
  status === 'Pending'
    ? 'bg-orange-100 text-orange-700'
    : status === 'Approved'
      ? 'bg-green-100 text-green-700'
      : 'bg-red-100 text-red-700'

const EmployeeLeaveRequestDetails: React.FC<{
  request: EmployeeLeaveRequest
  requesterLabel: string
  onClose: () => void
}> = ({ request, requesterLabel, onClose }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const details = [
    { label: `${requesterLabel} ID`, value: request.employeeId },
    { label: 'Department', value: request.department },
    { label: 'Reporting Manager', value: request.reportingManager },
    { label: 'Leave Type', value: request.type },
    { label: 'Day Type', value: request.dayType },
    { label: 'From Date', value: formatDate(request.fromDate) },
    { label: 'To Date', value: formatDate(request.toDate) },
    { label: 'Contact While on Leave', value: request.contactWhileOnLeave },
  ]

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-leave-request-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
              <Users size={23} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                {requesterLabel} Leave Request · {request.employeeId}
              </p>
              <h2
                id="employee-leave-request-title"
                className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                {request.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-blue-100">{request.department}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusClass(request.status)}`}
            >
              {request.status}
            </span>
            <button
              type="button"
              aria-label="Close leave request details"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="min-h-0 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
          <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEFF] text-blue-700">
                  <CalendarDays size={19} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Leave Period</p>
                  <p className="mt-1 text-sm font-bold text-[#14226B] sm:text-base">
                    {formatDate(request.fromDate)} <span className="text-blue-400">–</span>{' '}
                    {formatDate(request.toDate)}
                  </p>
                </div>
              </div>
              <div className="min-w-[92px] rounded-xl bg-[#EEF3FF] px-4 py-2 text-center">
                <p className="text-xl font-extrabold text-[#14226B]">{request.days}</p>
                <p className="text-[11px] font-semibold text-slate-500">
                  {request.days === 1 ? 'day' : 'days'}
                </p>
              </div>
            </div>
          </section>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-blue-100 bg-white p-3.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </dt>
                <dd className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(240px,0.8fr)]">
            <section className="rounded-2xl border border-blue-100 bg-white p-4">
              <h3 className="text-sm font-bold text-[#14226B]">Reason for Leave</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {request.reason}
              </p>
            </section>

            <section className="rounded-2xl border border-blue-100 bg-white p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
                <Paperclip size={16} className="text-blue-600" />
                Attachments
              </h3>
              {request.attachments.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {request.attachments.map((attachment) => (
                    <li
                      key={attachment}
                      className="flex min-w-0 items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-2.5 text-sm font-semibold text-slate-700"
                    >
                      <Paperclip size={15} className="shrink-0 text-blue-600" />
                      <span className="min-w-0 break-all">{attachment}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-sm text-slate-500">
                  No attachments provided.
                </p>
              )}
            </section>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  )
}

type EmployeeLeaveRequestsProps = {
  requests?: EmployeeLeaveRequest[]
  title?: string
  requesterLabel?: string
  showRole?: boolean
  toolbar?: React.ReactNode
  onStatusChange?: (request: EmployeeLeaveRequest, status: RequestStatus) => void
}

const EmployeeLeaveRequests: React.FC<EmployeeLeaveRequestsProps> = ({
  requests = initialRequests,
  title = 'Employee Leave Requests',
  requesterLabel = 'Employee',
  showRole = false,
  toolbar,
  onStatusChange,
}) => {
  const [selectedRequest, setSelectedRequest] = useState<EmployeeLeaveRequest | null>(null)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        </div>
        {toolbar}
      </div>

      <div className="flex flex-col overflow-hidden" style={{ height: 380 }}>
        <div className="shrink-0 bg-blue-50 pr-[10px]">
          <table className="w-full table-fixed text-center text-sm">
          <thead className="sticky top-0 z-10 bg-blue-50 text-slate-700">
            <tr>
              <th className="px-4 py-3 text-center">{requesterLabel} ID</th>
              <th className="px-4 py-3 text-center">{requesterLabel} Name</th>
              {showRole && <th className="px-4 py-3 text-center">Role</th>}
              <th className="px-4 py-3 text-center">Department</th>
              <th className="px-4 py-3 text-center">Leave Type</th>
              <th className="px-4 py-3 text-center">From - To</th>
              <th className="px-4 py-3 text-center align-middle">
                <span className="inline-block -translate-x-2">Days</span>
              </th>
              <th className="px-4 py-3 text-center align-middle">
                <span className="inline-block -translate-x-4">Status</span>
              </th>
              <th className="px-4 py-3 text-center align-middle">
                <span className="inline-block -translate-x-2">Action</span>
              </th>
            </tr>
          </thead>
          </table>
        </div>
        <div className="leave-requests-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-gutter:stable]">
          <table className="w-full table-fixed text-center text-sm">
          <tbody className="divide-y divide-slate-100">
            {requests.map((request) => (
              <tr key={request.requestId ?? `${request.employeeId}-${request.fromDate}`} className="h-14 hover:bg-slate-50">
                <td className="break-words px-2 py-3 text-center align-middle">
                  {request.employeeId}
                </td>
                <td className="break-words px-2 py-3 text-center align-middle font-semibold text-slate-900">
                  {request.name}
                </td>
                {showRole && (
                  <td className="break-words px-2 py-3 text-center align-middle">
                    {request.role ?? requesterLabel}
                  </td>
                )}
                <td className="break-words px-2 py-3 text-center align-middle">
                  {request.department}
                </td>
                <td className="break-words px-2 py-3 text-center align-middle">
                  {request.type}
                </td>
                <td className="break-words px-2 py-3 text-center align-middle">
                  {request.dates}
                </td>
                <td className="py-3 pl-0 pr-4 text-center align-middle">
                  {request.days}
                </td>
                <td className="px-4 py-3 text-center align-middle -translate-x-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(request.status)}`}
                  >
                    {request.status}
                  </span>
                </td>
                <td className="py-3 pl-0 pr-4 text-center align-middle">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(request)}
                      title={`View ${request.name}'s request`}
                      aria-label={`View ${request.name}'s leave request details`}
                      className="rounded-lg border border-blue-300 p-1.5 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    {onStatusChange && request.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(request, 'Approved')}
                        title="Approve request"
                        aria-label={`Approve ${request.name}'s request`}
                        className="rounded-lg border border-green-300 p-1.5 text-green-600 hover:bg-green-50"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    {onStatusChange && request.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(request, 'Rejected')}
                        title="Reject request"
                        aria-label={`Reject ${request.name}'s request`}
                        className="rounded-lg border border-red-300 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <X size={16} />
                      </button>
                    )}
                    {onStatusChange && request.status !== 'Pending' && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(request, 'Pending')}
                        title="Move request to pending"
                        aria-label={`Move ${request.name}'s request to pending`}
                        className="rounded-lg border border-blue-300 p-1.5 text-blue-600 hover:bg-blue-50"
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan={showRole ? 9 : 8} className="px-4 py-8 text-center text-slate-500">
                  No leave requests found.
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>
      </div>

      {selectedRequest && (
        <EmployeeLeaveRequestDetails
          request={selectedRequest}
          requesterLabel={requesterLabel}
          onClose={() => setSelectedRequest(null)}
        />
      )}
    </div>
  )
}

export default EmployeeLeaveRequests
