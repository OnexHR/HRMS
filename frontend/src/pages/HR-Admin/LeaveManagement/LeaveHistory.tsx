import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, Check, Eye, History, Paperclip, RotateCcw, Search, X } from 'lucide-react'
import StyledSelect from '../../EmployeeDashboard/components/StyledSelect'

type PersonRole = 'Employee' | 'Manager' | 'HR Admin' | 'Other Admin'
type LeaveDecision = 'Approved' | 'Rejected'

export type LeaveHistoryEntry = {
  requestId?: string
  id: string
  name: string
  role: PersonRole
  department: string
  leaveType: string
  fromDate: string
  toDate: string
  days: number
  dayType: string
  reportingManager: string
  contactWhileOnLeave: string
  reason: string
  attachments: string[]
  decision: LeaveDecision
  decidedBy: string
  approverRole: string
}

const history: LeaveHistoryEntry[] = [
  {
    id: 'EMP-001',
    name: 'Rohan Mehta',
    role: 'Employee',
    department: 'Engineering',
    leaveType: 'Sick Leave',
    fromDate: '2025-06-10',
    toDate: '2025-06-11',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Anika Verma',
    contactWhileOnLeave: '+91 98765 43210',
    reason: 'Recovery after a medical procedure.',
    attachments: ['medical-certificate.pdf'],
    decision: 'Approved',
    decidedBy: 'Anika Verma',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-002',
    name: 'Priya Das',
    role: 'Employee',
    department: 'HR',
    leaveType: 'Casual Leave',
    fromDate: '2025-06-12',
    toDate: '2025-06-12',
    days: 1,
    dayType: 'Full Day',
    reportingManager: 'Kavita Shah',
    contactWhileOnLeave: 'Not provided',
    reason: 'Personal commitment.',
    attachments: [],
    decision: 'Approved',
    decidedBy: 'Kavita Shah',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-003',
    name: 'Arjun Singh',
    role: 'Employee',
    department: 'Finance',
    leaveType: 'Earned Leave',
    fromDate: '2025-06-14',
    toDate: '2025-06-16',
    days: 3,
    dayType: 'Full Day',
    reportingManager: 'Rohan Mehta',
    contactWhileOnLeave: '+91 98123 45670',
    reason: 'Family function out of town.',
    attachments: ['travel-itinerary.pdf'],
    decision: 'Rejected',
    decidedBy: 'Rohan Mehta',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-004',
    name: 'Sneha Roy',
    role: 'Employee',
    department: 'Design',
    leaveType: 'Sick Leave',
    fromDate: '2025-06-17',
    toDate: '2025-06-17',
    days: 1,
    dayType: 'First Half',
    reportingManager: 'Tanya Kapoor',
    contactWhileOnLeave: 'Not provided',
    reason: 'Doctor appointment.',
    attachments: [],
    decision: 'Approved',
    decidedBy: 'Tanya Kapoor',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-005',
    name: 'Rahul Mehta',
    role: 'Employee',
    department: 'Operations',
    leaveType: 'Casual Leave',
    fromDate: '2025-06-18',
    toDate: '2025-06-19',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Karan Patel',
    contactWhileOnLeave: '+91 98989 12121',
    reason: 'Personal travel.',
    attachments: ['travel-plan.pdf'],
    decision: 'Rejected',
    decidedBy: 'Karan Patel',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-006',
    name: 'Pooja Nair',
    role: 'Employee',
    department: 'Product',
    leaveType: 'Sick Leave',
    fromDate: '2025-06-20',
    toDate: '2025-06-20',
    days: 1,
    dayType: 'Second Half',
    reportingManager: 'Anika Verma',
    contactWhileOnLeave: 'Not provided',
    reason: 'Medical appointment.',
    attachments: ['appointment-note.pdf'],
    decision: 'Approved',
    decidedBy: 'Anika Verma',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'EMP-007',
    name: 'Aman Joshi',
    role: 'Employee',
    department: 'Marketing',
    leaveType: 'Earned Leave',
    fromDate: '2025-06-23',
    toDate: '2025-06-24',
    days: 2,
    dayType: 'Full Day',
    reportingManager: 'Vikram Rao',
    contactWhileOnLeave: '+91 98700 11122',
    reason: 'Family visit.',
    attachments: [],
    decision: 'Approved',
    decidedBy: 'Vikram Rao',
    approverRole: 'Reporting Manager',
  },
  {
    id: 'MGR-001',
    name: 'Kavita Shah',
    role: 'Manager',
    department: 'Engineering',
    leaveType: 'Casual Leave',
    fromDate: '2025-06-25',
    toDate: '2025-06-25',
    days: 1,
    dayType: 'Full Day',
    reportingManager: 'Not applicable',
    contactWhileOnLeave: '+91 98220 33344',
    reason: 'Personal work.',
    attachments: [],
    decision: 'Approved',
    decidedBy: 'HR Admin',
    approverRole: 'HR Admin',
  },
  {
    id: 'MGR-002',
    name: 'Vikram Rao',
    role: 'Manager',
    department: 'Marketing',
    leaveType: 'Earned Leave',
    fromDate: '2025-06-27',
    toDate: '2025-06-29',
    days: 3,
    dayType: 'Full Day',
    reportingManager: 'Not applicable',
    contactWhileOnLeave: '+91 98220 44455',
    reason: 'Out-of-station travel.',
    attachments: ['itinerary.pdf'],
    decision: 'Rejected',
    decidedBy: 'HR Admin',
    approverRole: 'HR Admin',
  },
  {
    id: 'MGR-003',
    name: 'Tanya Kapoor',
    role: 'Manager',
    department: 'Design',
    leaveType: 'Sick Leave',
    fromDate: '2025-07-01',
    toDate: '2025-07-01',
    days: 1,
    dayType: 'First Half',
    reportingManager: 'Not applicable',
    contactWhileOnLeave: 'Not provided',
    reason: 'Medical appointment.',
    attachments: ['clinic-note.pdf'],
    decision: 'Approved',
    decidedBy: 'HR Admin',
    approverRole: 'HR Admin',
  },
  {
    id: 'HR-001',
    name: 'Meera Iyer',
    role: 'HR Admin',
    department: 'Human Resources',
    leaveType: 'Casual Leave',
    fromDate: '2025-07-03',
    toDate: '2025-07-03',
    days: 1,
    dayType: 'Full Day',
    reportingManager: 'Not applicable',
    contactWhileOnLeave: 'Not provided',
    reason: 'Personal commitment.',
    attachments: [],
    decision: 'Approved',
    decidedBy: 'Organization Admin',
    approverRole: 'Organization Admin',
  },
  {
    id: 'HR-002',
    name: 'Dev Malhotra',
    role: 'HR Admin',
    department: 'Human Resources',
    leaveType: 'Earned Leave',
    fromDate: '2025-07-05',
    toDate: '2025-07-07',
    days: 3,
    dayType: 'Full Day',
    reportingManager: 'Not applicable',
    contactWhileOnLeave: '+91 98111 22233',
    reason: 'Family visit.',
    attachments: ['travel-details.pdf'],
    decision: 'Rejected',
    decidedBy: 'Organization Admin',
    approverRole: 'Organization Admin',
  },
]

