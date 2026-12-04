import React from 'react'
import { Bell, CalendarDays, Search, UserRound } from 'lucide-react'

const AdminHeader: React.FC = () => {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

  return (
    <header className="px-4 pt-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <form
          role="search"
          autoComplete="off"
          onSubmit={(event) => event.preventDefault()}
          className="flex h-12 min-w-[180px] w-full max-w-[460px] flex-1 items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.12)]"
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

        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-2 whitespace-nowrap sm:gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-[#1D4ED8] shadow-[0_8px_24px_rgba(37,70,170,0.12)] transition hover:bg-blue-50"
          >
            <Bell size={20} />
          </button>

          <div className="hidden h-11 items-center gap-2 rounded-2xl border border-blue-200 bg-white px-3 shadow-[0_8px_24px_rgba(37,70,170,0.12)] md:flex md:px-4">
            <CalendarDays size={18} className="shrink-0 text-[#1D4ED8]" />
            <span className="text-sm font-semibold text-[#14226B]">{formattedDate}</span>
          </div>

          <div className="flex h-12 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-2.5 shadow-[0_8px_24px_rgba(37,70,170,0.12)]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
              <UserRound size={20} />
            </div>
            <div className="max-w-36 min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-[#14226B]">Administrator</p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#52658F]">HR Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
