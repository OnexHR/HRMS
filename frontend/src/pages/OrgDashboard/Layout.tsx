/**
 * Organization dashboard shell and shared UI building blocks.
 */
import React from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, CalendarDays, Check, ClipboardCheck, Eye, LogOut, Search, ShieldCheck, UserRound, X } from "lucide-react";
import logo from "../../assets/OnexHRLogo.png";
import { Avatar, Donut, Pager } from "../ManagerDashboard/ui";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import { NAV, ORG_ROOT, SHORTCUTS, orgPath } from "./data";
import { useOrg } from "./store";
import UnifiedStatCard from "../../components/UnifiedStatCard";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import { useSidebarScroll } from "../../hooks/useSidebarScroll";
import { readSessionIdentity } from "../../lib/sessionIdentity";
import { getFounderDesignation } from "./designationUtils";
import { useSynchronizedBadgeShine } from "./useSynchronizedBadgeShine";
import { useGlobalNotifications } from "../../hooks/useGlobalNotifications";

/* ---------- navigation ---------- */
export function Sidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const section = pathname.replace(/^\/org\/?/, "").split("/")[0];
  const navRef = React.useRef<HTMLElement | null>(null);
  useSidebarScroll("org", navRef);

  return (
    <aside className="admin-sidebar fixed left-0 top-0 z-30 flex h-screen w-16 flex-col overflow-hidden overscroll-none rounded-r-xl border-r border-blue-950/20 bg-gradient-to-b from-[#0B1F4D] via-[#123A85] to-[#1D4ED8] text-white shadow-lg md:w-60">
      <div className="flex h-24 shrink-0 items-center justify-center px-2 md:px-5">
        <div className="employee-sidebar-logo translate-y-3">
          <Link to={ORG_ROOT} className="relative z-10 flex h-full w-full items-center justify-center">
            <img src={logo} alt="OnexHR" className="h-9 w-9 object-contain opacity-90 md:h-14 md:w-auto" />
          </Link>
        </div>
      </div>

      <nav ref={navRef} aria-label="Organization dashboard" className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto px-2 pb-3 md:mt-10 md:px-4">
        {NAV.map((item) => {
          const isActive = item.path === section;
          const Icon = item.icon;
          const label = item.path === "employees" ? "Employees" : item.label;
          return (
            <Link
              key={item.label}
              to={orgPath(item.path)}
              title={label}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 w-full items-center justify-center gap-3 rounded-xl px-2 py-3 text-left text-[13px] transition md:justify-start md:px-4 md:text-[15px] ${
                isActive
                  ? "bg-white font-semibold text-[#1D4ED8] shadow-md ring-1 ring-blue-100"
                  : "font-medium text-blue-50 hover:bg-white/10"
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 2} className="shrink-0" />
              <span className="hidden min-w-0 flex-1 whitespace-normal break-words leading-tight md:inline">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer shrink-0 border-t border-white/15 px-2 pb-3 pt-2 md:px-4 md:pb-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          title="Logout"
          className="flex w-full items-center justify-center gap-3 rounded-xl px-2 py-3 text-left text-[13px] font-medium text-blue-50 transition hover:bg-rose-500/20 hover:text-rose-100 md:justify-start md:px-4 md:text-[15px]"
        >
          <LogOut size={19} />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>

    </aside>
  );
}

/* ---------- top bar ---------- */
export function Header() {
  const navigate = useNavigate();
  const { data, nameOf } = useOrg();
  const globalNotifications = useGlobalNotifications("Organization Admin");
  const sessionIdentity = readSessionIdentity();
  const identityName =
    sessionIdentity.fullName ||
    sessionIdentity.name ||
    `${sessionIdentity.firstName ?? ""} ${sessionIdentity.lastName ?? ""}`.trim();
  const usableIdentityName = ["organization", "organization admin"].includes(identityName.toLowerCase())
    ? ""
    : identityName;
  const identityEmail = sessionIdentity.email?.toLowerCase();
  const identityDesignation = sessionIdentity.designation || sessionIdentity.title || "";
  const founderByEmail = Boolean(identityEmail && data.admin.email.toLowerCase() === identityEmail);
  const founderByName = Boolean(
    usableIdentityName && data.admin.name.toLowerCase() === usableIdentityName.toLowerCase(),
  );
  const sessionRole = (sessionIdentity.sourceRole || sessionIdentity.role)?.toLowerCase().replace(/[\s_-]+/g, "") || "";
  const isFounderSession =
    founderByEmail ||
    founderByName ||
    sessionRole.includes("founder") ||
    identityDesignation.toLowerCase().includes("founder");
  const isOrganizationAdminSession =
    ["organizationadmin", "orgadmin", "cofounder"].includes(sessionRole);
  const adminById = sessionIdentity.id
    ? data.coFounders.find((admin) => admin.id === sessionIdentity.id)
    : undefined;
  const adminByDatabaseId = sessionIdentity._id
    ? data.coFounders.find((admin) => admin.id === sessionIdentity._id)
    : undefined;
  const adminByEmail = identityEmail
    ? data.coFounders.find((admin) => admin.email.toLowerCase() === identityEmail)
    : undefined;
  const adminByName = usableIdentityName
    ? data.coFounders.find((admin) => admin.name.toLowerCase() === usableIdentityName.toLowerCase())
    : undefined;
  const userAddedAdmins = data.coFounders.filter((admin) => !admin.id.startsWith("COF-DEMO-"));
  const currentOrganizationAdmin =
    adminById ??
    adminByDatabaseId ??
    adminByEmail ??
    adminByName ??
    (isOrganizationAdminSession && userAddedAdmins.length === 1 ? userAddedAdmins[0] : undefined);
  const activeProfile = isFounderSession || !currentOrganizationAdmin ? data.admin : currentOrganizationAdmin;
  const organizationName =
    sessionIdentity.organizationName ||
    data.company.name ||
    "Organization";
  const adminDisplayName =
    activeProfile.name ||
    usableIdentityName ||
    sessionIdentity.email?.split("@")[0] ||
    organizationName;
  const primaryDesignation = activeProfile === data.admin
    ? getFounderDesignation(activeProfile.title, activeProfile.role)
    : activeProfile.title || identityDesignation || "Organization Admin";
  const secondaryDesignation = activeProfile.secondaryTitle || "";
  const profileDesignation = [primaryDesignation, secondaryDesignation].filter(Boolean).join(" & ");
  const [query, setQuery] = React.useState("");
  const [openMenu, setOpenMenu] = React.useState<"search" | "notifications" | null>(null);
  const ref = React.useRef<HTMLElement>(null);
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  const results = React.useMemo(() => {
    const text = query.trim().toLowerCase();
    const pages = [
      ...NAV.map((n) => ({ key: n.label, label: n.label, description: n.description, to: orgPath(n.path), icon: n.icon })),
      ...SHORTCUTS.map((s) => ({ key: s.to, ...s })),
    ];
    const people = data.employees.map((e) => ({ key: e.id, label: e.name, description: `${e.designation} · ${e.department}`, to: `${orgPath("employees")}?q=${encodeURIComponent(e.name)}`, icon: UserRound }));
    const all = text ? [...pages, ...people].filter((i) => `${i.label} ${i.description}`.toLowerCase().includes(text)) : pages;
    return all.slice(0, 8);
  }, [query, data.employees]);

  const pending = [
    ...data.leaves.filter((l) => l.status === "Pending").map((l) => ({ id: l.id, title: nameOf(l.employeeId), detail: `${l.type} · ${l.days} day${l.days > 1 ? "s" : ""}`, to: orgPath("leaves") })),
    ...data.regularizations.filter((r) => r.status === "Pending").map((r) => ({ id: r.id, title: nameOf(r.employeeId), detail: `Attendance regularization · ${r.date}`, to: `${orgPath("attendance")}?tab=regularizations` })),
  ];
  const recentLeaveUpdates = data.activity
    .filter((activity) => activity.text.toLowerCase().includes("leave request · by "))
    .slice(0, 5);

  React.useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpenMenu(null);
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

  const goTo = (to: string) => {
    navigate(to);
    setOpenMenu(null);
    setQuery("");
  };
  return (
    <header ref={ref} className="px-4 pt-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <form
          role="search"
          autoComplete="off"
          onSubmit={(event) => event.preventDefault()}
          className="relative flex h-12 min-w-[180px] w-full max-w-[460px] flex-1 items-center gap-3 rounded-2xl border border-blue-200 bg-white px-4 shadow-[0_8px_24px_rgba(37,70,170,0.12)] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100"
        >
          <Search size={20} className="shrink-0 text-[#1D4ED8]" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            aria-label="Search modules and employees"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setOpenMenu("search"); }}
            onFocus={() => setOpenMenu("search")}
            onKeyDown={(event) => { if (event.key === "Enter" && results.length > 0) { event.preventDefault(); goTo(results[0].to); } }}
            placeholder="Search anything..."
            className="w-full bg-transparent text-sm text-gray-600 outline-none placeholder:text-gray-400"
          />

          {openMenu === "search" && (
            <div className="absolute left-0 top-full z-50 mt-2 w-[min(460px,90vw)] overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xl">
              <div className="border-b border-blue-50 px-4 py-2.5 text-xs font-semibold text-slate-500">
                {query.trim() ? `Results for "${query.trim()}"` : "Quick navigation"}
              </div>
              <div className="max-h-[340px] overflow-y-auto p-2">
                {results.length === 0 ? (
                  <p className="px-3 py-8 text-center text-xs text-slate-500">Nothing matches “{query.trim()}”. Try a module name or an employee's name.</p>
                ) : (
                  results.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button key={item.key} type="button" onClick={() => goTo(item.to)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-blue-50">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon size={16} /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-blue-950">{item.label}</span>
                          <span className="block truncate text-[11px] text-slate-500">{item.description}</span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </form>

        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-2 whitespace-nowrap sm:gap-3">
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={openMenu === "notifications"}
              onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-white text-[#1D4ED8] shadow-[0_8px_24px_rgba(37,70,170,0.12)] transition hover:bg-blue-50"
            >
              <Bell size={20} />
            </button>

            {openMenu === "notifications" && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,85vw)] overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-blue-50 px-4 py-3">
                  <p className="text-sm font-bold text-[#14226B]">Notifications</p>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                    {pending.length} pending{recentLeaveUpdates.length ? ` · ${recentLeaveUpdates.length} updates` : ""}
                  </span>
                </div>
                <div className="max-h-[320px] overflow-y-auto">
                  {pending.length === 0 && recentLeaveUpdates.length === 0 && globalNotifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-slate-500">You're all caught up — no requests are waiting for you.</p>
                  ) : (
                    <>
                      {pending.slice(0, 6).map((n) => (
                        <button key={n.id} type="button" onClick={() => goTo(n.to)} className="flex w-full items-start gap-3 border-b border-blue-50 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-600"><ClipboardCheck size={15} /></span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold text-[#14226B]">{n.title}</span>
                            <span className="block truncate text-[11px] text-slate-500">{n.detail}</span>
                          </span>
                        </button>
                      ))}
                      {recentLeaveUpdates.map((activity) => (
                        <button
                          key={activity.id}
                          type="button"
                          onClick={() => goTo(orgPath("leaves"))}
                          className="flex w-full items-start gap-3 border-b border-blue-50 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-green-50 text-green-700"><Check size={15} /></span>
                          <span className="min-w-0">
                            <span className="block text-xs font-bold text-[#14226B]">{activity.text}</span>
                            <span className="mt-1 block text-[11px] text-slate-500">{activity.time}</span>
                          </span>
                        </button>
                      ))}
                      {globalNotifications.map((notification) => (
                        <div key={notification.id} className="flex items-start gap-3 border-b border-blue-50 px-4 py-3 last:border-0">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700"><Bell size={15} /></span>
                          <span className="min-w-0">
                            <span className="block text-xs font-bold text-[#14226B]">{notification.title}</span>
                            <span className="mt-1 block whitespace-pre-wrap break-words text-[11px] text-slate-600">{notification.message}</span>
                            <span className="mt-1 block text-[10px] text-slate-400">
                              {new Date(notification.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-11 items-center gap-2 rounded-2xl border border-blue-200 bg-white px-3 shadow-[0_8px_24px_rgba(37,70,170,0.12)] md:flex md:px-4">
            <CalendarDays size={18} className="shrink-0 text-[#1D4ED8]" />
            <span className="text-sm font-semibold text-[#14226B]">{formattedDate}</span>
          </div>

          <div className="flex min-h-14 items-center gap-2.5 rounded-2xl border border-blue-200 bg-white px-2.5 py-1.5 shadow-[0_8px_24px_rgba(37,70,170,0.12)]">
            <div className="hms-avatar-glow flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4ECFF] text-[#1D4ED8]">
              <UserRound size={20} />
            </div>
            <div className="max-w-52 min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-[#14226B]" title={adminDisplayName}>{adminDisplayName}</p>
              <p className="mt-0.5 flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-[#52658F]">
                <ShieldCheck size={12} className="shrink-0 text-[#1D5BFF]" />
                <span className="truncate">{profileDesignation}</span>
                <span className="sr-only">Verified</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------- page shell ---------- */
export function PageShell({ title, subtitle, icon: Icon, actions, children }: { crumb?: string; title: string; subtitle: string; icon: React.ElementType; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <section className="admin-page-banner flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-bold text-blue-950">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
              <Icon size={25} strokeWidth={2} />
            </span>
            {title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        </div>
        {actions && <div className="relative z-[1] flex flex-wrap items-center gap-3">{actions}</div>}
      </section>
      {children}
    </div>
  );
}

export function RoleBadge({ label, icon: Icon, variant = "standard", hideIcon = false }: { label: string; icon: React.ElementType; variant?: "standard" | "founder" | "coFounder"; hideIcon?: boolean }) {
  const shineStyle = useSynchronizedBadgeShine();
  const isFounder = variant === "founder";
  const isCoFounder = variant === "coFounder";
  const badgeClass = isFounder
    ? "org-founder-badge ring-amber-100/90"
    : isCoFounder
      ? "org-cofounder-badge ring-slate-100/90"
      : "border border-blue-300/70 bg-gradient-to-r from-[#3478FF] to-[#173DA8] text-white shadow-[0_5px_16px_rgba(29,91,255,0.35)] ring-white/70";
  const iconClass = isFounder
    ? "org-founder-badge-icon"
    : isCoFounder
      ? "org-cofounder-badge-icon"
      : "bg-white/20";
  return (
    <span style={shineStyle} className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ring-1 ${badgeClass} ${hideIcon ? "justify-center text-center" : ""}`}>
      {!hideIcon && (
        <span className={`relative z-[1] flex h-5 w-5 items-center justify-center rounded-full ${iconClass}`}>
          <Icon size={12} strokeWidth={2.4} />
        </span>
      )}
      <span className="relative z-[1]">{label}</span>
    </span>
  );
}

/** Light-blue banner used at the top of a page (from ManagerDashboard/MyTeam.tsx). */
export function Banner({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-[#D6E3FA] bg-gradient-to-r from-[#DCE9FF] via-[#E9F1FF] to-[#D3E3FF] px-6 py-6 sm:px-8">
      <div className="pointer-events-none absolute -bottom-8 -left-6 hidden text-[#2F6BEA]/25 sm:block"><Icon size={150} strokeWidth={1.4} /></div>
      <div className="relative sm:pl-48">
        <h2 className="text-[20px] font-extrabold text-[#0F2A5C] sm:text-[22px]">{title}</h2>
        <p className="mt-1.5 text-[14px] font-medium text-[#1D3A6E]">{text}</p>
      </div>
    </section>
  );
}

/** Stat card with the label on top — the variant on the manager's main dashboard page. */
const ORG_STAT_TONES = {
  blue: "bg-[#E4ECFF] border-blue-200 text-blue-600",
  green: "bg-[#DDF6E6] border-emerald-200 text-emerald-600",
  orange: "bg-[#FFE9D6] border-orange-200 text-orange-600",
  purple: "bg-[#F0E4FF] border-purple-200 text-purple-600",
  red: "bg-[#FFE1E3] border-rose-200 text-rose-600",
};

export function OrgStatCard({ label, value, sub, tone, icon: Icon, onClick }: { label: string; value: React.ReactNode; sub?: string; tone: keyof typeof ORG_STAT_TONES; icon: React.ElementType; onClick?: () => void; size?: "default" | "dashboard" }) {
  return <UnifiedStatCard label={label} value={value} detail={sub} icon={<Icon size={18} />} tone={ORG_STAT_TONES[tone]} onClick={onClick} />;
}

export function DashStat(props: React.ComponentProps<typeof OrgStatCard>) {
  return <OrgStatCard {...props} />;
}

/** Small summary card (the Check In / Check Out cards on the manager dashboard). */
export function MiniStat({ icon: Icon, color, label, value, sub }: { icon: React.ElementType; color: string; label: string; value: React.ReactNode; sub: string }) {
  return (
    <div className="rounded-xl border border-[#E6ECF6] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(30,64,120,.05)]">
      <div className="flex items-center gap-2 text-[12px] font-semibold text-[#6B7C99]"><Icon size={15} style={{ color }} />{label}</div>
      <p className="mt-2 truncate text-[24px] font-extrabold text-[#10284A]">{value}</p>
      <p className="mt-1 truncate text-[11px] text-[#8795AA]">{sub}</p>
    </div>
  );
}

/* ---------- tabs ---------- */
/** Underline tabs (ManagerDashboard/TeamAttendance.tsx). */
export function Tabs<T extends string>({ tabs, value, onChange, right, showBorder = true }: { tabs: ReadonlyArray<readonly [T, string]>; value: T; onChange: (value: T) => void; right?: React.ReactNode; showBorder?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${showBorder ? "border-b border-[#E6ECF6] pb-2" : ""}`}>
      <div role="tablist" className="flex max-w-full gap-2 overflow-x-auto overflow-y-hidden text-[13px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([key, name]) => (
          <button key={key} role="tab" aria-selected={value === key} type="button" onClick={() => onChange(key)} className={`shrink-0 rounded-lg px-4 py-2.5 font-semibold transition ${value === key ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white" : "border border-transparent text-[#4B5F7D] hover:border-[#DCE6F7] hover:bg-white hover:text-[#10284A]"}`}>{name}</button>
        ))}
      </div>
      {right && <div className={showBorder ? "pb-2" : ""}>{right}</div>}
    </div>
  );
}

/** Pill tab bar (ManagerDashboard/Profile.tsx). */
export function PillTabs<T extends string>({ tabs, value, onChange }: { tabs: ReadonlyArray<readonly [T, string, React.ElementType]>; value: T; onChange: (value: T) => void }) {
  return (
    <nav aria-label="Sections" className="flex gap-1 overflow-x-auto overflow-y-hidden rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-[#E6ECF6] bg-white p-1.5 shadow-[0_2px_10px_rgba(30,64,120,.05)]">
      {tabs.map(([id, label, Icon]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-bold transition ${value === id ? "bg-[#E6EFFF] text-[#1F63E8]" : "text-[#40577A] hover:bg-[#F3F6FC]"}`}>
          <Icon size={16} />{label}
        </button>
      ))}
    </nav>
  );
}

/* ---------- filters + table ---------- */
export function SearchBox({ value, onChange, placeholder, className = "" }: { value: string; onChange: (value: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={`flex h-10 min-w-[200px] items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[#2459A6] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100 ${className}`}>
      <Search size={15} />
      <input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="!border-0 !rounded-none !bg-transparent !shadow-none !outline-none focus:!border-0 focus:!shadow-none focus:!outline-none focus:!ring-0 min-w-0 flex-1 text-[13px] text-[#10284A] placeholder:text-[#7C8CA6]" />
      {value && <button type="button" onClick={() => onChange("")} aria-label="Clear search"><X size={14} /></button>}
    </label>
  );
}

export type Filter = { value: string; onChange: (value: string) => void; allLabel: string; options: string[] };
export function FilterRow({ search, filters = [], right }: { search?: { value: string; onChange: (v: string) => void; placeholder: string }; filters?: Filter[]; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {filters.map((f) => <Select key={f.allLabel} ariaLabel={f.allLabel} value={f.value} onChange={f.onChange} options={[{ value: "", label: f.allLabel }, ...f.options.map((o) => ({ value: o, label: o }))]} />)}
      {search && <SearchBox {...search} className="flex-1 sm:ml-auto sm:max-w-xs" />}
      {right}
    </div>
  );
}

export type Column<T> = { label: string; render: (row: T) => React.ReactNode; className?: string };
/** Table in the manager style with built-in paging. `empty` must say why nothing shows. */
export function DataTable<T>({ rows, columns, rowKey, empty, pageSize = 8, noun = "records", maxHeight, scrollAll = false, bodyTextClassName = "" }: { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; empty: string; pageSize?: number; noun?: string; maxHeight?: string; scrollAll?: boolean; bodyTextClassName?: string }) {
  const [page, setPage] = React.useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const visible = scrollAll ? rows : rows.slice((current - 1) * pageSize, current * pageSize);
  const needsInnerScroll = scrollAll && rows.length > pageSize;
  const tableClassName = "w-full min-w-full table-fixed text-center text-[11px] sm:text-[13px]";
  const header = (
    <thead>
      <tr className="bg-gradient-to-r from-[#E6EEFF] via-[#F1F5FF] to-[#E6EEFF] text-[11px] font-extrabold uppercase tracking-wide text-[#14226B] sm:text-[12px]">
        {columns.map((column, index) => (
          <th
            key={column.label || index}
            className={`whitespace-normal break-words border-b border-[#C9D8F7] px-1.5 py-3 sm:px-2 ${index === 0 ? "rounded-tl-lg" : ""} ${index === columns.length - 1 ? "rounded-tr-lg" : ""}`}
          >
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
  const body = (
    <tbody>
      {visible.map((row) => (
        <tr key={rowKey(row)} className="border-b border-[#EAF0F8] transition-colors last:border-0 hover:bg-[#F7FAFF]">
          {columns.map((column, index) => (
            <td
              key={column.label || index}
              data-label={column.label}
              className={`break-words px-1.5 py-2 align-middle [overflow-wrap:anywhere] sm:px-2 sm:py-3 ${bodyTextClassName} ${column.className ?? ""}`}
            >
              {column.render(row)}
            </td>
          ))}
        </tr>
      ))}
      {rows.length === 0 && (
        <tr>
          <td colSpan={columns.length} className="h-20 text-center text-[12px] text-[#8795AA]">
            {empty}
          </td>
        </tr>
      )}
    </tbody>
  );

  return (
    <>
      {scrollAll ? (
        <div className="mt-4 min-w-0 overflow-hidden rounded-xl border border-[#DCE6F7] bg-white">
          <div className="org-table-header-gutter bg-gradient-to-r from-[#E6EEFF] via-[#F1F5FF] to-[#E6EEFF]">
            <table className={tableClassName}>
              {header}
            </table>
          </div>
          <div
            className={`org-table-scroll ${needsInnerScroll ? "payroll-data-scroll max-h-[min(62vh,560px)]" : "max-h-none"} min-w-0 overflow-x-hidden overflow-y-auto bg-white`}
            style={maxHeight && needsInnerScroll ? { maxHeight } : undefined}
            tabIndex={0}
          >
            <table className={tableClassName}>{body}</table>
          </div>
        </div>
      ) : (
        <div className="org-table-scroll mt-4 max-h-[min(62vh,560px)] min-w-0 overflow-x-hidden overflow-y-auto rounded-xl border border-[#DCE6F7] bg-white" style={maxHeight ? { maxHeight } : undefined}>
          <table className={tableClassName}>
            {header}
            {body}
          </table>
        </div>
      )}
      {!scrollAll && rows.length > pageSize && (
        <Pager page={current} pages={pages} setPage={setPage} label={`Showing ${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, rows.length)} of ${rows.length} ${noun}`} />
      )}
    </>
  );
}

/** Name cell: avatar + name + secondary line. */
export function PersonCell({ name, sub, align = "center", centerText = false, wrapSub = false }: { name: string; sub?: string; align?: "left" | "center"; centerText?: boolean; wrapSub?: boolean }) {
  if (centerText) {
    return (
      <div className="grid w-full min-w-0 grid-cols-[32px_minmax(0,1fr)] items-center gap-2">
        <Avatar name={name} />
        <div className="min-w-0 text-center">
          <p className="truncate font-semibold text-[#10284A]">{name}</p>
          {sub && <p className={`${wrapSub ? "whitespace-normal break-all" : "truncate"} text-[11px] text-[#8795AA]`}>{sub}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-w-0 items-center gap-2 ${align === "left" ? "justify-start" : "justify-center"}`}>
      <Avatar name={name} />
      <div className="min-w-0"><p className="truncate font-semibold text-[#10284A]">{name}</p>{sub && <p className={`${wrapSub ? "whitespace-normal break-all" : "truncate"} text-[11px] text-[#8795AA]`}>{sub}</p>}</div>
    </div>
  );
}

export function LeaveRequestActions({
  pending,
  onView,
  onApprove,
  onReject,
  viewTitle,
  viewAriaLabel,
  approveTitle,
  rejectTitle,
  disabled = false,
}: {
  pending: boolean;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
  viewTitle: string;
  viewAriaLabel: string;
  approveTitle: string;
  rejectTitle: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={onView}
        title={viewTitle}
        aria-label={viewAriaLabel}
        className="org-leave-action grid h-8 w-8 place-items-center rounded-lg border border-blue-300 text-blue-600 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
      >
        <Eye size={16} />
      </button>
      {pending && (
        <>
          <button
            type="button"
            disabled={disabled}
            onClick={onApprove}
            title={approveTitle}
            aria-label={approveTitle}
            className="org-leave-action grid h-8 w-8 place-items-center rounded-lg border border-green-300 text-green-600 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-200"
          >
            <Check size={16} />
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onReject}
            title={rejectTitle}
            aria-label={rejectTitle}
            className="org-leave-action grid h-8 w-8 place-items-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
          >
            <X size={16} />
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- buttons ---------- */
export function SmallButton({ onClick, children, tone = "blue", disabled, className = "" }: { onClick: () => void; children: React.ReactNode; tone?: "blue" | "solid" | "red"; disabled?: boolean; className?: string }) {
  const cls = {
    blue: "border border-[#B8C9EF] bg-white text-[#1D4ED8] hover:border-[#1D4ED8] hover:bg-[#EEF4FF]",
    solid: "employee-primary-action",
    red: "border border-[#F7C9CD] bg-white text-[#D2444F] hover:bg-[#FFF5F5]",
  }[tone];
  return <button type="button" disabled={disabled} onClick={onClick} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-[12px] font-bold transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${cls} ${className}`}>{children}</button>;
}

/* ---------- forms + modal ---------- */
export function Modal({ title, icon: Icon, onClose, children, footer, wide, xl, large, noScroll, boundaryRef }: { title: string; icon?: React.ElementType; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; xl?: boolean; large?: boolean; noScroll?: boolean; boundaryRef?: React.RefObject<HTMLElement | null> }) {
  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <section
        ref={boundaryRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)] ${xl ? "max-w-5xl" : large ? "max-w-3xl" : wide ? "max-w-2xl" : "max-w-md"}`}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-4 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-3.5">
            {Icon && (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                <Icon size={19} />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">Organization Admin</p>
              <h2 className="mt-0.5 truncate text-lg font-extrabold tracking-tight">{title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </header>
        <div className={`min-h-0 bg-[#F5F7FF] px-5 py-4 ${noScroll ? "overflow-hidden" : "overflow-y-auto [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin]"}`}>{children}</div>
        {footer && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[#EAF0F8] bg-white px-5 py-3">{footer}</div>}
      </section>
    </div>,
    document.body,
  );
}

export function ModalButtons({ onCancel, onSubmit, submitLabel, danger, gradient = false }: { onCancel: () => void; onSubmit: () => void; submitLabel: string; danger?: boolean; gradient?: boolean }) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className={`h-10 rounded-lg px-4 text-sm font-semibold transition ${gradient ? "border border-[#C7D8FF] bg-gradient-to-r from-[#F8FBFF] to-[#E6EEFF] text-[#2459A6] hover:brightness-105" : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"}`}
      >
        Cancel
      </button>
      <button type="button" onClick={onSubmit} className={`h-10 rounded-lg px-4 text-sm font-semibold text-white transition ${danger ? "bg-red-600 hover:bg-red-700" : "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] shadow-md shadow-blue-200 hover:brightness-110"}`}>{submitLabel}</button>
    </>
  );
}

const inputCls = (error?: string) => `mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-[13px] text-[#10284A] outline-none ${error ? "border-[#EF5B67] focus:border-[#D2444F]" : "border-[#DCE6F7] focus:border-[#1F63E8]"}`;
function FieldShell({ label, error, hint, children, className = "" }: { label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-[12px] font-semibold text-[#4B5F7D]">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1 block text-[11px] font-semibold text-[#D2444F]">{error}</span> : hint ? <span className="mt-1 block text-[11px] text-[#8795AA]">{hint}</span> : null}
    </label>
  );
}
export function TextField({ label, value, onChange, error, hint, type = "text", placeholder, className, inputClassName = "", disabled = false }: { label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string; type?: string; placeholder?: string; className?: string; inputClassName?: string; disabled?: boolean }) {
  return <FieldShell label={label} error={error} hint={hint} className={className}>{type === "date" ? <LeaveDatePicker value={value} onChange={onChange} label={label} /> : <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} disabled={disabled} className={`${inputCls(error)} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${inputClassName}`} />}</FieldShell>;
}
export function SelectField({ label, value, onChange, options, error, className }: { label: string; value: string; onChange: (v: string) => void; options: string[]; error?: string; className?: string }) {
  return (
    <FieldShell label={label} error={error} className={className}>
      <Select variant="field" invalid={Boolean(error)} value={value} onChange={onChange} placeholder="Select…" options={options} />
    </FieldShell>
  );
}
export function TextAreaField({ label, value, onChange, error, placeholder, className, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; className?: string; rows?: number }) {
  return <FieldShell label={label} error={error} className={className}><textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} className={`${inputCls(error)} h-auto resize-none py-2.5`} /></FieldShell>;
}

/** Switch row (ManagerDashboard/Profile.tsx NotificationToggle). */
export function ToggleRow({ label, detail, checked, onChange, icon: Icon, disabled, plain, spacious, gradientSwitch }: { label: string; detail: string; checked: boolean; onChange: () => void; icon: React.ElementType; disabled?: boolean; plain?: boolean; spacious?: boolean; gradientSwitch?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center py-3 ${plain ? (spacious ? "gap-4" : "gap-3.5") : "gap-3"}`}>
      {plain
        ? spacious
          ? <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-[#2459A6]"><Icon size={18} /></span>
          : <Icon size={18} className="shrink-0 text-[#2459A6]" />
        : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[#1F63E8]"><Icon size={17} /></span>}
      <div className="min-w-0 flex-1"><p className="text-[13px] font-bold text-[#10284A]">{label}</p><p className="text-[11px] text-[#617492]">{detail}</p></div>
      <Switch checked={checked} onChange={onChange} label={label} disabled={disabled} gradient={gradientSwitch} />
    </div>
  );
}
export function Switch({ checked, onChange, label, disabled, gradient = false }: { checked: boolean; onChange: () => void; label: string; disabled?: boolean; gradient?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange} className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${checked ? (gradient ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF]" : "bg-[#1F63E8]") : "bg-[#C7D1E0]"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

/* ---------- lists ---------- */
const DOT = { blue: "bg-[#1F63E8]", green: "bg-[#22B573]", orange: "bg-[#F59E42]", purple: "bg-[#7C5CF0]", red: "bg-[#EF5B67]" } as const;
export function ActivityList({ items, empty, className = "" }: { items: Array<{ id: string; text: string; time: string; tone: keyof typeof DOT }>; empty: string; className?: string }) {
  return (
    <ul className={`mt-3 ${className}`}>
      {items.map((a) => (
        <li key={a.id} className="flex items-center gap-3 border-b border-[#F0F3F8] py-2.5 text-[13px] last:border-0">
          <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[a.tone]}`} /><span className="min-w-0 flex-1 truncate">{a.text}</span><span className="shrink-0 text-[11px] text-[#8795AA]">{a.time}</span>
        </li>
      ))}
      {items.length === 0 && <li className="py-6 text-center text-[12px] text-[#8795AA]">{empty}</li>}
    </ul>
  );
}

/** Labelled horizontal bars (ManagerDashboard/Organization.tsx Departments). */
export function BarList({ items, twoColumn }: { items: Array<{ label: string; value: number; max: number; color: string; caption: string; right: string }>; twoColumn?: boolean }) {
  return (
    <div className={twoColumn ? "mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2" : "mt-4 space-y-4"}>
      {items.map((d) => (
        <div key={d.label} className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-[#10284A]">{d.label}</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full" style={{ width: `${d.max ? Math.min(100, (d.value / d.max) * 100) : 0}%`, background: d.color }} /></div>
            <p className="mt-0.5 text-[10px] text-[#8795AA]">{d.caption}</p>
          </div>
          <b className="text-[13px] text-[#10284A]">{d.right}</b>
        </div>
      ))}
    </div>
  );
}

export function KeyValues({ rows }: { rows: Array<[string, React.ReactNode]> }) {
  return (
    <dl className="mt-4 space-y-3 text-[13px]">
      {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[130px_1fr] gap-2"><dt className="text-[#617492]">{k}</dt><dd className="min-w-0 break-words font-semibold text-[#10284A]">{v}</dd></div>)}
    </dl>
  );
}

/* ---------- themed dropdown (replaces every native <select>) ---------- */
export type Option = string | { value: string; label: string };
const optValue = (o: Option) => (typeof o === "string" ? o : o.value);
const optLabel = (o: Option) => (typeof o === "string" ? o : o.label);

/**
 * Dropdown in the dashboard's style. The list renders in a portal with fixed
 * positioning so modals and scrolling tables never clip it; it flips above the
 * trigger when there's no room below. Keyboard: ↑ ↓ Home End Enter Esc, and
 * typing a letter jumps to the first matching option.
 */
export function Select({ value, onChange, options, placeholder = "Select…", ariaLabel, variant = "filter", invalid, className = "" }: {
  value: string; onChange: (value: string) => void; options: Option[]; placeholder?: string; ariaLabel?: string; variant?: "filter" | "field"; invalid?: boolean; className?: string;
}) {
  return (
    <StyledSelect
      value={value}
      onChange={onChange}
      options={options.map((option) => ({ value: optValue(option), label: optLabel(option) }))}
      placeholder={placeholder}
      ariaLabel={ariaLabel ?? placeholder}
      invalid={invalid}
      triggerClassName={`${variant === "field" ? "mt-1.5" : ""} ${className}`}
    />
  );
}

/** 2×2 (or 4-up) small facts that sit under a chart or donut so cards don't end in blank space. */
export function MiniFacts({ items, columns = 2, gridClass, dense, cardClassName = "", wrapContent = false }: { items: Array<{ label: string; value: React.ReactNode; hint?: string; color?: string; className?: string }>; columns?: 2 | 4; gridClass?: string; dense?: boolean; cardClassName?: string; wrapContent?: boolean }) {
  return (
    <div className={`mt-5 grid gap-3 ${gridClass ?? (columns === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2")}`}>
      {items.map((f) => (
        <UnifiedStatCard
          key={f.label}
          label={f.label}
          value={f.value}
          detail={f.hint}
          valueColor={f.color ?? "#10284A"}
          tone="border-transparent bg-[#F8FAFD]"
          compact
          dense={dense}
          wrapCompact={wrapContent}
          className={`${cardClassName} ${f.className ?? ""}`}
        />
      ))}
    </div>
  );
}

/** Compact quick-action tiles for the organization dashboard. */
export function QuickTiles({ items }: { items: Array<[string, React.ElementType, () => void]> }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5">
      {items.map(([label, Icon, onClick]) => (
        <button key={label} type="button" onClick={onClick} className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#DCE6F7] bg-gradient-to-b from-[#F3F8FF] to-[#E6F0FF] px-2.5 py-2 text-center text-[12px] font-bold text-[#10284A] transition hover:border-[#1F63E8] hover:shadow-sm">
          <Icon size={20} className="text-[#1F63E8]" />{label}
        </button>
      ))}
    </div>
  );
}

/**
 * Donut + legend that grows to fill the space its card has. The card should be
 * `flex flex-col` (it stretches to the row height in a grid); this panel takes
 * the leftover height and sizes the donut to it, so donut cards never end in a
 * blank area. The panel is absolutely positioned inside its slot so the donut's
 * size can't feed back into the slot height.
 */
export function DonutPanel({ segments, max, center, legend, minHeight = 150 }: {
  segments: Array<{ value: number; color: string }>;
  max?: number;
  center: React.ReactNode;
  legend: Array<{ label: string; value: React.ReactNode; color: string; hint?: string }>;
  minHeight?: number;
}) {
  const legendH = legend.reduce((h, l) => h + (l.hint ? 42 : 30), 8);
  const floor = Math.max(minHeight, legendH); // never shorter than the legend needs
  const ref = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [hovered, setHovered] = React.useState<{ index: number; x: number; y: number } | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stacked = box.w > 0 && box.w < 300; // narrow cards: legend under the donut
  const size = Math.round(Math.max(130, Math.min(stacked ? box.w * 0.62 : box.w * 0.5, (stacked ? box.h - legendH - 20 : box.h) - 8, 260)));
  const onDonutPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const angle = (Math.atan2(y - rect.height / 2, x - rect.width / 2) * 180 / Math.PI + 450) % 360;
    const total = max ?? segments.reduce((sum, segment) => sum + segment.value, 0);
    const point = (angle / 360) * total;
    let accumulated = 0;
    const index = segments.findIndex((segment) => {
      accumulated += segment.value;
      return point < accumulated;
    });
    setHovered(index < 0 ? null : {
      index,
      x: Math.min(Math.max(4, x + 12), Math.max(4, rect.width - 156)),
      y: Math.max(4, y - 58),
    });
  };
  return (
    <div ref={ref} className="relative mt-4 flex-1" style={{ minHeight: stacked ? legendH + 170 : floor }}>
      {box.w > 0 && (
        <div className={`absolute inset-0 flex items-center justify-around gap-5 ${stacked ? "flex-col justify-center" : ""}`}>
          <div
            className="relative shrink-0"
            onPointerMove={onDonutPointerMove}
            onPointerLeave={() => setHovered(null)}
          >
            <Donut segments={segments} max={max} size={size} thickness={Math.round(size * 0.14)}>
              <div style={{ transform: `scale(${Math.min(1.35, size / 150)})` }}>{center}</div>
            </Donut>
            {hovered && legend[hovered.index] && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-10 min-w-[140px] rounded-lg border border-blue-100 bg-white px-3 py-2 text-[11px] shadow-[0_8px_24px_rgba(16,40,74,.18)]"
                style={{ left: hovered.x, top: hovered.y }}
              >
                <p className="font-bold text-[#10284A]">{legend[hovered.index].label}</p>
                <p className="mt-0.5 text-[#1D4ED8]">{legend[hovered.index].value}</p>
                {legend[hovered.index].hint && (
                  <p className="mt-0.5 font-semibold text-[#617492]">
                    {legend[hovered.index].hint}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="min-w-0 space-y-2.5 text-[13px]">
            {legend.map((l) => (
              <div key={l.label} className="grid grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-x-2.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                <span className="min-w-0 font-medium leading-tight">{l.label}{l.hint && <span className="block text-[10px] font-normal text-[#8795AA]">{l.hint}</span>}</span>
                <strong className="pl-3 text-right">{l.value}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Read-only details for a person, centred like every other pop-up (ManagerDashboard/ui DetailModal look). */
export function DetailDialog({ title, subtitle, rows, onClose }: { title: string; subtitle?: string; rows: Array<[string, React.ReactNode]>; onClose: () => void }) {
  return (
    <Modal title="Details" onClose={onClose}>
      <div className="flex items-center gap-3"><Avatar name={title} size={48} /><div className="min-w-0"><p className="truncate text-[15px] font-extrabold text-[#10284A]">{title}</p>{subtitle && <p className="truncate text-[12px] text-[#617492]">{subtitle}</p>}</div></div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
        {rows.map(([label, value]) => <div key={label} className="rounded-lg bg-[#F8FAFD] p-3"><dt className="text-[#8795AA]">{label}</dt><dd className="mt-1 break-words font-bold text-[#10284A]">{value}</dd></div>)}
      </dl>
    </Modal>
  );
}
