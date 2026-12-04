
import React from "react";
import { MessageSquare, Star } from "lucide-react";

export const employeeFeedbackData = [
  {
    name: "Ananya Verma",
    department: "Engineering",
    rating: 5,
    comment: "The team collaboration and work environment have been excellent.",
    date: "June 18, 2025",
  },
  {
    name: "Rahul Khanna",
    department: "Marketing",
    rating: 4,
    comment: "I appreciate the learning opportunities and support from my manager.",
    date: "June 16, 2025",
  },
  {
    name: "Meera Joshi",
    department: "HR",
    rating: 5,
    comment: "The employee engagement activities have made the workplace more enjoyable.",
    date: "June 14, 2025",
  },
];

const EmployeeFeedback: React.FC = () => {
  return (
    <div className="flex h-[460px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex shrink-0 items-center">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Feedback
          </h2>
        </div>
      </div>

      <div className="min-h-0 max-h-[382px] flex-1 space-y-2 overflow-y-auto pr-1">
        {employeeFeedbackData.map((item) => (
          <div
            key={item.name}
            className="flex h-[70px] shrink-0 flex-col justify-center rounded-lg border border-slate-100 px-3 py-2"
          >
            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {item.department}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                {Array.from({ length: item.rating }).map((_, index) => (
                  <Star
                    key={index}
                    size={12}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            </div>

            <div className="mt-1 flex min-w-0 items-center justify-between gap-2">
              <p
                className="min-w-0 truncate text-xs text-slate-700"
                title={item.comment}
              >
                {item.comment}
              </p>
              <p className="shrink-0 text-[10px] text-slate-400">
                {item.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeFeedback;
