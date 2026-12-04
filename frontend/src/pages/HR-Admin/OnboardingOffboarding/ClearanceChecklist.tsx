import React from "react";
import { ClipboardCheck, CheckCircle2, Clock } from "lucide-react";

const checklist = [
  {
    title: "Return Company Assets",
    description: "Laptop, ID card and accessories",
    employee: "Amit Sharma",
    status: "Completed",
    completed: true,
  },
  {
    title: "Revoke System Access",
    description: "Email, applications and internal tools",
    employee: "Neha Verma",
    status: "Pending",
    completed: false,
  },
  {
    title: "Complete Knowledge Transfer",
    description: "Handover documents and responsibilities",
    employee: "Karan Patel",
    status: "Completed",
    completed: true,
  },
  {
    title: "Final Settlement",
    description: "Salary, reimbursements and dues",
    employee: "Priya Singh",
    status: "In Progress",
    completed: false,
  },
];

const ClearanceChecklist: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <ClipboardCheck className="h-6 w-6 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Clearance Checklist
          </h2>
          <p className="text-sm text-slate-500">
            Track employee exit clearance activities
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {checklist.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between gap-3 rounded-lg border border-slate-100 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              {item.completed ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              ) : (
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
              )}

              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
                <p className="mt-2 text-xs font-medium text-slate-600">
                  Employee: {item.employee}
                </p>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                item.status === "Completed"
                  ? "bg-green-100 text-green-700"
                  : item.status === "Pending"
                    ? "bg-orange-100 text-orange-700"
                    : "bg-blue-100 text-blue-700"
              }`}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClearanceChecklist;