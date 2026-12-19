import React from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  Megaphone,
  Plane,
  Search,
  Settings,
  ShieldCheck,
  Target,
  Trophy,
  UserPlus,
  UserRound,
  Users2,
  Wallet,
} from "lucide-react";
import { useEmployeeAuth } from "../../contexts/EmployeeAuthContext";
import { getProfileImageUrl } from "../../utils/getImageUrl";
import employeeApi from "../../lib/employeeApi";
import useMyAttendance from "../../hooks/useMyAttendance";
import useAttendanceNotifications from "../../hooks/useAttendanceNotifications";
import { useGlobalNotifications } from "../../hooks/useGlobalNotifications";
import type { EmployeeUser, ManagerDashboardData } from "../../types/Employee";
import { profileDisplayName, profileId, readSessionIdentity } from "../../lib/sessionIdentity";
import { getManagerProfileStorageKey, readManagerProfileEdits } from "./managerProfileStorage";

type PendingLeave = NonNullable<ManagerDashboardData["pendingLeaves"]>[number];

type SearchItem = { label: string; description: string; to: string; icon: React.ElementType };

const SEARCH_ITEMS: SearchItem[] = [
  { label: "Overview", description: "Overview of your team", to: "/manager", icon: LayoutDashboard },
  { label: "Assign Work", description: "Assign work and resolve queries", to: "/manager/assign-task", icon: UserPlus },
  { label: "Employee Management", description: "Manage employee records", to: "/manager/employee-management", icon: Users2 },
  { label: "Team", description: "View and manage team members", to: "/manager/team", icon: Users2 },
  { label: "Leave Management", description: "Approve and track leave requests", to: "/manager/leave-requests", icon: ClipboardList },
  { label: "Apply Leave", description: "Submit a leave request", to: "/manager/apply-leave", icon: CalendarPlus },
  { label: "Attendance", description: "Team attendance overview", to: "/manager/team-attendance", icon: CalendarCheck2 },
  { label: "Performance", description: "Team performance and reviews", to: "/manager/performance", icon: Trophy },
  { label: "My Salary", description: "View your salary records", to: "/manager/salary", icon: Wallet },
  { label: "Announcements", description: "Company and team updates", to: "/manager/announcements", icon: Megaphone },
  { label: "Holidays", description: "View upcoming and past holidays", to: "/manager/holidays", icon: CalendarDays },
  { label: "Reports", description: "Generate and export reports", to: "/manager/reports", icon: BarChart3 },
  { label: "Profile", description: "View and update your profile", to: "/manager/profile", icon: UserRound },
  { label: "Settings", description: "Manage your password and preferences", to: "/manager/settings", icon: Settings },
  { label: "Goals & Tasks", description: "Set goals and manage OKRs", to: "/manager/goals-tasks", icon: Target },
  { label: "Manage Shifts", description: "Working shift schedule", to: "/manager/manage-shifts", icon: Clock3 },
  { label: "Apply Leave", description: "Submit a leave request", to: "/manager/apply-leave", icon: Plane },
];

const useProfileImage = (imageUrl?: string) => {
  const [resolved, setResolved] = React.useState<{ imageUrl?: string; src: string }>({ src: "" });

  React.useEffect(() => {
    let active = true;
    if (!imageUrl) return;
    getProfileImageUrl(imageUrl).then(
      (src) => {
        if (active) setResolved({ imageUrl, src });
      },
      () => {
        if (active) setResolved({ imageUrl, src: "" });
      },
    );
    return () => {
      active = false;
    };
  }, [imageUrl]);

  return resolved.imageUrl === imageUrl ? resolved.src : "";
};

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
}

function leaveEmployeeName(employee: unknown) {
  if (typeof employee !== "object" || employee === null) return "Team member";
  const first = "firstName" in employee && typeof employee.firstName === "string" ? employee.firstName : "";
  const last = "lastName" in employee && typeof employee.lastName === "string" ? employee.lastName : "";
  return `${first} ${last}`.trim() || "Team member";
}

