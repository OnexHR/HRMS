import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  ClipboardPlus,
  CircleHelp,
  HeartHandshake,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Settings,
  UserRound,
  UserRoundCheck,
  UserRoundCog,
  Users,
  Wallet,
  WalletCards,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useEmployeeAuth } from '../../contexts/EmployeeAuthContext'
import { useSidebarScroll } from '../../hooks/useSidebarScroll'
import logo from '../../assets/OnexHRLogo.png'

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/admin', end: true },
  { name: 'Worklist', icon: ListChecks, path: '/admin/worklist' },
  { name: 'Assign Work', icon: ClipboardPlus, path: '/admin/assign-task' },
  { name: 'Employee Management', icon: Users, path: '/admin/employees' },
  { name: 'Manager Management', icon: UserRoundCog, path: '/admin/managers' },
  { name: 'Recruitment & Hiring', icon: BriefcaseBusiness, path: '/admin/recruitment' },
  { name: 'Onboarding & Offboarding', icon: UserRoundCheck, path: '/admin/onboarding' },
  { name: 'Attendance', icon: CalendarCheck, path: '/admin/attendance' },
  { name: 'Leave Management', icon: CalendarDays, path: '/admin/leaves' },
  { name: 'Leave Request', icon: CalendarPlus, path: '/admin/leave-request' },
  { name: 'Employee Engagement', icon: HeartHandshake, path: '/admin/engagement' },
  { name: 'Announcements', icon: Megaphone, path: '/admin/announcements' },
  { name: 'Holidays', icon: CalendarDays, path: '/admin/holidays' },
  { name: 'Payroll & Compensation', icon: Wallet, path: '/admin/payroll' },
  { name: 'My Salary', icon: WalletCards, path: '/admin/salary' },
  { name: 'Leave Request', icon: CalendarPlus, path: '/admin/leave-request' },
  { name: 'Profile', icon: UserRound, path: '/admin/profile' },
  { name: 'Settings', icon: Settings, path: '/admin/settings' },
  { name: 'Help & Support', icon: CircleHelp, path: '/admin/help-support' },
]

const AdminSidebar: React.FC = () => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { logout: employeeLogout } = useEmployeeAuth()
  const navRef = React.useRef<HTMLElement | null>(null)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  useSidebarScroll('admin', navRef)

  const handleLogout = () => {
    setMobileOpen(false)
    employeeLogout()
    logout()
    navigate('/')
  }

  return (
    <>
      {mobileOpen && (
        <button type="button" aria-label="Close admin navigation" onClick={() => setMobileOpen(false)} className="admin-mobile-nav-backdrop" />
      )}
      <button
        type="button"
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
        className="admin-mobile-nav-toggle"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    <aside className={`admin-sidebar fixed left-0 top-0 z-30 flex h-screen w-60 min-w-[15rem] shrink-0 flex-col overflow-hidden overscroll-none rounded-r-xl border-r border-blue-950/20 bg-gradient-to-b from-[#0B1F4D] via-[#123A85] to-[#1D4ED8] text-white shadow-lg${mobileOpen ? " admin-mobile-nav-open" : ""}`}>
      <div className="flex h-24 shrink-0 items-center justify-center px-5">
        <div className="employee-sidebar-logo translate-y-3">
          <Link to="/" className="relative z-10 flex h-full w-full items-center justify-center">
            <img
              src={logo}
              alt="OnexHR"
              className="h-12 w-auto object-contain opacity-90 md:h-14"
            />
          </Link>
        </div>
      </div>

      <nav
        ref={navRef}
        aria-label="Admin navigation"
        className="mt-6 min-h-0 flex-1 space-y-2 overflow-y-auto px-4"
      >
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] transition ${
                  isActive
                    ? 'bg-white font-semibold text-[#1D4ED8] shadow-md ring-1 ring-blue-100'
                    : 'font-medium text-blue-50 hover:bg-white/10'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="admin-sidebar-footer shrink-0 border-t border-white/15 px-4 pb-4 pt-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-medium text-blue-50 transition hover:bg-rose-500/20 hover:text-rose-100"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
    </>
  )
}

export default AdminSidebar
