
import React from "react";
import { CalendarDays, ArrowRight, Eye } from "lucide-react";

const payrollRuns = [
  { month: "June 2025", date: "Jun 30, 2025", amount: "₹12,85,000", status: "Completed" },
  { month: "May 2025", date: "May 31, 2025", amount: "₹12,62,000", status: "Completed" },
  { month: "April 2025", date: "Apr 30, 2025", amount: "₹12,40,000", status: "Completed" },
  { month: "March 2025", date: "Mar 31, 2025", amount: "₹12,10,000", status: "Completed" },
  { month: "February 2025", date: "Feb 28, 2025", amount: "₹11,95,000", status: "Completed" },
];

const RecentPayrollRuns: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Recent Payroll Runs
          </h2>
        </div>

        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All <ArrowRight size={17} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-700">
              <th className="px-3 py-3 font-semibold">Month</th>
              <th className="px-3 py-3 font-semibold">Payroll Date</th>
              <th className="px-3 py-3 font-semibold">Total Amount</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {payrollRuns.map((run) => (
              <tr key={run.month} className="border-b border-slate-100">
                <td className="px-3 py-3 font-medium text-slate-800">
                  {run.month}
                </td>
                <td className="px-3 py-3 text-slate-600">{run.date}</td>
                <td className="px-3 py-3 font-medium text-slate-800">
                  {run.amount}
                </td>
                <td className="px-3 py-3">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {run.status}
                  </span>
                </td>
                <td className="px-3 py-3 text-center">
                  <button
                    type="button"
                    aria-label={`View ${run.month} payroll`}
                    className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentPayrollRuns;
