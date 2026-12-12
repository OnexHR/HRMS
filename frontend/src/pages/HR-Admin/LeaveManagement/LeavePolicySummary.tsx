import React, { useMemo, useState } from 'react'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BookOpen, Search, Users } from 'lucide-react'
import StyledSelect from '../../EmployeeDashboard/components/StyledSelect'
import { INITIAL_EMPLOYEES, INITIAL_MANAGERS } from '../directoryData'

type PersonRole = 'Employee' | 'Manager' | 'HR Admin' | 'Other Admin'
export type LeavePolicyKey = 'casual' | 'sick' | 'earned' | 'unpaid'

export type LeavePolicySummaryPerson = {
  id: string
  name: string
  role: PersonRole
  department: string
  demoProfile?: number
  usage?: Partial<Record<LeavePolicyKey, number>>
}

export type LeavePolicySummaryItem = {
  key: LeavePolicyKey
  name: string
  days: string
  detail: string
  total: number | null
  color: string
}

const demoUsageProfiles: Record<LeavePolicyKey, number>[] = [
  { casual: 2, sick: 1, earned: 3, unpaid: 0 },
  { casual: 5, sick: 3, earned: 6, unpaid: 0 },
  { casual: 8, sick: 2, earned: 10, unpaid: 0 },
  { casual: 3, sick: 6, earned: 4, unpaid: 0 },
  { casual: 6, sick: 0, earned: 8, unpaid: 0 },
]

const people: LeavePolicySummaryPerson[] = [
  ...INITIAL_EMPLOYEES.map((person, index) => ({
    id: `employee-${person.employeeCode}`,
    name: person.name,
    role: 'Employee' as const,
    department: person.department,
    demoProfile: index % demoUsageProfiles.length,
  })),
  ...INITIAL_MANAGERS.map((person, index) => ({
    id: `manager-${person.employeeCode}`,
    name: person.name,
    role: 'Manager' as const,
    department: person.department,
    demoProfile: (index + 2) % demoUsageProfiles.length,
  })),
  {
    id: 'hr-admin-001',
    name: 'Meera Iyer',
    role: 'HR Admin',
    department: 'Human Resources',
    demoProfile: 3,
  },
  {
    id: 'hr-admin-002',
    name: 'Dev Malhotra',
    role: 'HR Admin',
    department: 'Human Resources',
    demoProfile: 4,
  },
]

const policies: LeavePolicySummaryItem[] = [
  {
    key: 'casual',
    name: 'Casual Leave',
    days: '12 days / year',
    detail: 'Short planned absences · apply 1 day in advance.',
    total: 12,
    color: 'bg-blue-500',
  },
  {
    key: 'sick',
    name: 'Sick Leave',
    days: '10 days / year',
    detail: 'For illness or medical needs · inform your manager on the day.',
    total: 10,
    color: 'bg-green-500',
  },
  {
    key: 'earned',
    name: 'Earned Leave',
    days: '15 days / year',
    detail: 'Accrued monthly · request at least 3 days ahead.',
    total: 15,
    color: 'bg-purple-500',
  },
  {
    key: 'unpaid',
    name: 'Unpaid Leave',
    days: 'On approval',
    detail: 'Leave without pay · requires manager and HR approval.',
    total: null,
    color: 'bg-orange-500',
  },
]

const roleOptions = [
  { value: 'All', label: 'All Roles' },
  { value: 'Employee', label: 'Employee' },
  { value: 'Manager', label: 'Manager' },
  { value: 'HR Admin', label: 'HR Admin' },
  { value: 'Other Admin', label: 'Other Admin' },
]

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

type LeavePolicySummaryProps = {
  people?: LeavePolicySummaryPerson[]
  policies?: LeavePolicySummaryItem[]
  employeeOnly?: boolean
}

