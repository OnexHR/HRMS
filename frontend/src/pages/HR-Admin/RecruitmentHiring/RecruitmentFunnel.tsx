
import React from "react";
import { BarChart3, ArrowRight } from "lucide-react";

const stages = [
  { name: "Applicants", count: 156, width: "100%", color: "bg-blue-500" },
  { name: "Shortlisted", count: 28, width: "75%", color: "bg-indigo-400" },
  { name: "Interviewed", count: 16, width: "55%", color: "bg-purple-400" },
  { name: "Selected", count: 12, width: "35%", color: "bg-violet-400" },
];

const RecruitmentFunnel: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Recruitment Funnel</h2>
        </div>

        <button className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          View Details <ArrowRight size={16} />
        </button>
      </div>

      <div className="space-y-5">
        {stages.map((stage) => (
          <div
            key={stage.name}
            className="grid grid-cols-[minmax(0,1fr)_100px_35px] items-center gap-3"
          >
            <div className="flex h-10 items-center">
              <div
                className={`h-full rounded-r-md ${stage.color}`}
                style={{ width: stage.width }}
              />
            </div>

            <span className="text-sm font-medium text-slate-700">
              {stage.name}
            </span>

            <span className="text-right text-sm font-bold text-blue-950">
              {stage.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecruitmentFunnel;
