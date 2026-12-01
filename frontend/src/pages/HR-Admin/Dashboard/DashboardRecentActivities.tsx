
import React from "react";
import {
  UserPlus,
  CalendarCheck,
  FileText,
  UserRoundCheck,
  Clock,
  Activity,
} from "lucide-react";

const activities = [
  {
    title: "New employee added",
    description: "Aditya Sharma joined the Engineering department",
    time: "10 minutes ago",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Leave request approved",
    description: "Sneha Roy's leave request was approved",
    time: "35 minutes ago",
    icon: CalendarCheck,
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Employee details updated",
    description: "Rohan Mehta's profile information was updated",
    time: "1 hour ago",
    icon: FileText,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Attendance marked",
    description: "Priya Das marked attendance for today",
    time: "2 hours ago",
    icon: UserRoundCheck,
    color: "bg-orange-100 text-orange-700",
  },
];

const DashboardRecentActivities: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Recent Activities</h2>
        </div>

        <button className="text-sm font-semibold text-blue-600">
          View All →
        </button>
      </div>

      <div className="space-y-5">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex gap-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${activity.color}`}>
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-800">
                  {activity.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {activity.description}
                </p>

                <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                  <Clock size={12} />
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

export default DashboardRecentActivities;
