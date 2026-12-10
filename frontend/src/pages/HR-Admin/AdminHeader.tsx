import React from 'react'
import { Bell, CalendarDays, Search, ShieldCheck, UserRound } from 'lucide-react'
import { useEmployeeAuth } from '../../contexts/EmployeeAuthContext'
import employeeApi from '../../lib/employeeApi'
import { profileDisplayName, profileId, readSessionIdentity } from '../../lib/sessionIdentity'
import type { EmployeeUser } from '../../types/Employee'

const AdminHeader: React.FC = () => {
  const { employee } = useEmployeeAuth()
  const [fetchedAdmin, setFetchedAdmin] = React.useState<EmployeeUser | null>(null)
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())
  const sessionIdentity = readSessionIdentity()
  const adminProfile = fetchedAdmin ?? employee
  const adminName = profileDisplayName(adminProfile, sessionIdentity, 'HR Admin')
  const adminId = profileId(adminProfile, sessionIdentity)

  React.useEffect(() => {
    let active = true
    employeeApi
      .get<{ employee?: EmployeeUser }>('/me')
      .then(({ data }) => {
        if (!data?.employee) throw new Error('The signed-in profile response did not include a user.')
        if (active) setFetchedAdmin(data.employee)
      })
      .catch((error: unknown) => {
        console.error('Could not load the signed-in HR Admin header profile.', error)
      })
    return () => {
      active = false
    }
  }, [])

  const attendanceLabel =
    attendanceToday?.status === 'on_break'
      ? 'On Break'
      : attendanceToday?.status === 'leave'
        ? 'On Leave'
        : checkedIn
          ? 'Online'
          : 'Offline'
  const chip = chipFor(attendanceLabel)

  return (
    <header className="px-4 pt-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <form
          role="search"
          autoComplete="off"
          onSubmit={(event) => event.preventDefault()}
          className="flex h-12 min-w-[180px] w-full max-w-[460px] flex-1 items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.12)] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100"
        >
          <Search size={20} className="shrink-0 text-[#1D4ED8]" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            onSubmit={(event) => event.preventDefault()}
            className="flex h-12 w-full max-w-[460px] flex-1 items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.14)]"
          >
            <Search size={20} className="shrink-0 text-[#1D4ED8]" />
            <input
              type="search"
              name="q"
              autoComplete="off"
              placeholder="Search anything..."
              className="w-full bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400"
            />
          </form>

          <div className="ml-auto flex shrink-0 flex-wrap items-center gap-3 whitespace-nowrap">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-[#1D4ED8] shadow-[0_8px_24px_rgba(37,70,170,0.14)] transition hover:bg-blue-50"
            >
              <Bell size={20} />
            </button>

          <div className="flex h-14 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-2.5 shadow-[0_8px_24px_rgba(37,70,170,0.12)]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
              <UserRound size={20} />
            </div>
            <div className="max-w-36 min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-[#14226B]">{adminName}</p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-[#52658F]">
                <ShieldCheck size={11} className="shrink-0 text-[#1D4ED8]" />
                <span className="truncate">ID: {adminId}</span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {!isOverview ? null : (
        <div className="relative mx-6 mt-5 flex min-h-[104px] flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
          <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />

          <div className="relative min-w-0">
            <h2 className="flex items-center gap-2 text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
              {greeting()}, Administrator!
            </h2>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">Here's what's happening with your organization today.</p>
          </div>

          <div className="relative flex shrink-0 flex-col items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/70 bg-gradient-to-r from-[#3478FF] to-[#173DA8] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_5px_16px_rgba(29,91,255,0.35)] ring-1 ring-white/70">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <UserRound size={12} strokeWidth={2.4} />
              </span>
              HR Admin
            </span>
            <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold ${chip.pill}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${chip.dot}`} />
              {attendanceLabel}
            </span>
          </div>
        </div>
      )}
    </>
  )
}

export default AdminHeader