
import React, { useState } from "react";
import EmployeeStats from "./EmployeeStats";
import EmployeeDirectory from "./EmployeeDirectory";
import DepartmentWiseEmployees from "./DepartmentWiseEmployees";
import RecentActivities from "./RecentActivities";
import QuickActions from "./QuickActions";
import AddEmployeeModal from "./AddEmployeeModal";

const EmployeeManagement: React.FC = () => {
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);

  return (
    <>
      <div className="min-h-screen bg-slate-50 text-gray-800">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="mb-2 text-sm text-gray-500">
              Dashboard / Employee Management
            </p>

            <h1 className="text-2xl font-bold text-blue-950">
              Employee Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your organization's workforce efficiently.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddEmployeeOpen(true)}
            className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            + Add Employee
          </button>
        </div>

        <section className="mb-6">
          <EmployeeStats />
        </section>

        <section className="mb-6">
          <EmployeeDirectory />
        </section>

        <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <DepartmentWiseEmployees />
          <RecentActivities />
        </section>

        <section className="mb-6">
          <QuickActions />
        </section>
      </div>

      {isAddEmployeeOpen && (
        <AddEmployeeModal
          onClose={() => setIsAddEmployeeOpen(false)}
        />
      )}
    </>
  );
};

export default EmployeeManagement;
