import React from 'react'
import { Bell, CalendarDays, Search, ShieldCheck, UserRound } from 'lucide-react'
import { useEmployeeAuth } from '../../contexts/EmployeeAuthContext'
import employeeApi from '../../lib/employeeApi'
import { profileDisplayName, profileId, readSessionIdentity } from '../../lib/sessionIdentity'
import { readHrAdminProfileName } from './Profile/hrAdminProfileStorage'
import type { EmployeeUser } from '../../types/Employee'
import { useGlobalNotifications } from '../../hooks/useGlobalNotifications'

const AdminHeader: React.FC = () => {
  const { employee } = useEmployeeAuth()
  const [fetchedAdmin, setFetchedAdmin] = React.useState<EmployeeUser | null>(null)
  const [notificationsOpen, setNotificationsOpen] = React.useState(false)
  const globalNotifications = useGlobalNotifications('HR Admin')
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
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-[#1D4ED8] shadow-[0_8px_24px_rgba(37,70,170,0.14)] transition hover:bg-blue-50"
            >
              <Bell size={20} />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,90vw)] overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xl">
                <p className="border-b border-blue-50 px-4 py-3 text-sm font-bold text-[#14226B]">Notifications</p>
                <div className="max-h-72 overflow-y-auto">
                  {globalNotifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-gray-500">No new notifications.</p>
                  ) : globalNotifications.map((notification) => (
                    <div key={notification.id} className="flex items-start gap-3 border-b border-blue-50 px-4 py-3 last:border-0">
                      <Bell size={15} className="mt-0.5 shrink-0 text-[#1D4ED8]" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#14226B]">{notification.title}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-[11px] text-gray-600">{notification.message}</p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          {new Date(notification.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.14)]">
            <CalendarDays size={18} className="shrink-0 text-[#1D4ED8]" />
            <span className="text-sm font-semibold text-[#14226B]">{formattedDate}</span>
          </div>

          <div className="flex h-14 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-2.5 shadow-[0_8px_24px_rgba(37,70,170,0.12)]">
            <div className="hms-avatar-glow flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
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