import React from "react";
import { Users } from "lucide-react";

const stages = [
  { number: 1, title: "Offer Accepted", count: 8, completed: true },
  { number: 2, title: "Documents", count: 6, completed: true },
  { number: 3, title: "Joining Scheduled", count: 3, completed: true },
  { number: 4, title: "Onboarded", count: 18, completed: false },
];

const OnboardingPipeline: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Onboarding Pipeline
          </h2>
        </div>

        <button className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View All →
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {stages.map((stage, index) => (
          <div key={stage.number} className="relative text-center">
            <div className="flex items-center">
              {index > 0 && (
                <div
                  className={`h-0.5 flex-1 ${
                    stage.completed ? "bg-blue-600" : "bg-slate-300"
                  }`}
                />
              )}

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                  stage.completed ? "bg-blue-600" : "bg-slate-400"
                }`}
              >
                {stage.number}
              </div>

              {index < stages.length - 1 && (
                <div
                  className={`h-0.5 flex-1 ${
                    stages[index + 1].completed
                      ? "bg-blue-600"
                      : "bg-slate-300"
                  }`}
                />
              )}
            </div>

            <h3 className="mt-3 text-sm font-bold text-slate-900">
              {stage.title}
            </h3>

            <p className="mt-1 text-sm text-slate-700">
              ({stage.count})
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OnboardingPipeline;