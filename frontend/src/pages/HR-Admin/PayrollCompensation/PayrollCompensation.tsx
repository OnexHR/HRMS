
import React from "react";
import PayrollStats from "./PayrollStats";
import RecentPayrollRuns from "./RecentPayrollRuns";
import SalaryBreakdown from "./SalaryBreakdown";
import DeductionsOverview from "./DeductionsOverview";
import BenefitsAllowances from "./BenefitsAllowances";
import EmployeeSalaryDetails from "./EmployeeSalaryDetails";
import PayrollQuickActions from "./PayrollQuickActions";

const PayrollCompensation: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Payroll & Compensation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage employee salaries, payroll processing, deductions, and benefits.
        </p>
      </div>

      <PayrollStats />

      <RecentPayrollRuns />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SalaryBreakdown />
        <DeductionsOverview />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <BenefitsAllowances />
        <PayrollQuickActions />
      </div>

      <EmployeeSalaryDetails />
    </div>
  );
};

export default PayrollCompensation;
