import React, { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Landingpage from "./pages/landingpage/Landingpage";
import EmployeeDashboard from "./pages/EmployeeDashboard/EmployeeDashboard";
import MyTasks from "./pages/EmployeeDashboard/Sections/MyTasks";
import ApplyForLeave from "./pages/EmployeeDashboard/Sections/ApplyForLeave";
import EmployeeProfile from "./pages/EmployeeDashboard/Sections/EmployeeProfile";
import EmployeePasswordSetting from "./pages/EmployeeDashboard/Sections/EmployeePasswordSetting";
import Announcements from "./pages/EmployeeDashboard/Sections/Announcements";
import Holidays from "./pages/EmployeeDashboard/Sections/Holidays";
import EmployeeSalaryPage from "./pages/EmployeeDashboard/Sections/EmployeeSalaryPage";
import EmployeeTeam from "./pages/EmployeeDashboard/Sections/EmployeeTeam";
import EmployeeHelpSupport from "./pages/EmployeeDashboard/Sections/EmployeeHelpSupport";
import ManagerDashboard from "./pages/ManagerDashboard/ManagerDashboard";
import AdminDashboard from "./pages/HR-Admin/AdminDashboard/AdminDashboard";
import EventBannerOverlay from "./components/EventBannerOverlay";
import AppToastViewport from "./components/AppToastViewport";
import NotFound from "./components/NotFound";
import { readSessionIdentity } from "./lib/sessionIdentity";

// Organization Dashboard (organization super admin) — front-end only, loaded on demand.
const OrgDashboard = lazy(() => import("./pages/OrgDashboard/OrgDashboard"));
const SystemAdminApp = lazy(() => import("./pages/SystemAdmin/SystemAdminApp"));

const EmployeePanel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="employee-panel">{children}</div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document
      .querySelectorAll<HTMLElement>("[data-route-scroll-container]")
      .forEach((container) => {
        container.scrollTop = 0;
        container.scrollLeft = 0;
      });
  }, [pathname]);

  return null;
};

const PANEL_OVERVIEW_PATHS = ["/employee", "/manager", "/admin", "/org"] as const;
let previousPanelPath: string | null = null;

const PanelOverviewRedirect: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentPanelPath =
    PANEL_OVERVIEW_PATHS.find(
      (panelPath) => pathname === panelPath || pathname.startsWith(`${panelPath}/`),
    ) ?? null;

  useEffect(() => {
    const panelChanged =
      currentPanelPath !== null &&
      previousPanelPath !== null &&
      previousPanelPath !== currentPanelPath;
    if (panelChanged && pathname !== currentPanelPath) {
      navigate(currentPanelPath, { replace: true });
    }
    previousPanelPath = currentPanelPath;
  }, [currentPanelPath, navigate, pathname]);

  return null;
};

const RequireSignIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hasToken = Boolean(
    localStorage.getItem("employeeToken") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("hrms.demo.accessToken"),
  );

  return hasToken
    ? <>{children}</>
    : <Navigate to="/" replace state={{ from: location }} />;
};

function readStoredRole(storage: Storage, key: string) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return "";
    const value: unknown = JSON.parse(raw);
    return typeof value === "object" && value !== null && "role" in value && typeof value.role === "string"
      ? value.role.trim()
      : "";
  } catch (error) {
    console.error(`Could not read the stored role from ${key}.`, error);
    return "";
  }
}

const RequireManager: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hasToken = Boolean(
    localStorage.getItem("employeeToken") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("hrms.demo.accessToken"),
  );
  const role = (
    readStoredRole(sessionStorage, "hrms.demo.user") ||
    readStoredRole(localStorage, "employee") ||
    readSessionIdentity().role
  ).toLowerCase();

  if (!hasToken) return <Navigate to="/" replace state={{ from: location }} />;
  if (role !== "manager") {
    return <Navigate to={role === "admin" ? "/admin" : role === "employee" ? "/employee" : "/"} replace />;
  }
  return <>{children}</>;
};

const RequireOrganization: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hasToken = Boolean(
    localStorage.getItem("employeeToken") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("hrms.demo.accessToken"),
  );
  const role = (
    readStoredRole(sessionStorage, "hrms.demo.user") ||
    readStoredRole(localStorage, "employee") ||
    readSessionIdentity().role
  ).toLowerCase().replace(/[\s_-]+/g, "");

  if (!hasToken) return <Navigate to="/" replace state={{ from: location }} />;
  if (!["organization", "organizationadmin", "orgadmin", "founder"].includes(role)) {
    return <Navigate to={role === "admin" ? "/admin" : role === "manager" ? "/manager" : role === "employee" ? "/employee" : "/"} replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <PanelOverviewRedirect />
      <ScrollToTop />
      <EventBannerOverlay />
      <AppToastViewport />
      <Routes>
        <Route path="/" element={<Landingpage />} />
        <Route path="/employee" element={<EmployeePanel><RequireSignIn><EmployeeDashboard /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/my-tasks" element={<EmployeePanel><RequireSignIn><MyTasks /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/team" element={<EmployeePanel><RequireSignIn><EmployeeTeam /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/apply-leave" element={<EmployeePanel><RequireSignIn><ApplyForLeave /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/profile" element={<EmployeePanel><RequireSignIn><EmployeeProfile /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/settings" element={<EmployeePanel><RequireSignIn><EmployeePasswordSetting /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/announcements" element={<EmployeePanel><RequireSignIn><Announcements /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/holidays" element={<EmployeePanel><RequireSignIn><Holidays /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/salary" element={<EmployeePanel><RequireSignIn><EmployeeSalaryPage /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/help-support" element={<EmployeePanel><RequireSignIn><EmployeeHelpSupport /></RequireSignIn></EmployeePanel>} />
        <Route path="/employee/*" element={<RequireSignIn><Navigate to="/error404-not-found" replace /></RequireSignIn>} />
        <Route path="/manager/*" element={<RequireManager><ManagerDashboard /></RequireManager>} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/org/*" element={<RequireOrganization><Suspense fallback={null}><OrgDashboard /></Suspense></RequireOrganization>} />
        <Route path="/system-admin/*" element={<Suspense fallback={null}><SystemAdminApp /></Suspense>} />
        <Route path="/error404-not-found" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/error404-not-found" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
