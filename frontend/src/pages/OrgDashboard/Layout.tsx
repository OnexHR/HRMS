/**
 * Organization dashboard shell and building blocks.
 *
 * Visual source of truth: the team's manager dashboard
 * (pages/ManagerDashboard/Sidebar.tsx, Header.tsx and ui.tsx). Markup and
 * classes are copied from there so the two dashboards read as one product;
 * cards, pills, stat tiles, charts and modals are imported from
 * ManagerDashboard/ui.tsx rather than duplicated. Light mode only.
 */
import React from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Check, ChevronDown, ChevronRight, ClipboardCheck, Home, LifeBuoy, LogOut, Search, Sun, UserRound, X } from "lucide-react";
import logo from "../../assets/OnexHRLogo.png";
import { Avatar, Donut, Pager } from "../ManagerDashboard/ui";
import { NAV, ORG_ROOT, SHORTCUTS, orgPath } from "./data";
import { useOrg } from "./store";

/* ---------- sidebar (copy of ManagerDashboard/Sidebar.tsx) ---------- */
export function Sidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const section = pathname.replace(/^\/org\/?/, "").split("/")[0];

  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-14 flex-col overflow-hidden bg-gradient-to-b from-[#0B2D6B] via-[#0A2556] to-[#071B42] text-white shadow-xl md:w-52">
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#1F5FE0]/20 blur-3xl" />

      <div className="relative flex h-24 shrink-0 items-center justify-center px-1 md:px-4">
        <Link to={ORG_ROOT} className="flex items-center justify-center">
          <img src={logo} alt="OnexHR" className="h-8 w-8 object-contain md:h-16 md:w-auto" />
        </Link>
      </div>

      <nav aria-label="Organization dashboard" className="relative flex-1 space-y-1 overflow-y-auto px-1.5 pb-2 md:px-0">
        {NAV.map((item) => {
          const isActive = item.path === section;
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={orgPath(item.path)}
              title={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center justify-center gap-3 px-2 py-2.5 text-[13px] transition md:justify-start md:px-5 ${
                isActive
                  ? "rounded-lg bg-[#1F63E8] font-semibold text-white shadow-[0_4px_14px_rgba(31,99,232,.45)] md:mx-2 md:w-[calc(100%-1rem)]"
                  : "font-medium text-blue-100/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} strokeWidth={isActive ? 2.4 : 2} className="shrink-0" />
              <span className="hidden truncate md:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="relative border-t border-white/10 px-1.5 py-2 md:px-0">
        <button
          type="button"
          onClick={() => navigate("/")}
          title="Logout"
          className="flex w-full items-center justify-center gap-3 px-2 py-2.5 text-[13px] font-medium text-blue-100/90 transition hover:bg-white/10 hover:text-white md:justify-start md:px-5"
        >
          <LogOut size={19} />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>

      <div className="relative hidden p-3 md:block">
        <Link
          to={`${orgPath("settings")}?tab=help`}
          className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-center backdrop-blur transition hover:bg-white/15"
        >
          <LifeBuoy size={20} className="text-blue-100" />
          <span className="text-[13px] font-bold">Need Help?</span>
          <span className="text-[10px] text-blue-100/80">Contact OnexHR Support</span>
        </Link>
      </div>
    </aside>
  );
}

/* ---------- header (copy of ManagerDashboard/Header.tsx) ---------- */
function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
}

export function Header() {
  const navigate = useNavigate();
  const { data, nameOf } = useOrg();
  const [query, setQuery] = React.useState("");
  const [openMenu, setOpenMenu] = React.useState<"search" | "notifications" | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);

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
  const firstName = data.admin.name.split(" ")[0];

  return (
    <header ref={ref} className="sticky top-0 z-10 h-16 border-b border-[#EAF0F8] bg-white/95 px-3 backdrop-blur lg:px-5">
      <div className="flex h-full items-center justify-between gap-3 lg:gap-5">
        <div className="relative shrink-0">
          <div className="flex h-10 w-10 items-center gap-3 rounded-full border border-[#DCE6F7] bg-[#EEF3FD] px-2 text-[#2459A6] lg:w-[320px] lg:max-w-[30vw] lg:justify-start lg:px-4">
            <button type="button" aria-label="Open search" onClick={() => setOpenMenu(openMenu === "search" ? null : "search")} className="grid h-6 w-6 shrink-0 place-items-center">
              <Search size={17} />
            </button>
            <input
              aria-label="Search modules and employees"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setOpenMenu("search"); }}
              onFocus={() => setOpenMenu("search")}
              onKeyDown={(event) => { if (event.key === "Enter" && results.length > 0) goTo(results[0].to); }}
              placeholder="Search modules, employees..."
              className="hidden min-w-0 flex-1 border-0 bg-transparent text-sm text-[#10284A] outline-none placeholder:text-[#7C8CA6] lg:block"
            />
          </div>

          {openMenu === "search" && (
            <div className="absolute left-0 top-full z-50 mt-2 w-[min(360px,85vw)] overflow-hidden rounded-xl border border-[#E6ECF6] bg-white shadow-xl">
              <div className="border-b border-[#EAF0F8] px-4 py-2.5 text-[11px] font-semibold text-[#8795AA]">
                {query.trim() ? `Results for "${query.trim()}"` : "Quick navigation"}
              </div>
              <div className="p-2 lg:hidden">
                <input aria-label="Search modules and employees" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search modules, employees..." className="h-9 w-full rounded-lg border border-[#DCE6F7] px-3 text-[13px] outline-none focus:border-[#1F63E8]" />
              </div>
              <div className="max-h-[340px] overflow-y-auto p-1.5">
                {results.length === 0 ? (
                  <p className="px-3 py-8 text-center text-[12px] text-[#8795AA]">Nothing matches “{query.trim()}”. Try a module name or an employee's name.</p>
                ) : (
                  results.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button key={item.key} type="button" onClick={() => goTo(item.to)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-[#F3F8FF]">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EEF3FD] text-[#2459A6]"><Icon size={16} /></span>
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
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <Sun size={18} className="text-yellow-500" />
            <p className="whitespace-nowrap text-sm font-bold text-[#10284A]">{greeting()}, {firstName}</p>
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={openMenu === "notifications"}
              onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#2459A6] transition hover:bg-[#EEF3FD]"
            >
              <Bell size={21} />
              {pending.length > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#EF4444] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                  {pending.length > 9 ? "9+" : pending.length}
                </span>
              )}
            </button>

            {openMenu === "notifications" && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,85vw)] overflow-hidden rounded-xl border border-[#E6ECF6] bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-[#EAF0F8] px-4 py-3">
                  <p className="text-[13px] font-extrabold text-[#10284A]">Notifications</p>
                  <span className="rounded-full bg-[#EEF3FD] px-2 py-0.5 text-[10px] font-bold text-[#2459A6]">{pending.length} pending</span>
                </div>
                <div className="max-h-[320px] overflow-y-auto">
                  {pending.length === 0 ? (
                    <p className="px-4 py-8 text-center text-[12px] text-[#8795AA]">You're all caught up — no requests are waiting for you.</p>
                  ) : (
                    pending.slice(0, 6).map((n) => (
                      <button key={n.id} type="button" onClick={() => goTo(n.to)} className="flex w-full items-start gap-3 border-b border-[#F0F3F8] px-4 py-3 text-left transition last:border-0 hover:bg-[#F8FAFD]">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFF1E3] text-[#E57F1F]"><ClipboardCheck size={15} /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] font-bold text-[#10284A]">{n.title}</span>
                          <span className="block truncate text-[11px] text-[#617492]">{n.detail}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
                <button type="button" onClick={() => goTo(orgPath("leaves"))} className="w-full border-t border-[#EAF0F8] px-4 py-2.5 text-[12px] font-bold text-[#2459A6] transition hover:bg-[#F3F8FF]">
                  View all requests
                </button>
              </div>
            )}
          </div>

          <div className="flex h-10 items-center gap-2 lg:gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCE9FB] ring-2 ring-[#E3EDFF]">
              <span className="text-sm font-bold text-[#2459A6]">{data.admin.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}</span>
            </div>
            <div className="hidden leading-tight lg:block">
              <p className="max-w-32 truncate text-[13px] font-bold text-[#10284A]">{data.admin.name}</p>
              <p className="mt-0.5 text-[11px] text-[#7C8CA6]">Organization Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------- page shell (copy of ManagerDashboard/ui.tsx PageShell, org routes) ---------- */
export function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6ECF6] pb-2 pt-4 text-[12px] text-[#4B5F7D]">
      <p><strong className="mr-2 text-[#1F63E8]">OnexHR</strong>© {new Date().getFullYear()} OnexHR. All rights reserved.</p>
      <div className="flex items-center gap-3">
        <span className="cursor-pointer hover:underline">Privacy Policy</span><span className="text-[#C5CEDC]">|</span>
        <span className="cursor-pointer hover:underline">Terms of Service</span><span className="text-[#C5CEDC]">|</span>
        <Link to={`${orgPath("settings")}?tab=help`} className="hover:underline">Help</Link>
      </div>
    </footer>
  );
}

export function PageShell({ crumb, title, subtitle, icon: Icon, actions, children }: { crumb: string; title: string; subtitle: string; icon: React.ElementType; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#DCE8FA] bg-gradient-to-r from-[#E6F0FF] via-[#EEF4FF] to-[#D9E8FF] px-4 py-5 lg:px-6">
        <div className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full bg-white/55" />
        <div className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 text-[#2F6BEA]/20 md:block"><Icon size={120} strokeWidth={1.3} /></div>
        <nav aria-label="Breadcrumb" className="relative flex items-center gap-1.5 text-[12px] text-[#4B5F7D]">
          <Home size={14} className="text-[#2459A6]" />
          <Link to={ORG_ROOT} className="hover:underline">Dashboard</Link>
          <ChevronRight size={12} /><span>{crumb}</span>
        </nav>
        <div className="relative mt-2 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0"><h1 className="text-[24px] font-extrabold leading-tight tracking-tight text-[#10284A] sm:text-[28px] sm:leading-none">{title}</h1><p className="mt-1.5 text-[13px] text-[#4B5F7D]">{subtitle}</p></div>
          {actions && <div className="relative z-[1] flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </section>
      <div className="space-y-5 px-4 py-5 lg:px-6">
        {children}
        <Footer />
      </div>
    </div>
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
const DASH_TONES = {
  blue: { icon: "bg-[#E1ECFF] text-[#2F6BEA]", blob: "to-[#DCE8FF]" },
  green: { icon: "bg-[#DDF5E8] text-[#19A463]", blob: "to-[#D6F3E4]" },
  orange: { icon: "bg-[#FFE8D4] text-[#F28C38]", blob: "to-[#FFE3CB]" },
  purple: { icon: "bg-[#E8E3FF] text-[#6B4EE0]", blob: "to-[#E4DEFF]" },
};
export function DashStat({ label, value, sub, tone, icon: Icon, onClick }: { label: string; value: React.ReactNode; sub: string; tone: keyof typeof DASH_TONES; icon: React.ElementType; onClick?: () => void }) {
  const s = DASH_TONES[tone];
  return (
    <button type="button" onClick={onClick} className="relative flex min-h-[100px] items-center gap-4 overflow-hidden rounded-xl border border-[#E6ECF6] bg-white px-5 py-4 text-left shadow-[0_2px_10px_rgba(30,64,120,.05)] transition hover:border-[#CFE0FB]">
      <div className={`pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-gradient-to-br from-transparent ${s.blob}`} />
      <div className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${s.icon}`}><Icon size={26} strokeWidth={2.2} /></div>
      <div className="relative min-w-0">
        <p className="truncate text-[13px] font-bold text-[#10284A]">{label}</p>
        <p className="mt-0.5 text-[30px] font-extrabold leading-none text-[#10284A]">{value}</p>
        <p className="mt-1.5 truncate text-[11px] font-medium text-[#6B7C99]">{sub}</p>
      </div>
    </button>
  );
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
export function Tabs<T extends string>({ tabs, value, onChange, right }: { tabs: ReadonlyArray<readonly [T, string]>; value: T; onChange: (value: T) => void; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECF6]">
      <div role="tablist" className="-mb-px flex max-w-full gap-6 overflow-x-auto overflow-y-hidden text-[13px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([key, name]) => (
          <button key={key} role="tab" aria-selected={value === key} type="button" onClick={() => onChange(key)} className={`shrink-0 border-b-2 pb-2.5 font-semibold transition ${value === key ? "border-[#1F63E8] text-[#1F63E8]" : "border-transparent text-[#4B5F7D] hover:text-[#10284A]"}`}>{name}</button>
        ))}
      </div>
      {right && <div className="pb-2">{right}</div>}
    </div>
  );
}

/** Pill tab bar (ManagerDashboard/ProfileSettings.tsx). */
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
    <label className={`flex h-10 min-w-[200px] items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[#2459A6] ${className}`}>
      <Search size={15} />
      <input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[13px] text-[#10284A] outline-none placeholder:text-[#7C8CA6]" />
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
export function DataTable<T>({ rows, columns, rowKey, empty, pageSize = 8, minWidth = 760, noun = "records" }: { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; empty: string; pageSize?: number; minWidth?: number; noun?: string }) {
  const [page, setPage] = React.useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);
  return (
    <>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-[13px]" style={{ minWidth }}>
          <thead>
            <tr className="bg-[#F3F6FC] text-[12px] font-bold text-[#10284A]">
              {columns.map((c, i) => <th key={c.label || i} className={`py-2.5 ${i === 0 ? "rounded-l-md pl-3" : ""} ${i === columns.length - 1 ? "rounded-r-md pr-3" : ""}`}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)} className="border-b border-[#F0F3F8] last:border-0">
                {columns.map((c, i) => <td key={c.label || i} className={`py-3 pr-3 ${i === 0 ? "pl-3" : ""} ${c.className ?? ""}`}>{c.render(row)}</td>)}
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={columns.length} className="h-20 text-center text-[12px] text-[#8795AA]">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {rows.length > pageSize && (
        <Pager page={current} pages={pages} setPage={setPage} label={`Showing ${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, rows.length)} of ${rows.length} ${noun}`} />
      )}
    </>
  );
}

/** Name cell: avatar + name + secondary line. */
export function PersonCell({ name, sub }: { name: string; sub?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar name={name} />
      <div className="min-w-0"><p className="truncate font-semibold text-[#10284A]">{name}</p>{sub && <p className="truncate text-[11px] text-[#8795AA]">{sub}</p>}</div>
    </div>
  );
}

/* ---------- buttons ---------- */
export function SmallButton({ onClick, children, tone = "blue", disabled }: { onClick: () => void; children: React.ReactNode; tone?: "blue" | "solid" | "red"; disabled?: boolean }) {
  const cls = {
    blue: "border border-[#CFE0FB] text-[#1F63E8] hover:bg-[#EEF4FF]",
    solid: "bg-[#1F63E8] text-white hover:bg-[#1850C0]",
    red: "border border-[#F7C9CD] text-[#D2444F] hover:bg-[#FFF5F5]",
  }[tone];
  return <button type="button" disabled={disabled} onClick={onClick} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-1.5 text-[12px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${cls}`}>{children}</button>;
}

/* ---------- forms + modal ---------- */
export function Modal({ title, icon: Icon, onClose, children, footer, wide, xl }: { title: string; icon?: React.ElementType; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; xl?: boolean }) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    // The backdrop covers the whole screen, but the dialog is centred in the content
    // area only — i.e. to the right of the sidebar (56px rail on phones, 208px from md).
    <div className="fixed inset-0 z-50 bg-[#10284A]/35" onMouseDown={onClose}>
      <div className="absolute inset-y-0 left-14 right-0 grid grid-cols-[minmax(0,1fr)] place-items-center p-4 md:left-52">
      <section role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} className={`flex max-h-[92vh] w-full flex-col rounded-xl bg-white shadow-2xl ${xl ? "max-w-5xl" : wide ? "max-w-2xl" : "max-w-md"}`}>
        <div className="flex items-center justify-between gap-3 border-b border-[#EAF0F8] px-5 py-4">
          <div className="flex items-center gap-2.5">{Icon && <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#EEF3FD] text-[#1F63E8]"><Icon size={18} /></span>}<h2 className="text-[15px] font-extrabold text-[#10284A]">{title}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-lg text-[#617492] hover:bg-[#F3F6FC]"><X size={17} /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4 [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin]">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-[#EAF0F8] px-5 py-3">{footer}</div>}
      </section>
      </div>
    </div>
  );
}

export function ModalButtons({ onCancel, onSubmit, submitLabel, danger }: { onCancel: () => void; onSubmit: () => void; submitLabel: string; danger?: boolean }) {
  return (
    <>
      <button type="button" onClick={onCancel} className="h-10 rounded-lg border border-[#DCE6F7] px-4 text-[13px] font-bold text-[#40577A] hover:bg-[#F3F6FC]">Cancel</button>
      <button type="button" onClick={onSubmit} className={`h-10 rounded-lg px-5 text-[13px] font-bold text-white ${danger ? "bg-[#E5484D] hover:bg-[#C93C41]" : "bg-[#1F63E8] shadow-[0_4px_12px_rgba(31,99,232,.3)] hover:bg-[#1850C0]"}`}>{submitLabel}</button>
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
export function TextField({ label, value, onChange, error, hint, type = "text", placeholder, className }: { label: string; value: string; onChange: (v: string) => void; error?: string; hint?: string; type?: string; placeholder?: string; className?: string }) {
  return <FieldShell label={label} error={error} hint={hint} className={className}><input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} className={inputCls(error)} /></FieldShell>;
}
export function SelectField({ label, value, onChange, options, error, className }: { label: string; value: string; onChange: (v: string) => void; options: string[]; error?: string; className?: string }) {
  return (
    <FieldShell label={label} error={error} className={className}>
      <Select variant="field" invalid={Boolean(error)} value={value} onChange={onChange} placeholder="Select…" options={options} />
    </FieldShell>
  );
}
export function TextAreaField({ label, value, onChange, error, placeholder, className }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; className?: string }) {
  return <FieldShell label={label} error={error} className={className}><textarea rows={4} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} className={`${inputCls(error)} h-auto py-2.5`} /></FieldShell>;
}

/** Switch row (ManagerDashboard/ProfileSettings.tsx NotificationToggle). */
export function ToggleRow({ label, detail, checked, onChange, icon: Icon, disabled, plain }: { label: string; detail: string; checked: boolean; onChange: () => void; icon: React.ElementType; disabled?: boolean; plain?: boolean }) {
  return (
    <div className={`flex items-center py-3 ${plain ? "gap-3.5" : "gap-3"}`}>
      {plain ? <Icon size={18} className="shrink-0 text-[#2459A6]" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EFF5FF] text-[#1F63E8]"><Icon size={17} /></span>}
      <div className="min-w-0 flex-1"><p className="text-[13px] font-bold text-[#10284A]">{label}</p><p className="text-[11px] text-[#617492]">{detail}</p></div>
      <Switch checked={checked} onChange={onChange} label={label} disabled={disabled} />
    </div>
  );
}
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: () => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange} className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-[#1F63E8]" : "bg-[#C7D1E0]"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

/* ---------- lists ---------- */
const DOT = { blue: "bg-[#1F63E8]", green: "bg-[#22B573]", orange: "bg-[#F59E42]", purple: "bg-[#7C5CF0]", red: "bg-[#EF5B67]" } as const;
export function ActivityList({ items, empty }: { items: Array<{ id: string; text: string; time: string; tone: keyof typeof DOT }>; empty: string }) {
  return (
    <ul className="mt-3">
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

/** Bottom-right confirmation driven by `notify()` in the store. */
export function Toast() {
  const { toast } = useOrg();
  if (!toast) return null;
  return (
    <div role="status" className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-[#CFE0FB] bg-white px-4 py-3 text-[13px] font-semibold text-[#10284A] shadow-xl">
      {toast}
    </div>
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
  const id = React.useId();
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [pos, setPos] = React.useState<{ left: number; top: number; width: number; maxHeight: number } | null>(null);
  const selectedIndex = options.findIndex((o) => optValue(o) === value);
  const current = selectedIndex >= 0 ? optLabel(options[selectedIndex]) : "";

  const place = React.useCallback(() => {
    const r = buttonRef.current?.getBoundingClientRect();
    if (!r) return;
    const wanted = Math.min(340, options.length * 38 + 14);
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < wanted && above > below;
    const maxHeight = Math.max(120, Math.min(340, up ? above : below));
    setPos({ left: r.left, width: Math.max(r.width, 180), top: up ? r.top - 6 - Math.min(wanted, maxHeight) : r.bottom + 6, maxHeight });
  }, [options.length]);

  const show = () => { place(); setActive(Math.max(0, selectedIndex)); setOpen(true); };
  const choose = (i: number) => {
    const o = options[i];
    if (o !== undefined) onChange(optValue(o));
    setOpen(false);
    buttonRef.current?.focus();
  };

  React.useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!buttonRef.current?.contains(t) && !listRef.current?.contains(t)) setOpen(false);
    };
    const onScroll = (e: Event) => { if (!listRef.current?.contains(e.target as Node)) place(); };
    const onResize = () => setOpen(false);
    document.addEventListener("mousedown", outside);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", outside);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, place]);

  React.useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key.length === 1) {
      const i = options.findIndex((o) => optLabel(o).toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setActive(i);
    }
  };

  const trigger = variant === "field"
    ? `mt-1.5 h-10 w-full ${invalid ? "border-[#EF5B67]" : "border-[#DCE6F7]"} font-medium`
    : "h-10 min-w-[150px] border-[#DCE6F7] font-semibold";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-[13px] text-[#10284A] outline-none transition hover:border-[#B9CDEE] focus-visible:border-[#1F63E8] focus-visible:ring-2 focus-visible:ring-[#1F63E8]/20 ${open ? "border-[#1F63E8] ring-2 ring-[#1F63E8]/15" : ""} ${trigger} ${className}`}
      >
        <span className={`truncate ${current ? "" : "text-[#7C8CA6]"}`}>{current || placeholder}</span>
        <ChevronDown size={15} className={`shrink-0 text-[#617492] transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      {open && pos && createPortal(
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label={ariaLabel}
          style={{ left: pos.left, top: pos.top, width: pos.width, maxHeight: pos.maxHeight }}
          className="fixed z-[80] overflow-y-auto rounded-xl [scrollbar-color:#C9D8F0_transparent] [scrollbar-width:thin] border border-[#E6ECF6] bg-white p-1.5 shadow-[0_12px_32px_rgba(16,40,74,.16)]"
        >
          {options.map((o, i) => {
            const selected = optValue(o) === value;
            return (
              <li
                key={optValue(o) || `empty-${i}`}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13px] ${i === active ? "bg-[#F3F8FF]" : ""} ${selected ? "font-bold text-[#1F63E8]" : "font-medium text-[#10284A]"}`}
              >
                <span className="truncate">{optLabel(o)}</span>
                {selected && <Check size={15} className="shrink-0" />}
              </li>
            );
          })}
        </ul>,
        document.body,
      )}
    </>
  );
}

/** 2×2 (or 4-up) small facts that sit under a chart or donut so cards don't end in blank space. */
export function MiniFacts({ items, columns = 2, gridClass, dense }: { items: Array<{ label: string; value: React.ReactNode; hint?: string; color?: string; className?: string }>; columns?: 2 | 4; gridClass?: string; dense?: boolean }) {
  return (
    <div className={`mt-5 grid gap-3 ${gridClass ?? (columns === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2")}`}>
      {items.map((f) => (
        <div key={f.label} className={`rounded-lg bg-[#F8FAFD] ${dense ? "px-3 py-2.5" : "px-3.5 py-3"} ${f.className ?? ""}`}>
          <p className="truncate text-[11px] font-semibold text-[#6B7C99]">{f.label}</p>
          <p className={`mt-1 truncate font-extrabold leading-tight ${dense ? "text-[15px]" : "text-[18px]"}`} style={{ color: f.color ?? "#10284A" }}>{f.value}</p>
          {f.hint && <p className="mt-0.5 truncate text-[10px] text-[#8795AA]">{f.hint}</p>}
        </div>
      ))}
    </div>
  );
}

/** Quick-action tiles (ManagerDashboard/ui QuickActions look) that stretch to fill their card. */
export function QuickTiles({ items }: { items: Array<[string, React.ElementType, () => void]> }) {
  return (
    <div className="mt-4 grid flex-1 auto-rows-fr grid-cols-2 gap-3">
      {items.map(([label, Icon, onClick]) => (
        <button key={label} type="button" onClick={onClick} className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-[#DCE6F7] bg-gradient-to-b from-[#F3F8FF] to-[#E6F0FF] px-2 text-center text-[12px] font-bold text-[#10284A] transition hover:border-[#1F63E8] hover:shadow-sm">
          <Icon size={23} className="text-[#1F63E8]" />{label}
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
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stacked = box.w > 0 && box.w < 300; // narrow cards: legend under the donut
  const size = Math.round(Math.max(130, Math.min(stacked ? box.w * 0.62 : box.w * 0.5, (stacked ? box.h - legendH - 20 : box.h) - 8, 260)));
  return (
    <div ref={ref} className="relative mt-4 flex-1" style={{ minHeight: stacked ? legendH + 170 : floor }}>
      {box.w > 0 && (
        <div className={`absolute inset-0 flex items-center justify-around gap-5 ${stacked ? "flex-col justify-center" : ""}`}>
          <Donut segments={segments} max={max} size={size} thickness={Math.round(size * 0.14)}>
            <div style={{ transform: `scale(${Math.min(1.35, size / 150)})` }}>{center}</div>
          </Donut>
          <div className="min-w-0 space-y-2.5 text-[13px]">
            {legend.map((l) => (
              <div key={l.label} className="grid grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-x-2.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                <span className="truncate font-medium">{l.label}{l.hint && <span className="block text-[10px] font-normal text-[#8795AA]">{l.hint}</span>}</span>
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
