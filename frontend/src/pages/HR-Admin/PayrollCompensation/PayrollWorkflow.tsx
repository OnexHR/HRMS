import React from "react";
import { ArrowRight, BadgeCheck, ClipboardList, Wallet } from "lucide-react";

const steps = [
  {
    title: "Prepare",
    description: "Confirm employee and salary changes",
    icon: ClipboardList,
  },
  {
    title: "Review",
    description: "Verify deductions and allowances",
    icon: BadgeCheck,
  },
  {
    title: "Process",
    description: "Run payroll and share payslips",
    icon: Wallet,
  },
];

const PayrollWorkflow: React.FC = () => (
  <section
    aria-labelledby="payroll-workflow-title"
    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
  >
    <div className="mb-4">
      <h2
        id="payroll-workflow-title"
        className="text-lg font-bold text-slate-900"
      >
        Payroll cycle workflow
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        A simple checklist for each payroll run
      </p>
    </div>

    <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {steps.map((step, index) => {
        const Icon = step.icon;

        return (
          <li
            key={step.title}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-blue-200 bg-white p-3 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
              <Icon size={17} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-blue-600">
                  0{index + 1}
                </span>
                <h3 className="text-sm font-semibold text-slate-800">
                  {step.title}
                </h3>
                {index < steps.length - 1 && (
                  <ArrowRight
                    size={12}
                    className="ml-auto shrink-0 text-slate-400 sm:hidden"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="mt-0.5 text-xs leading-4 text-slate-500">
                {step.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  </section>
);

export default PayrollWorkflow;
