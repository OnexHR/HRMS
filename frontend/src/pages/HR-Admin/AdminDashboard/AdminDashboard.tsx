import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AdminSidebar from '../AdminSidebar'
import AdminHeader from '../AdminHeader'
import Dashboard from '../Dashboard/Dashboard'
import EmployeeManagement from '../EmployeeManagement/EmployeeManagement'
import ManagerManagement from '../ManagerManagement/ManagerManagement'
import RecruitmentHiring from '../RecruitmentHiring/RecruitmentHiring'
import OnboardingOffboarding from '../OnboardingOffboarding/OnboardingOffboarding'
import Attendance from '../Attendance/Attendance'
import LeaveManagement from '../LeaveManagement/LeaveManagement'
import LeaveRequest from '../LeaveRequest/LeaveRequest'
import EmployeeEngagement from '../EmployeeEngagement/EmployeeEngagement'
import PayrollCompensation from '../PayrollCompensation/PayrollCompensation'
import SalaryRecordsPage from '../../../components/SalaryRecordsPage'
import Announcements from '../Announcements/Announcements'
import RolesPermissions from '../RolesPermissions/RolesPermissions'
import Settings from '../Settings/Settings'
import HelpSupport from '../HelpSupport'
import Holidays from '../Holidays'
import Worklist from '../Worklist/Worklist'
import Profile from '../Profile/Profile'
import Footer2 from '../../../components/Footer2'
import EmployeeProfile from '../../EmployeeDashboard/Sections/EmployeeProfile'
import AssignTask from '../AssignTask/AssignTask'

const AdminDashboard: React.FC = () => {
  const isPayrollRoute = useLocation().pathname.endsWith('/payroll')

  return (
    <div className="admin-workspace min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <AdminSidebar />

      <main className={`ml-60 ${isPayrollRoute ? '' : 'min-h-screen'}`}>
        <AdminHeader />
        <div
          className={
            isPayrollRoute
              ? 'space-y-6 p-4 pt-5 pb-2 sm:px-6 sm:pt-6 sm:pb-2'
              : 'space-y-6 p-4 pt-5 sm:p-6'
          }
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/worklist" element={<Worklist />} />
            <Route path="/assign-task" element={<AssignTask />} />
            <Route path="/profile" element={<EmployeeProfile embedded />} />
            <Route path="/employees" element={<EmployeeManagement />} />
            <Route path="/managers" element={<ManagerManagement />} />
            <Route path="/recruitment" element={<RecruitmentHiring />} />
            <Route path="/onboarding" element={<OnboardingOffboarding />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/leaves" element={<LeaveManagement />} />
            <Route path="/leave-request" element={<LeaveRequest />} />
            <Route path="/holidays" element={<Holidays />} />
            <Route path="/engagement" element={<EmployeeEngagement />} />
            <Route path="/payroll" element={<PayrollCompensation />} />
            <Route path="/salary" element={<SalaryRecordsPage />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/roles-permissions" element={<RolesPermissions />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/help-support" element={<HelpSupport />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
        <Footer2 />
      </main>
    </div>
  )
}

export default AdminDashboard
