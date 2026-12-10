
import React from "react";
import PayrollStats from "./PayrollStats";
import RecentPayrollRuns from "./RecentPayrollRuns";
import SalaryBreakdown from "./SalaryBreakdown";
import DeductionsOverview from "./DeductionsOverview";
import BenefitsAllowances from "./BenefitsAllowances";
import EmployeeSalaryDetails from "./EmployeeSalaryDetails";
import PayrollQuickActions from "./PayrollQuickActions";
import PayrollWorkflow from "./PayrollWorkflow";
import { CalendarDays, Wallet } from "lucide-react";

const PayrollCompensation: React.FC = () => {
  return (
    <div className="space-y-5">
      <div className="admin-page-banner flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-600">
            Dashboard / Payroll &amp; Compensation
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Payroll &amp; Compensation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage employee salaries, payroll processing, deductions, and benefits.
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-xl border border-blue-200 bg-white/70 px-4 py-3 text-sm font-semibold text-blue-900 shadow-sm sm:flex">
          <CalendarDays size={17} className="text-blue-600" />
          Monthly payroll
          <Wallet size={17} className="ml-1 text-blue-600" />
        </div>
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
