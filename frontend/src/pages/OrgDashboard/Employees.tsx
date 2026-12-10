import React, { useState } from "react";
import { Download } from "lucide-react";
import EmployeeStats from "../HR-Admin/EmployeeManagement/EmployeeStats";
import EmployeeDirectory from "../HR-Admin/EmployeeManagement/EmployeeDirectory";
import DepartmentWiseEmployees from "../HR-Admin/EmployeeManagement/DepartmentWiseEmployees";
import AddEmployeeModal from "../HR-Admin/EmployeeManagement/AddEmployeeModal";
import { INITIAL_EMPLOYEES, type Employee } from "../HR-Admin/directoryData";
import Transitions from "./Transitions";
import { Tabs } from "./Layout";
import { downloadCsv } from "../ManagerDashboard/ui";

const Employees: React.FC = () => {
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [createdMessage, setCreatedMessage] = useState("");
  const [view, setView] = useState<"management" | "transitions">("management");
  const [directoryEmployees, setDirectoryEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);

  const exportEmployees = () => {
    downloadCsv("employee-directory.csv", [
      ["Employee ID", "Name", "Department", "Designation", "Email", "Phone", "Status", "Joining Date", "Reports To"],
      ...directoryEmployees.map((employee) => [
        employee.employeeCode,
        employee.name,
        employee.department,
        employee.designation,
        employee.email,
        employee.phone,
        employee.status,
        employee.joinDate ?? "",
        employee.reportingTo ?? "",
      ]),
    ]);
  };

  return (
    <>
      <div className="text-gray-800">
        {createdMessage && (
          <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {createdMessage}
          </p>
        )}

        <div className="admin-page-banner mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-blue-950">Employee Management</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your organization's workforce efficiently.
            </p>
          </div>

          {view === "management" && (
            <button
              type="button"
              onClick={() => {
                setCreatedMessage("");
                setIsAddEmployeeOpen(true);
              }}
              className="rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 hover:brightness-110"
            >
              + Add Employee
            </button>
          )}
        </div>

        <div className="mb-6 rounded-xl border border-[#DCE6F7] bg-white p-3 shadow-[0_4px_16px_rgba(30,64,120,.06)]">
          <Tabs
            tabs={[
              ["management", "Employee Management"],
              ["transitions", "Onboarding & Exits"],
            ] as const}
            value={view}
            onChange={setView}
            showBorder={false}
            right={view === "management" ? (
              <button
                type="button"
                onClick={exportEmployees}
                className="flex h-10 items-center gap-2 rounded-lg bg-[#1F63E8] px-4 text-[13px] font-bold text-white transition hover:bg-[#1850C0]"
              >
                <Download size={15} />
                Export CSV
              </button>
            ) : null}
          />
        </div>

        {view === "management" ? (
          <div className="space-y-6">
            <section className="rounded-2xl border border-[#DCE6F7] bg-white p-4 shadow-[0_4px_16px_rgba(30,64,120,.06)] sm:p-5">
              <EmployeeStats />
            </section>
            <EmployeeDirectory onEmployeesChange={setDirectoryEmployees} />
            <DepartmentWiseEmployees />
          </div>
        ) : (
          <Transitions />
        )}
      </div>

      {isAddEmployeeOpen && (
        <AddEmployeeModal
          onClose={() => setIsAddEmployeeOpen(false)}
          onCreated={() => setCreatedMessage("Employee created successfully.")}
        />
      )}
    </>
  );
};

export default Employees;
