import React from 'react'
import { Bell, CalendarDays, Search, ShieldCheck, UserRound } from 'lucide-react'
import { useEmployeeAuth } from '../../contexts/EmployeeAuthContext'
import employeeApi from '../../lib/employeeApi'
import { profileDisplayName, profileId, readSessionIdentity } from '../../lib/sessionIdentity'
import { readHrAdminProfileName } from './Profile/hrAdminProfileStorage'
import type { EmployeeUser } from '../../types/Employee'

const AdminHeader: React.FC = () => {
  const { employee } = useEmployeeAuth()
  const [fetchedAdmin, setFetchedAdmin] = React.useState<EmployeeUser | null>(null)
  const sessionIdentity = readSessionIdentity()
  const adminProfile = fetchedAdmin ?? employee
  const adminName =
    readHrAdminProfileName(adminProfile) ||
    profileDisplayName(adminProfile, sessionIdentity, 'HR Admin')
  const adminId = profileId(adminProfile, sessionIdentity, 'admin')
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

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
            placeholder="Search anything..."
            className="w-full min-w-0 flex-1 bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400"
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

          <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.14)]">
            <CalendarDays size={18} className="shrink-0 text-[#1D4ED8]" />
            <span className="text-sm font-semibold text-[#14226B]">{formattedDate}</span>
          </div>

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
      </div>
    </header>
  )
}

export default AdminHeader