function leaveDate(value: unknown) {
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Pill + dot colours for the attendance status chip on the greeting banner.
const chipFor = (label: string) => {
  if (label === "On Break") return { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" };
  if (label === "On Leave") return { pill: "bg-blue-50 text-blue-700", dot: "bg-blue-500" };
  if (label === "Online") return { pill: "bg-green-100/80 text-green-700", dot: "bg-green-500" };
  return { pill: "bg-gray-100 text-gray-600", dot: "bg-gray-400" };
};

type HeaderProps = {
  notifications?: PendingLeave[];
  hideBanner?: boolean;
};

const Header: React.FC<HeaderProps> = ({ notifications = [], hideBanner = false }) => {
  const navigate = useNavigate();
  const { employee } = useEmployeeAuth();
  const [fetchedEmployee, setFetchedEmployee] = React.useState<EmployeeUser | null>(null);
  const { attendanceToday, checkedIn } = useMyAttendance();
  const {
    notifications: attendanceNotifications,
    unreadCount: attendanceUnreadCount,
    error: attendanceNotificationError,
    markAllRead,
  } = useAttendanceNotifications();
  const globalNotifications = useGlobalNotifications("Manager");
  const [query, setQuery] = React.useState("");
  const [openMenu, setOpenMenu] = React.useState<"search" | "notifications" | null>(null);
  const searchRef = React.useRef<HTMLFormElement>(null);
  const notificationsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let active = true;
    employeeApi
      .get<{ employee?: EmployeeUser }>("/me")
      .then(({ data }) => {
        if (!data?.employee) throw new Error("The signed-in manager profile response did not include a user.");
        if (active) setFetchedEmployee(data.employee);
      })
      .catch((error: unknown) => {
        console.error("Could not load the signed-in manager header profile.", error);
      });
    return () => {
      active = false;
    };
  }, []);

  const results = React.useMemo(() => {
    const text = query.trim().toLowerCase();
    const items = text
      ? SEARCH_ITEMS.filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(text))
      : SEARCH_ITEMS;
    return items.slice(0, 8);
  }, [query]);

  React.useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current?.contains(target) || notificationsRef.current?.contains(target)) return;
      setOpenMenu(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (openMenu === "notifications" && attendanceUnreadCount > 0) void markAllRead();
  }, [attendanceUnreadCount, markAllRead, openMenu]);

  const goTo = (to: string) => {
    navigate(to);
    setOpenMenu(null);
    setQuery("");
  };

  const sessionIdentity = readSessionIdentity();
  const managerProfile = employee ?? fetchedEmployee;
  const savedManagerEdits = readManagerProfileEdits(getManagerProfileStorageKey(managerProfile));
  const savedManagerName = `${savedManagerEdits.firstName ?? ""} ${savedManagerEdits.lastName ?? ""}`.trim();
  const managerName = savedManagerName || profileDisplayName(fetchedEmployee ?? employee, sessionIdentity, "Manager");
  const employeeId = profileId(managerProfile, sessionIdentity, "manager");
  const notificationCount = notifications.length + attendanceUnreadCount;

  const profileImage = useProfileImage(managerProfile?.profile?.imageUrl);
  const initials = `${managerProfile?.firstName?.[0] ?? ""}${managerProfile?.lastName?.[0] ?? ""}`.toUpperCase();
  const avatarNode = profileImage ? (
    <img src={profileImage} alt={managerName} className="h-full w-full object-cover" />
  ) : (
    <span className="text-sm font-bold text-[#1D4ED8]">
      {initials || <UserRound size={20} strokeWidth={1.8} />}
    </span>
  );

  const attendanceLabel = attendanceToday?.status === "on_break"
    ? "On Break"
    : attendanceToday?.status === "leave"
      ? "On Leave"
      : checkedIn
        ? "Online"
        : "Offline";
  const chip = chipFor(attendanceLabel);
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <>
      <header className="px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          {/* Module search */}
          <form
            ref={searchRef}
            role="search"
            autoComplete="off"
            onSubmit={(event) => event.preventDefault()}
            className="manager-module-search relative flex h-12 w-full max-w-[460px] flex-1 items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.14)] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100"
          >
            <Search size={20} className="shrink-0 text-[#1D4ED8]" />
            <input
              type="search"
              name="q"
              autoComplete="off"
              aria-label="Search modules"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpenMenu("search");
              }}
              onFocus={() => setOpenMenu("search")}
              onKeyDown={(event) => {
                if (event.key === "Enter" && results.length > 0) goTo(results[0].to);
              }}
              placeholder="Search modules..."
              className="manager-search-input w-full min-w-0 flex-1 border-0 bg-transparent text-sm text-[#14226B] outline-none placeholder:text-gray-400"
            />

            {openMenu === "search" && (
              <div className="absolute left-0 top-full z-50 mt-2 w-[min(360px,90vw)] overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xl">
                <div className="border-b border-blue-50 px-4 py-2.5 text-[11px] font-semibold text-[#8795AA]">
                  {query.trim() ? `Results for "${query.trim()}"` : "Quick navigation"}
                </div>
                <div className="max-h-[340px] overflow-y-auto p-1.5">
                  {results.length === 0 ? (
                    <p className="px-3 py-8 text-center text-[12px] text-[#8795AA]">No modules match your search.</p>
                  ) : (
                    results.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => goTo(item.to)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-[#F3F8FF]"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EEF3FD] text-[#2459A6]">
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[12px] font-bold text-[#10284A]">{item.label}</span>
                            <span className="block truncate text-[11px] text-[#8795AA]">{item.description}</span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </form>

          <div className="ml-auto flex shrink-0 flex-wrap items-center gap-3 whitespace-nowrap">
            {/* Notifications */}
            <div ref={notificationsRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={openMenu === "notifications"}
                onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-[#1D4ED8] shadow-[0_8px_24px_rgba(37,70,170,0.14)] transition hover:bg-blue-50"
              >
                <Bell size={20} />
                {notificationCount > 0 && (
                  <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#EF4444] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </span>
                )}
              </button>

              {openMenu === "notifications" && (
                <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-blue-50 px-4 py-3">
                    <p className="text-[13px] font-extrabold text-[#10284A]">Notifications</p>
                    <span className="rounded-full bg-[#EEF3FD] px-2 py-0.5 text-[10px] font-bold text-[#2459A6]">
                      {notificationCount} pending
                    </span>
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {attendanceNotificationError && (
                      <p role="alert" className="px-4 py-2 text-[11px] text-rose-600">{attendanceNotificationError}</p>
                    )}
                    {attendanceNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className="flex items-start gap-3 border-b border-blue-50 px-4 py-3"
                      >
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1F63E8]" />
                        <span className="min-w-0">
                          <span className="block text-[12px] font-bold text-[#10284A]">
                            Your attendance was updated to {notification.status.replace("_", " ")}.
                          </span>
                          <span className="mt-1 block text-[11px] text-[#617492]">
                            {leaveDate(notification.date)}
                          </span>
                        </span>
                      </div>
                    ))}
                    {globalNotifications.map((notification) => (
                      <div key={notification.id} className="flex items-start gap-3 border-b border-blue-50 px-4 py-3">
                        <Bell size={15} className="mt-0.5 shrink-0 text-[#1D4ED8]" />
                        <span className="min-w-0">
                          <span className="block text-[12px] font-bold text-[#10284A]">{notification.title}</span>
                          <span className="mt-1 block whitespace-pre-wrap break-words text-[11px] text-[#617492]">{notification.message}</span>
                          <span className="mt-1 block text-[10px] text-[#8795AA]">
                            {new Date(notification.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </span>
                      </div>
                    ))}
                    {notifications.length === 0 && attendanceNotifications.length === 0 && globalNotifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-[12px] text-[#8795AA]">No pending leave requests.</p>
                    ) : (
                      notifications.slice(0, 5).map((request, index) => (
                        <button
                          key={typeof request._id === "string" ? request._id : `notification-${index}`}
                          type="button"
                          onClick={() => goTo("/manager/leave-requests")}
                          className="flex w-full items-start gap-3 border-b border-blue-50 px-4 py-3 text-left transition hover:bg-[#F8FAFD] last:border-0"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFF1E3] text-[#E57F1F]">
                            <ClipboardCheck size={15} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[12px] font-bold text-[#10284A]">
                              {leaveEmployeeName(request.employee)}
                            </span>
                            <span className="block truncate text-[11px] text-[#617492]">
                              {String(request.leaveType)} · {leaveDate(request.fromDate)} – {leaveDate(request.toDate)}
                            </span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo("/manager/leave-requests")}
                    className="w-full border-t border-blue-50 px-4 py-2.5 text-[12px] font-bold text-[#2459A6] transition hover:bg-[#F3F8FF]"
                  >
                    View all leave requests
                  </button>
                </div>
              )}
            </div>

            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.14)]">
              <CalendarDays size={18} className="shrink-0 text-[#1D4ED8]" />
              <span className="text-sm font-semibold text-[#14226B]">{formattedDate}</span>
            </div>

            {/* Avatar */}
            <div className="flex h-12 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-2.5 shadow-[0_8px_24px_rgba(37,70,170,0.14)]">
              <div className="hms-avatar-glow flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4ECFF]">
                {avatarNode}
              </div>
              <div className="max-w-36 min-w-0 leading-tight">
                <p className="truncate text-sm font-bold text-[#14226B]">{managerName}</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-[#52658F]">
                  <ShieldCheck size={12} className="shrink-0 text-[#1D5BFF]" />
                  <span className="truncate">ID: {employeeId}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Greeting banner */}
      {!hideBanner && (
      <div className="relative mx-6 mt-5 flex min-h-[104px] flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />

        <div className="relative min-w-0">
          <h2 className="flex items-center gap-3 text-[22px] font-extrabold leading-tight text-[#14226B] sm:text-[24px]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
              <Users2 size={22} strokeWidth={2} />
            </span>
            <span>{greeting()}, {managerName}!</span>
          </h2>
          <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">Here's what's happening with your team today.</p>
        </div>

        <div className="relative flex shrink-0 flex-col items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/70 bg-gradient-to-r from-[#3478FF] to-[#173DA8] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_5px_16px_rgba(29,91,255,0.35)] ring-1 ring-white/70">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
              <Users2 size={12} strokeWidth={2.4} />
            </span>
            Manager
          </span>
          <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold ${chip.pill}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${chip.dot}`} />
            {attendanceLabel}
          </span>
        </div>
      </div>
      )}
    </>
  );
};

export default Header;