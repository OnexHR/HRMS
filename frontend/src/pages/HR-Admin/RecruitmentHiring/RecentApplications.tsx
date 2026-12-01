
import React from "react";
import { Users, ArrowRight } from "lucide-react";

const applications = [
  {
    name: "Soumyadeep Paul",
    position: "Software Developer",
    initials: "SP",
    time: "2h ago",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Riya Sharma",
    position: "UI/UX Designer",
    initials: "RS",
    time: "3h ago",
    color: "bg-cyan-100 text-cyan-700",
  },
  {
    name: "Arjun Kumar",
    position: "Data Analyst",
    initials: "AK",
    time: "5h ago",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Megha Das",
    position: "HR Executive",
    initials: "MD",
    time: "6h ago",
    color: "bg-purple-100 text-purple-700",
  },
];

const RecentApplications: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Recent Applications</h2>
        </div>

        <button className="flex items-center gap-2 text-sm font-semibold text-blue-600">
          View All <ArrowRight size={16} />
        </button>
      </div>

      <div className="space-y-5">
        {applications.map((application) => (
          <div key={application.name} className="flex items-center gap-3">
            <div className="relative flex flex-col items-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${application.color}`}
              >
                {application.initials}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-800">
                {application.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Applied for {application.position}
              </p>
            </div>

            <span className="shrink-0 text-xs text-slate-400">
              {application.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentApplications;
