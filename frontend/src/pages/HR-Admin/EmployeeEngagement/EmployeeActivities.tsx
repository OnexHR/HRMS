
import React from "react";
import {
  Award,
  ThumbsUp,
  PartyPopper,
  Star,
  ArrowRight,
} from "lucide-react";

const activities = [
  {
    name: "Rohan Mehta earned a 'Top Performer' badge",
    time: "2 hours ago",
    icon: Award,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    name: "Priya Das received 10 appreciation points",
    time: "3 hours ago",
    icon: ThumbsUp,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    name: "Arjun Singh joined the 'Innovation Hub' group",
    time: "1 day ago",
    icon: PartyPopper,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    name: "Sneha Roy was recognized for 'Team Support'",
    time: "1 day ago",
    icon: Star,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
];

const EmployeeActivities: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Award className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Activities
          </h2>
        </div>

        <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All <ArrowRight size={17} />
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex items-center gap-3 py-3">
              <div className={`rounded-lg p-2 ${activity.bg}`}>
                <Icon className={`h-5 w-5 ${activity.color}`} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800">
                  {activity.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmployeeActivities;
