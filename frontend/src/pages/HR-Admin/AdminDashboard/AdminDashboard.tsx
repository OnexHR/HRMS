
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminSidebar from "../AdminSidebar";
import Dashboard from "../Dashboard/Dashboard";
import EmployeeManagement from "../EmployeeManagement/EmployeeManagement";
import ManagerManagement from "../ManagerManagement/ManagerManagement";
import RecruitmentHiring from "../RecruitmentHiring/RecruitmentHiring";
import OnboardingOffboarding from "../OnboardingOffboarding/OnboardingOffboarding";
import Attendance from "../Attendance/Attendance";
import LeaveManagement from "../LeaveManagement/LeaveManagement";
import EmployeeEngagement from "../EmployeeEngagement/EmployeeEngagement";
import PayrollCompensation from "../PayrollCompensation/PayrollCompensation";
import Announcements from "../Announcements/Announcements";
import RolesPermissions from "../RolesPermissions/RolesPermissions";
import Settings from "../Settings/Settings";

const AdminDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="ml-64 min-h-screen p-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<EmployeeManagement />} />
          <Route path="/managers" element={<ManagerManagement />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
          <Route path="/recruitment" element={<RecruitmentHiring />} />
          <Route path="/onboarding" element={<OnboardingOffboarding />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/leaves" element={<LeaveManagement />} />
          <Route path="/engagement" element={<EmployeeEngagement />} />
          <Route path="/payroll" element={<PayrollCompensation />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/roles-permissions" element={<RolesPermissions />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminDashboard;