const decisionFilterOptions = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
]

const roleFilterOptions = [
  { value: 'All', label: 'All Roles' },
  { value: 'Employee', label: 'Employee' },
  { value: 'Manager', label: 'Manager' },
  { value: 'HR Admin', label: 'HR Admin' },
  { value: 'Other Admin', label: 'Other Admin' },
]

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

const formatLeavePeriod = (entry: LeaveHistoryEntry) =>
  entry.fromDate === entry.toDate
    ? formatDate(entry.fromDate)
    : `${formatDate(entry.fromDate)} – ${formatDate(entry.toDate)}`

const getDecidedByLabel = (entry: LeaveHistoryEntry, _employeeOnly = false) => {
  const value = entry.decidedBy.trim()
  const separatorIndex = value.indexOf(':')
  return separatorIndex >= 0 ? value.slice(separatorIndex + 1).trim() : value
}

const decisionClass = (decision: LeaveDecision) =>
  decision === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'

const LeaveHistoryDetails: React.FC<{
  entry: LeaveHistoryEntry
  onClose: () => void
  employeeOnly?: boolean
}> = ({ entry, onClose, employeeOnly = false }) => {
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
    { label: 'ID', value: entry.id },
    { label: 'Role', value: entry.role },
    { label: 'Department', value: entry.department },
    { label: 'Leave Type', value: entry.leaveType },
    { label: 'Day Type', value: entry.dayType },
    { label: 'Reporting Manager', value: entry.reportingManager },
    { label: 'Contact While on Leave', value: entry.contactWhileOnLeave },
    { label: 'Decision', value: entry.decision },
    { label: 'Decided By', value: getDecidedByLabel(entry, employeeOnly) },
  ]

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-history-details-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
              <History size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                {entry.role} Leave History · {entry.id}
              </p>
              <h2
                id="leave-history-details-title"
                className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                {entry.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-blue-100">{entry.department}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${decisionClass(entry.decision)}`}
            >
              {entry.decision}
            </span>
            <button
              type="button"
              aria-label="Close leave history details"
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
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E8EEFF] text-blue-700">
                  <CalendarDays size={19} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Leave Period</p>
                  <p className="mt-1 text-sm font-bold text-[#14226B] sm:text-base">
                    {formatLeavePeriod(entry)}
                  </p>
                </div>
              </div>
              <div className="min-w-[92px] rounded-xl bg-[#EEF3FF] px-4 py-2 text-center">
                <p className="text-xl font-extrabold text-[#14226B]">{entry.days}</p>
                <p className="text-[11px] font-semibold text-slate-500">
                  {entry.days === 1 ? 'day' : 'days'}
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

          <section className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
            <h3 className="text-sm font-bold text-[#14226B]">Reason for Leave</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {entry.reason}
            </p>
          </section>

          <section className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
              <Paperclip size={16} className="text-blue-600" />
              Attachments
            </h3>
            {entry.attachments.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {entry.attachments.map((attachment) => (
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
      </section>
    </div>,
    document.body,
  )
}

type LeaveHistoryProps = {
  entries?: LeaveHistoryEntry[]
  onStatusChange?: (entry: LeaveHistoryEntry, status: 'Pending' | LeaveDecision) => void
  employeeOnly?: boolean
}

const LeaveHistory: React.FC<LeaveHistoryProps> = ({ entries, onStatusChange, employeeOnly = false }) => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [roleFilter, setRoleFilter] = useState('All')
  const [selectedEntry, setSelectedEntry] = useState<LeaveHistoryEntry | null>(null)
  const historyScrollRef = useRef<HTMLDivElement>(null)

  const historyRows = entries ?? history
  const filteredHistory = historyRows.filter((entry) => {
    const normalizedSearch = search.trim().toLowerCase()
    const matchesSearch =
      entry.name.toLowerCase().includes(normalizedSearch) ||
      entry.id.toLowerCase().includes(normalizedSearch)
    const matchesDecision = filter === 'All' || entry.decision === filter
    const matchesRole = roleFilter === 'All' || entry.role === roleFilter
    return matchesSearch && matchesDecision && matchesRole
  })

  useEffect(() => {
    if (historyScrollRef.current) {
      historyScrollRef.current.scrollTop = 0
    }
  }, [search, filter, roleFilter, entries])

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 p-5">
        <History className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">Leave History</h2>
      </div>

      <div className="flex flex-nowrap items-center gap-3 px-5 pb-5">
        <div className="relative min-w-[220px] flex-[2]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or ID..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-center outline-none focus:border-blue-500"
          />
        </div>
        <div className="min-w-[150px] flex-1">
          <StyledSelect
            value={filter}
            onChange={setFilter}
            options={decisionFilterOptions}
            ariaLabel="Filter leave history by decision"
            triggerClassName="min-h-11 justify-center text-center"
          />
        </div>
        <div className="min-w-[150px] flex-1">
          <StyledSelect
            value={roleFilter}
            onChange={setRoleFilter}
            options={roleFilterOptions}
            ariaLabel="Filter leave history by role"
            triggerClassName="min-h-11 justify-center text-center"
          />
        </div>
      </div>

      <div className="mb-5 flex flex-col overflow-hidden" style={{ height: 460 }}>
        <div className="shrink-0 bg-blue-50 pr-[10px]">
          <table className="w-full table-fixed text-center text-sm">
            <thead className="bg-blue-50 text-slate-700">
            <tr>
              <th className="px-3 py-3 text-center">ID</th>
              <th className="px-3 py-3 text-center">Name</th>
              <th className="px-3 py-3 text-center">Leave Type</th>
              <th className="px-3 py-3 text-center">Dates</th>
              <th className="px-3 py-3 text-center align-middle">
                <span className="inline-block -translate-x-2">Days</span>
              </th>
              <th className="px-3 py-3 text-center align-middle">
                <span className="inline-block -translate-x-4">Decision</span>
              </th>
              <th className="px-3 py-3 text-center">Decided By</th>
              <th className="px-3 py-3 text-center align-middle">
                <span className="inline-block -translate-x-2">{onStatusChange ? 'Actions' : 'View'}</span>
              </th>
            </tr>
          </thead>
          </table>
        </div>
        <div
          ref={historyScrollRef}
          className="leave-requests-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-gutter:stable]"
        >
          <table className="w-full table-fixed text-center text-sm">
          <tbody className="divide-y divide-slate-100">
            {filteredHistory.map((entry) => (
              <tr
                key={entry.requestId ?? `${entry.id}-${entry.fromDate}`}
                className="h-[52px] hover:bg-slate-50"
              >
                <td className="whitespace-nowrap px-3 py-3 text-center align-middle">{entry.id}</td>
                <td className="px-3 py-3 text-center align-middle font-semibold text-slate-900">
                  {entry.name}
                </td>
                <td className="px-3 py-3 text-center align-middle">{entry.leaveType}</td>
                <td className="px-3 py-3 text-center align-middle">{formatLeavePeriod(entry)}</td>
                <td className="px-3 py-3 text-center align-middle">{entry.days}</td>
                <td className="px-3 py-3 text-center align-middle -translate-x-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${decisionClass(entry.decision)}`}
                  >
                    {entry.decision}
                  </span>
                </td>
                <td className="px-3 py-3 text-center align-middle">
                  {getDecidedByLabel(entry, employeeOnly)}
                </td>
                <td className="py-3 pl-0 pr-4 text-center align-middle">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedEntry(entry)}
                      title={`View ${entry.name}'s leave details`}
                      aria-label={`View ${entry.name}'s leave details`}
                      className="rounded-lg border border-blue-300 p-1.5 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>
                    {onStatusChange && entry.decision !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(entry, 'Approved')}
                        title="Approve request"
                        aria-label={`Approve ${entry.name}'s request`}
                        className="rounded-lg border border-green-300 p-1.5 text-green-600 hover:bg-green-50"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    {onStatusChange && entry.decision !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(entry, 'Rejected')}
                        title="Reject request"
                        aria-label={`Reject ${entry.name}'s request`}
                        className="rounded-lg border border-red-300 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <X size={16} />
                      </button>
                    )}
                    {onStatusChange && (
                      <button
                        type="button"
                        onClick={() => onStatusChange(entry, 'Pending')}
                        title="Move request to pending"
                        aria-label={`Move ${entry.name}'s request to pending`}
                        className="rounded-lg border border-blue-300 p-1.5 text-blue-600 hover:bg-blue-50"
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {filteredHistory.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No leave history found.
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>
      </div>

      {selectedEntry && (
        <LeaveHistoryDetails
          entry={selectedEntry}
          employeeOnly={employeeOnly}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  )
}

export default LeaveHistory
