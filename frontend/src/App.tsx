import React, { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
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
import ManagerDashboard from "./pages/ManagerDashboard/ManagerDashboard";
import AdminDashboard from "./pages/HR-Admin/AdminDashboard/AdminDashboard";
import EventBannerOverlay from "./components/EventBannerOverlay";
import AppToastViewport from "./components/AppToastViewport";

// Organization Dashboard (organization super admin) — front-end only, loaded on demand.
const OrgDashboard = lazy(() => import("./pages/OrgDashboard/OrgDashboard"));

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
    window.scrollTo(0, 0);
    document
      .querySelectorAll<HTMLElement>("[data-route-scroll-container]")
      .forEach((container) => {
        container.scrollTop = 0;
        container.scrollLeft = 0;
      });
  }, [pathname]);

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

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <EventBannerOverlay />
      <AppToastViewport />
      <Routes>
        <Route path="/" element={<Landingpage />} />
        <Route path="/employee" element={<RequireSignIn><EmployeeDashboard /></RequireSignIn>} />
        <Route path="/employee/my-tasks" element={<RequireSignIn><MyTasks /></RequireSignIn>} />
        <Route path="/employee/team" element={<RequireSignIn><EmployeeTeam /></RequireSignIn>} />
        <Route path="/employee/apply-leave" element={<RequireSignIn><ApplyForLeave /></RequireSignIn>} />
        <Route path="/employee/profile" element={<RequireSignIn><EmployeeProfile /></RequireSignIn>} />
        <Route path="/employee/settings" element={<RequireSignIn><EmployeePasswordSetting /></RequireSignIn>} />
        <Route path="/employee/announcements" element={<RequireSignIn><Announcements /></RequireSignIn>} />
        <Route path="/employee/holidays" element={<RequireSignIn><Holidays /></RequireSignIn>} />
        <Route path="/employee/salary" element={<RequireSignIn><EmployeeSalaryPage /></RequireSignIn>} />
        <Route path="/employee/*" element={<Navigate to="/employee" replace />} />
        <Route path="/manager/*" element={<ManagerDashboard />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/org/*" element={<Suspense fallback={null}><OrgDashboard /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
