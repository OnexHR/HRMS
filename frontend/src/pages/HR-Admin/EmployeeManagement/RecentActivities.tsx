
import React from "react";
import {
  Activity,
  UserPlus,
  CalendarCheck,
  FileText,
  UserRoundCheck,
  Clock,
} from "lucide-react";

const activities = [
  {
    title: "New Employee Added",
    description: "Aditya Sharma joined the Engineering department.",
    time: "10 minutes ago",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Leave Request Approved",
    description: "Sneha Roy's leave request was approved.",
    time: "35 minutes ago",
    icon: CalendarCheck,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Employee Details Updated",
    description: "Rohan Mehta's profile information was updated.",
    time: "1 hour ago",
    icon: FileText,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Attendance Marked",
    description: "Priya Das marked her attendance for today.",
    time: "2 hours ago",
    icon: UserRoundCheck,
    color: "bg-orange-100 text-orange-600",
  },
];

const RecentActivities: React.FC = () => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2">
            <Activity className="h-6 w-6 text-blue-600" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-blue-950">
              Recent Activities
            </h2>
            <p className="text-sm text-gray-500">
              Latest employee management updates
            </p>
          </div>
        </div>

        <button className="text-sm font-semibold text-blue-600 hover:text-blue-800">
          View All
        </button>
      </div>

      <div className="space-y-6">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex gap-4">
              <div className="relative">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${activity.color}`}
                >
                  <Icon size={20} />
                </div>

                {index !== activities.length - 1 && (
                  <div className="absolute left-1/2 top-12 h-7 w-px -translate-x-1/2 bg-gray-200" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-blue-950">
                  {activity.title}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {activity.description}
                </p>

                <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={13} />
                  {activity.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivities;