const LeavePolicySummary: React.FC<LeavePolicySummaryProps> = ({
  people: peopleProp,
  policies: policiesProp,
}) => {
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [selectedPerson, setSelectedPerson] = useState<LeavePolicySummaryPerson | null>(null)
  const peopleRows = peopleProp ?? people
  const policyRows = policiesProp ?? policies

  useEffect(() => {
    setSelectedPerson(null)
  }, [location.pathname])

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase()
    return peopleRows.filter((person) => {
      const matchesSearch =
        person.name.toLowerCase().includes(query) || person.id.toLowerCase().includes(query)
      const matchesRole = roleFilter === 'All' || person.role === roleFilter
      return matchesSearch && matchesRole
    })
  }, [peopleRows, roleFilter, search])

  useEffect(() => {
    if (
      selectedPerson &&
      !filteredPeople.some((person) => person.id === selectedPerson.id)
    ) {
      setSelectedPerson(null)
    }
  }, [filteredPeople, selectedPerson])

  const selectedPersonRow = selectedPerson
    ? peopleRows.find((person) => person.id === selectedPerson.id) ?? null
    : null
  const selectedUsage = selectedPersonRow
    ? selectedPersonRow.usage ??
      (selectedPersonRow.demoProfile === undefined
        ? null
        : demoUsageProfiles[selectedPersonRow.demoProfile])
    : null

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">Leave Policy Summary</h2>
      </div>

      <div className="flex items-stretch gap-5">
        <aside
          className="flex min-w-0 flex-col rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4"
          style={{ flex: 2 }}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <h3 className="text-sm font-bold text-[#14226B]">People</h3>
            </div>
            <span className="rounded-full bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              {filteredPeople.length}
            </span>
          </div>

          <div className="mt-3 flex min-w-0 items-center gap-2">
            <label className="relative block min-w-0" style={{ flex: 1.25 }}>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name..."
                aria-label="Search people by name or ID"
                className="h-11 w-full rounded-xl border border-blue-100 bg-white pl-9 pr-3 text-sm text-[#14226B] outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
            </label>
            <div className="min-w-0" style={{ flex: 1 }}>
              <StyledSelect
                value={roleFilter}
                onChange={setRoleFilter}
                options={roleOptions}
                ariaLabel="Filter people by role"
                triggerClassName="h-11 min-h-11 py-0 pl-3 pr-9"
              />
            </div>
          </div>

          <div
            aria-label="People list"
            className="leave-policy-people-scrollbar mt-3 space-y-2 pr-1"
            style={{
              height: 328,
              minHeight: 328,
              maxHeight: 328,
              flexShrink: 0,
            }}
          >
            {filteredPeople.map((person) => {
              const isSelected = selectedPersonRow?.id === person.id
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPerson(person)}
                  className={`flex h-12 w-full items-center gap-3 rounded-xl border px-3 text-left transition ${
                    isSelected
                      ? 'border-blue-300 bg-blue-100/80 shadow-sm'
                      : 'border-transparent bg-white hover:border-blue-100 hover:bg-blue-50'
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700">
                    {getInitials(person.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {person.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {person.role} · {person.department}
                    </span>
                  </span>
                </button>
              )
            })}

            {filteredPeople.length === 0 && (
              <p className="rounded-xl border border-dashed border-blue-200 bg-white px-3 py-6 text-center text-xs text-slate-500">
                No people match your search.
              </p>
            )}
          </div>
        </aside>

        <div
          className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5"
          style={{ flex: 3 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <BookOpen size={19} />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-[#14226B]">
                  {selectedPersonRow ? `${selectedPersonRow.name}'s Leave Summary` : 'Leave Summary'}
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {selectedPersonRow
                    ? `${selectedPersonRow.role} · ${selectedPersonRow.department}`
                    : 'Select a person to view their leave usage'}
                </p>
              </div>
            </div>
            {selectedPersonRow && !peopleProp && (
              <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                Demo values
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-1 flex-col justify-between">
            {policyRows.map((policy) => {
              const used = selectedUsage?.[policy.key] ?? 0
              const percentage =
                selectedUsage && policy.total ? Math.min((used / policy.total) * 100, 100) : 0

              return (
                <div key={policy.key} className="py-1.5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{policy.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{policy.days}</p>
                      <p className="mt-1 truncate text-[11px] text-slate-500">{policy.detail}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-600">
                      {selectedUsage && policy.total ? `${used}/${policy.total} used` : '—'}
                    </span>
                  </div>

                  {policy.total ? (
                    <div
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`${policy.name} used`}
                      aria-valuemin={0}
                      aria-valuemax={policy.total}
                      aria-valuenow={used}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${policy.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>

        </div>
      </div>
    </section>
  )
}

export default LeavePolicySummary
