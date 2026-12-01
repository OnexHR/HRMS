
import React from "react";
import { MessageSquare, Star, ArrowRight } from "lucide-react";

const feedback = [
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Feedback
          </h2>
        </div>

        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All <ArrowRight size={17} />
        </button>
      </div>

      <div className="space-y-4">
        {feedback.map((item) => (
          <div
            key={item.name}
            className="rounded-lg border border-slate-100 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.department}</p>
              </div>

              <div className="flex items-center gap-1">
                {Array.from({ length: item.rating }).map((_, index) => (
                  <Star
                    key={index}
                    size={14}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-700">{item.comment}</p>
            <p className="mt-2 text-xs text-slate-400">{item.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeFeedback;
