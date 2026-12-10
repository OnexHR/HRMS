import React from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import useMyAttendance from "../../../hooks/useMyAttendance";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import SalaryRecordsPage from "../../../components/SalaryRecordsPage";
import Footer2 from "../../../components/Footer2";

const EmployeeSalaryPage: React.FC = () => {
  const { employee } = useEmployeeAuth();
  const {
    attendanceToday,
    loading,
    error: attendanceError,
    refresh: refreshAttendance,
  } = useMyAttendance({ localOnly: true });
  const employeeCode = employee?.employeeCode;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF] text-gray-800">
      <Sidebar active="salary" />
      <main className="ml-60 min-h-screen">
        <Header
          variant="dashboard"
          attendanceToday={attendanceToday}
          loading={loading}
          onRefresh={refreshAttendance}
          subtitle="Your salary payments and monthly deductions."
        />
        <div className="space-y-6 p-6">
          {attendanceError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600"
            >
              {attendanceError}
            </div>
          )}
          <SalaryRecordsPage employeeCode={employeeCode} />
        </div>
        <Footer2 />
      </main>
    </div>
  );
};

export default EmployeeSalaryPage;
