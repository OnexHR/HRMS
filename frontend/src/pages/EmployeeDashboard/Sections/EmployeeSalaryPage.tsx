import React from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import useMyAttendance from "../../../hooks/useMyAttendance";
import { useEmployeeAuth } from "../../../contexts/EmployeeAuthContext";
import SalaryRecordsPage from "../../../components/SalaryRecordsPage";
import Footer2 from "../../../components/Footer2";
import { readSessionIdentity } from "../../../lib/sessionIdentity";
import { demoSalaryEmployees } from "../../HR-Admin/PayrollCompensation/EmployeeSalaryDetails";

const EmployeeSalaryPage: React.FC<{ managerMode?: boolean }> = ({ managerMode = false }) => {
  const { employee } = useEmployeeAuth();
  const {
    attendanceToday,
    loading,
    error: attendanceError,
    refresh: refreshAttendance,
  } = useMyAttendance({ localOnly: true });
  const session = readSessionIdentity();
  const sessionCode = session.employeeCode;
  const sessionName = [session.firstName, session.lastName].filter(Boolean).join(" ").trim() ||
    session.fullName ||
    session.name ||
    "";
  const managerCode = demoSalaryEmployees.find((item) =>
    item.id === sessionCode ||
    item.name.toLowerCase() === sessionName.toLowerCase()
  )?.id ?? "MGR001";
  const employeeCode = managerMode ? managerCode : employee?.employeeCode;

  return (
    <div className={`${managerMode ? "" : "min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF]"} text-gray-800`}>
      {!managerMode && <Sidebar active="salary" />}
      <main className={managerMode ? "min-w-0" : "ml-60 min-h-screen"}>
        {!managerMode && <Header
          variant="dashboard"
          hideBanner
          attendanceToday={attendanceToday}
          loading={loading}
          onRefresh={refreshAttendance}
          subtitle="Your salary payments and monthly deductions."
        />}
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
        {!managerMode && <Footer2 />}
      </main>
    </div>
  );
};

export default EmployeeSalaryPage;
