
import React from "react";
import PayrollStats from "./PayrollStats";
import RecentPayrollRuns from "./RecentPayrollRuns";
import SalaryBreakdown from "./SalaryBreakdown";
import DeductionsOverview from "./DeductionsOverview";
import BenefitsAllowances from "./BenefitsAllowances";
import EmployeeSalaryDetails from "./EmployeeSalaryDetails";
import PayrollQuickActions from "./PayrollQuickActions";
import PayrollWorkflow from "./PayrollWorkflow";

const PayrollCompensation: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-900">
          Payroll &amp; Compensation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage employee salaries, payroll processing, deductions, and benefits.
        </p>
      </div>

      <section aria-label="Payroll summary">
        <PayrollStats />
      </section>

      <section aria-label="Recent payroll runs">
        <RecentPayrollRuns />
      </section>

      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <SalaryBreakdown />
        <DeductionsOverview />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <BenefitsAllowances />
        <div className="flex flex-col gap-5">
          <PayrollQuickActions />
          <PayrollWorkflow />
        </div>
      </div>

      <EmployeeSalaryDetails />
    </div>
  );
};

export default PayrollCompensation;
