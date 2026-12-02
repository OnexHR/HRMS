/**
 * Organization Dashboard (the organization's super admin) — mounted at /org/*.
 * Front-end only with dummy data; layout copied from the manager dashboard.
 * See docs/org-dashboard.md.
 */
import React, { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header, Sidebar, Toast } from "./Layout";
import { NAV } from "./data";
import { OrgProvider } from "./store";

const PAGES: Record<string, React.LazyExoticComponent<React.FC>> = {
  "": lazy(() => import("./Home")),
  employees: lazy(() => import("./Employees")),
  admins: lazy(() => import("./Admins")),
  departments: lazy(() => import("./Departments")),
  recruitment: lazy(() => import("./Recruitment")),
  attendance: lazy(() => import("./Attendance")),
  leaves: lazy(() => import("./Leaves")),
  payroll: lazy(() => import("./Payroll")),
  performance: lazy(() => import("./Performance")),
  announcements: lazy(() => import("./Announcements")),
  reports: lazy(() => import("./Reports")),
  roles: lazy(() => import("./Roles")),
  settings: lazy(() => import("./Settings")),
};

function PageLoading() {
  return <div className="px-4 py-10 text-center text-[12px] text-[#8795AA] lg:px-6">Loading…</div>;
}

const OrgDashboard: React.FC = () => {
  const { pathname } = useLocation();
  const current = NAV.find((n) => n.path === pathname.replace(/^\/org\/?/, "").split("/")[0]);

  React.useEffect(() => {
    document.title = `${current?.label ?? "Dashboard"} · Organization Dashboard · OnexHR`;
  }, [current]);

  return (
    <OrgProvider>
      <div className="min-h-screen bg-[#F5F8FE] text-[#10284A]">
        <Sidebar />
        <main className="ml-14 min-h-screen min-w-0 md:ml-52">
          <Header />
          <Suspense fallback={<PageLoading />}>
            <Routes>
              {NAV.map(({ path }) => {
                const Page = PAGES[path];
                return path ? <Route key={path} path={path} element={<Page />} /> : <Route key="home" index element={<Page />} />;
              })}
              <Route path="*" element={<Navigate to="/org" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Toast />
      </div>
    </OrgProvider>
  );
};

export default OrgDashboard;
