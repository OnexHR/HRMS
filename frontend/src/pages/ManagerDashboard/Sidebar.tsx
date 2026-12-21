import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  CalendarClock,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Target,
  Trophy,
  X,
  UserPlus,
  UserRound,
  Users2,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useEmployeeAuth } from "../../contexts/EmployeeAuthContext";
import { useSidebarScroll } from "../../hooks/useSidebarScroll";
import logo from "../../assets/OnexHRLogo.png";

type SidebarProps = {
  active?:
  | "dashboard"
  | "worklist"
  | "assign-task"
  | "employee-management"
  | "team-members"
  | "salary"
  | "holidays"
    | "leave-requests"
    | "apply-leave"
    | "team-attendance"
    | "performance"
    | "reports"
    | "manage-shifts"
    | "goals"
    | "announcements"
    | "help-support"
    | "profile"
    | "settings";
};

const Sidebar: React.FC<SidebarProps> = ({ active = "dashboard" }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { logout: employeeLogout } = useEmployeeAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navRef = React.useRef<HTMLElement | null>(null);
  useSidebarScroll("manager", navRef);

  const navItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard, to: "/manager" },
    { id: "worklist", label: "Worklist", icon: ClipboardList, to: "/manager/worklist" },
    { id: "assign-task", label: "Assign Work", icon: UserPlus, to: "/manager/assign-task" },
    { id: "employee-management", label: "Employee Management", icon: Users2, to: "/manager/employee-management" },
    { id: "team-members", label: "Team", icon: Users2, to: "/manager/team" },
    { id: "team-attendance", label: "Attendance", icon: CalendarCheck2, to: "/manager/team-attendance" },
    { id: "leave-requests", label: "Leave Management", icon: ClipboardList, to: "/manager/leave-requests" },
    { id: "apply-leave", label: "Apply Leave", icon: CalendarPlus, to: "/manager/apply-leave" },
    { id: "performance", label: "Performance", icon: Trophy, to: "/manager/performance" },
    { id: "announcements", label: "Announcements", icon: Megaphone, to: "/manager/announcements" },
    { id: "holidays", label: "Holidays", icon: CalendarDays, to: "/manager/holidays" },
    { id: "salary", label: "My Salary", icon: Wallet, to: "/manager/salary" },
    { id: "reports", label: "Reports", icon: BarChart3, to: "/manager/reports" },
    { id: "goals", label: "Goals & Tasks", icon: Target, to: "/manager/goals-tasks" },
    { id: "manage-shifts", label: "Manage Shifts", icon: Clock3, to: "/manager/manage-shifts" },
    { id: "profile", label: "Profile", icon: UserRound, to: "/manager/profile" },
    { id: "settings", label: "Settings", icon: Settings, to: "/manager/settings" },
    { id: "help-support", label: "Help & Support", icon: CircleHelp, to: "/manager/help-support" },
  ] as const;
  const activeAliases: Record<string, string[]> = {
    "team-attendance": ["manage-shifts"],
  };

  React.useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    employeeLogout();
    logout();
    navigate("/");
  };

  return (
    <>
    {mobileOpen && (
      <button
        type="button"
        aria-label="Close manager navigation"
        onClick={() => setMobileOpen(false)}
        className="manager-mobile-nav-backdrop"
      />
    )}
    <button
      type="button"
      aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
      aria-expanded={mobileOpen}
      aria-controls="manager-navigation"
      onClick={() => setMobileOpen((open) => !open)}
      className="manager-mobile-nav-toggle"
    >
      {mobileOpen ? <X size={20} /> : <Menu size={20} />}
    </button>
    <aside className={`fixed left-0 top-0 z-30 flex h-screen w-60 min-w-[15rem] shrink-0 flex-col overflow-hidden overscroll-none rounded-r-xl border-r border-blue-950/20 bg-gradient-to-b from-[#0B1F4D] via-[#123A85] to-[#1D4ED8] text-white shadow-lg${mobileOpen ? " manager-mobile-nav-open" : ""}`}>
      <div className="flex h-24 shrink-0 items-center justify-center px-5">
        <div className="flex min-w-0 items-center justify-center">
          <div className="employee-sidebar-logo translate-y-3">
            <Link to="/" className="relative z-10 flex h-full w-full items-center justify-center">
              <img src={logo} alt="OnexHR" className="h-12 w-auto object-contain opacity-90 md:h-14" />
            </Link>
          </div>
        </div>
      </div>

      <nav
        id="manager-navigation"
        aria-label="Manager navigation"
        ref={navRef}
        className="mt-6 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-4 pb-2"
      >
        {navItems.map((item) => {
          const isActive = item.id === active || (activeAliases[active]?.includes(item.id) ?? false);
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] transition ${
                isActive
                  ? "bg-white font-semibold text-[#1D4ED8] shadow-md ring-1 ring-blue-100"
                  : "font-medium text-blue-50 hover:bg-white/10"
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/15 px-4 pb-4 pt-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] font-medium text-blue-50 transition hover:bg-rose-500/20 hover:text-rose-100"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;