import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Bell, Building2, CalendarDays, Clock3, FileText,
  LayoutDashboard, LogOut, Menu, Search, Settings2, UserRound, Users,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSidebarScroll } from "../../hooks/useSidebarScroll";
import logo from "../../assets/OnexHRLogo.png";
import SystemAdminPages from "./SystemAdminPages";
import { createInitialData } from "./systemAdminData";
import { readAnnouncementPosts } from "../../lib/announcementPosts";
import {
  GLOBAL_NOTIFICATIONS_CHANGED_EVENT,
  readGlobalNotificationStore,
  writeGlobalNotificationStore,
} from "../../lib/globalNotificationStore";
import { SYSTEM_ADMIN_TOKEN_KEY } from "./systemAdminApi";
import type { PageSlug } from "./types";
import "./systemAdmin.css";

const NAV_ITEMS: Array<{ slug: PageSlug; label: string; icon: typeof LayoutDashboard }> = [
  { slug: "dashboard", label: "Overview", icon: LayoutDashboard },
  { slug: "organization-requests", label: "Organization Requests", icon: FileText },
  { slug: "organization-management", label: "Organization Management", icon: Building2 },
  { slug: "user-management", label: "User Admin Management", icon: Users },
  { slug: "system-announcements", label: "System Announcements", icon: Bell },
  { slug: "global-notifications", label: "Global Notifications", icon: Activity },
  { slug: "platform-analytics", label: "Platform Usage Analytics", icon: CalendarDays },
  { slug: "activity-logs", label: "Activity Logs", icon: Clock3 },
  { slug: "settings", label: "Settings", icon: Settings2 },
];

export default function SystemAdminApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navSearch, setNavSearch] = useState("");
  const [pageData, setPageData] = useState(() => {
    const initialData = createInitialData();
    const storedNotifications = readGlobalNotificationStore();
    if (storedNotifications) {
      initialData.notifications = storedNotifications;
    } else {
      writeGlobalNotificationStore(initialData.notifications);
    }
    initialData.announcements = (readAnnouncementPosts() ?? [])
      .filter((post) => post.source === "system-admin")
      .map((post) => ({
        id: String(post.id),
        title: post.title,
        message: post.message,
        audience: post.audience,
        status: post.status,
        createdAt: post.date,
      }));
    return initialData;
  });
  const navRef = useRef<HTMLElement | null>(null);
  const token = localStorage.getItem(SYSTEM_ADMIN_TOKEN_KEY);
  const activeSlug = location.pathname.split("/")[2] || "dashboard";
  const formattedDate = useMemo(() => new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  }).format(new Date()), []);
  useSidebarScroll("system-admin", navRef);

  useEffect(() => {
    const refreshNotifications = () => {
      const notifications = readGlobalNotificationStore();
      if (notifications) {
        setPageData((current) => ({ ...current, notifications }));
      }
    };
    window.addEventListener(GLOBAL_NOTIFICATIONS_CHANGED_EVENT, refreshNotifications);
    window.addEventListener("storage", refreshNotifications);
    return () => {
      window.removeEventListener(GLOBAL_NOTIFICATIONS_CHANGED_EVENT, refreshNotifications);
      window.removeEventListener("storage", refreshNotifications);
    };
  }, []);

  if (activeSlug === "login") return <Navigate to={token ? "/system-admin/dashboard" : "/"} replace />;
  if (!token) return <Navigate to="/" replace />;

  function logout() {
    localStorage.removeItem(SYSTEM_ADMIN_TOKEN_KEY);
    navigate("/", { replace: true });
  }

  const activePage = NAV_ITEMS.find((item) => item.slug === activeSlug);
  if (!activePage) return <Navigate to="/error404-not-found" replace />;
  const pageSlug: PageSlug = activePage.slug;
  return (
    <div className="system-admin">
      {sidebarOpen && <button className="sa-sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sa-sidebar${sidebarOpen ? " sa-sidebar-open" : ""}`}>
        <div className="sa-brand">
          <Link className="sa-brand-home" to="/" aria-label="OnexHR home"><img src={logo} alt="OnexHR" /></Link>
        </div>
        <nav ref={navRef} aria-label="System Admin navigation" className="sa-nav">
          {NAV_ITEMS.filter(({ label }) => label.toLowerCase().includes(navSearch.toLowerCase())).map(({ slug, label, icon: Icon }) => (
            <button key={slug} aria-current={pageSlug === slug ? "page" : undefined} className={`sa-nav-link${pageSlug === slug ? " active" : ""}`} onClick={() => { navigate(`/system-admin/${slug}`); setSidebarOpen(false); }}>
              <Icon size={20} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sa-sidebar-bottom"><button className="sa-logout-link" onClick={logout}><LogOut size={20} /><span>Log out</span></button></div>
      </aside>
      <main className="sa-main">
        <header className="sa-topbar">
          <button className="sa-mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
          <label className="sa-top-search"><Search size={17} /><input value={navSearch} onChange={(event) => setNavSearch(event.target.value)} placeholder="Search platform pages..." aria-label="Search platform navigation" /></label>
          <div className="sa-topbar-actions">
            <button className="sa-notification-button" type="button" onClick={() => navigate("/system-admin/global-notifications")} aria-label="Open global notifications"><Bell size={20} /></button>
            <span className="sa-date-pill"><CalendarDays size={16} />{formattedDate}</span>
            <div className="sa-topbar-user"><div className="sa-profile-avatar hms-avatar-glow-system"><UserRound size={20} /></div><div><strong>System Admin</strong><span>Platform administrator</span></div></div>
          </div>
        </header>
        <div className="sa-content" key={pageSlug}>
          <SystemAdminPages page={pageSlug} data={pageData} setData={setPageData} onNavigate={(slug) => navigate(`/system-admin/${slug}`)} />
        </div>
        <footer className="sa-page-footer">
          <span>© {new Date().getFullYear()} OnexHR. All rights reserved.</span>
          <span>People. Progress. Together. <span className="sa-page-footer-heart" aria-label="love">♥</span></span>
        </footer>
      </main>
    </div>
  );
}
