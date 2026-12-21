/**
 * Organization Dashboard (the organization's super admin) — mounted at /org/*.
 * Front-end only with dummy data; layout copied from the manager dashboard.
 * See docs/org-dashboard.md.
 */
import React, { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header, Sidebar } from "./Layout";
import { NAV } from "./data";
import { getOrgPreferenceUserId, getOrgTheme, OrgProvider, type OrgTheme, useOrg } from "./store";
import Footer2 from "../../components/Footer2";

const PAGES: Record<string, React.LazyExoticComponent<React.FC>> = {
  "": lazy(() => import("./Home")),
  "co-founders": lazy(() => import("./OrganizationAdmins")),
  employees: lazy(() => import("./Employees")),
  admins: lazy(() => import("./Admins")),
  departments: lazy(() => import("./Departments")),
  recruitment: lazy(() => import("./Recruitment")),
  attendance: lazy(() => import("./Attendance")),
  tasks: lazy(() => import("./Tasks")),
  leaves: lazy(() => import("./Leaves")),
  holidays: lazy(() => import("./Holidays")),
  events: lazy(() => import("./Events")),
  payroll: lazy(() => import("./Payroll")),
  performance: lazy(() => import("./Performance")),
  announcements: lazy(() => import("./Announcements")),
  reports: lazy(() => import("./Reports")),
  roles: lazy(() => import("./Roles")),
  profile: lazy(() => import("./OrgProfile")),
  settings: lazy(() => import("./Settings")),
  "help-support": lazy(() => import("./OrgHelpSupport")),
};

function PageLoading() {
  return <div className="px-4 py-10 text-center text-[12px] text-[#8795AA] lg:px-6">Loading…</div>;
}

const OrgDashboard: React.FC = () => {
  const { pathname } = useLocation();
  const current = NAV.find((n) => n.path === pathname.replace(/^\/org\/?/, "").split("/")[0]);
  const pageLabel = current?.label ?? (pathname === "/org/holidays" ? "Holidays" : "Dashboard");

  React.useEffect(() => {
    document.title = `${pageLabel} · Organization Dashboard · OnexHR`;
  }, [pageLabel]);

  return (
    <OrgProvider>
      <OrgDashboardFrame />
    </OrgProvider>
  );
};

const OrgDashboardFrame: React.FC = () => {
  const { data } = useOrg();
  const userId = getOrgPreferenceUserId(data);
  const [theme, setTheme] = React.useState<OrgTheme>(() => getOrgTheme(userId));

  React.useEffect(() => {
    const handleThemeChange = (event: Event) => {
      const detail = (event as CustomEvent<{ userId: string; theme: OrgTheme }>).detail;
      if (detail.userId === userId) setTheme(detail.theme);
    };
    window.addEventListener("org-appearance-change", handleThemeChange);
    return () => window.removeEventListener("org-appearance-change", handleThemeChange);
  }, [userId]);

  return (
    <div data-theme={theme} className="admin-workspace org-dashboard min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar />
      <main className="ml-16 min-h-screen min-w-0 md:ml-60">
        <Header />
        <div className="p-4 pt-5 sm:p-6">
          <Suspense fallback={<PageLoading />}>
            <Routes>
              {NAV.map(({ path }) => {
                const Page = PAGES[path];
                return path ? <Route key={path} path={path} element={<Page />} /> : <Route key="home" index element={<Page />} />;
              })}
              <Route path="*" element={<Navigate to="/error404-not-found" replace />} />
            </Routes>
          </Suspense>
        </div>
        <Footer2 />
      </main>
    </div>
  );
};

export default OrgDashboard;
