
import React from "react";
import {
  PlusCircle,
  Pencil,
  Send,
  Trash2,
  Clock,
} from "lucide-react";

const activities = [
  {
    title: "New announcement created",
    description: "Welcome to TechNova!",
    user: "Admin",
    time: "2 hours ago",
    icon: PlusCircle,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Announcement updated",
    description: "New Attendance Policy",
    user: "HR Admin",
    time: "5 hours ago",
    icon: Pencil,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Announcement published",
    description: "Monthly Team Celebration",
    user: "Admin",
    time: "Yesterday",
    icon: Send,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "Announcement deleted",
    description: "Old Holiday Notice",
    user: "HR Admin",
    time: "2 days ago",
    icon: Trash2,
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

const AnnouncementRecentActivity: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Clock className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Recent Activity
        </h2>
      </div>

      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex items-start gap-3">
              <div className={`rounded-lg p-2 ${activity.bg}`}>
                <Icon className={`h-5 w-5 ${activity.color}`} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  {activity.title}
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {activity.description}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.user} · {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnnouncementRecentActivity;
