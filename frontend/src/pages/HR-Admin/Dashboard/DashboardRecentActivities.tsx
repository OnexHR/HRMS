
import React from "react";
import {
  UserPlus,
  CalendarCheck,
  FileText,
  UserRoundCheck,
  Clock,
  Activity,
  MessageCircle,
  Megaphone,
} from "lucide-react";
import {
  reactionEmoji,
  useAnnouncementReactionStore,
} from "../../../lib/announcementReactions";

const activityCreatedAt = Date.now();
const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;

const activities = [
  {
    title: "New employee added",
    description: "Aditya Sharma joined the Engineering department",
    createdAt: activityCreatedAt - 10 * 60 * 1000,
    icon: UserPlus,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Leave request approved",
    description: "Sneha Roy's leave request was approved",
    createdAt: activityCreatedAt - 35 * 60 * 1000,
    icon: CalendarCheck,
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Employee details updated",
    description: "Rohan Mehta's profile information was updated",
    createdAt: activityCreatedAt - 60 * 60 * 1000,
    icon: FileText,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Attendance marked",
    description: "Priya Das marked attendance for today",
    createdAt: activityCreatedAt - 2 * 60 * 60 * 1000,
    icon: UserRoundCheck,
    color: "bg-orange-100 text-orange-700",
  },
  {
    title: "Employee query resolved",
    description: "Nisha Verma's query was marked as resolved",
    createdAt: activityCreatedAt - 3 * 60 * 60 * 1000,
    icon: MessageCircle,
    color: "bg-teal-100 text-teal-700",
  },
  {
    title: "Announcement published",
    description: "A new policy update was shared with employees",
    createdAt: activityCreatedAt - 4 * 60 * 60 * 1000,
    icon: Megaphone,
    color: "bg-amber-100 text-amber-700",
  },
];

const DashboardRecentActivities: React.FC = () => {
  const [now, setNow] = React.useState(() => Date.now());
  const { activities: reactionEvents } = useAnnouncementReactionStore();
  const reactionActivities = reactionEvents.map((event) => ({
    title: "Announcement reaction",
    description: `${event.employeeName} reacted ${reactionEmoji(event.type)} to "${event.announcementTitle}"`,
    createdAt: event.createdAt,
    icon: MessageCircle,
    color: "bg-violet-100 text-violet-700",
  }));
  const recentActivities = [...reactionActivities, ...activities]
    .filter(
      (activity) =>
        now >= activity.createdAt &&
        now - activity.createdAt <= threeDaysInMs,
    )
    .sort((first, second) => second.createdAt - first.createdAt);

  React.useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const formatActivityTime = (createdAt: number) => {
    const elapsedMinutes = Math.floor((now - createdAt) / 60_000);
    if (elapsedMinutes < 1) return "Just now";
    if (elapsedMinutes < 60) {
      return `${elapsedMinutes} minute${elapsedMinutes === 1 ? "" : "s"} ago`;
    }

    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) {
      return `${elapsedHours} hour${elapsedHours === 1 ? "" : "s"} ago`;
    }

    const elapsedDays = Math.floor(elapsedHours / 24);
    return `${elapsedDays} day${elapsedDays === 1 ? "" : "s"} ago`;
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity size={23} className="text-blue-600" />
          <h2 className="font-bold text-blue-950">Recent Activities</h2>
        </div>
      </div>

      <div className="admin-activity-scrollbar max-h-[320px] space-y-5 overflow-y-auto pr-2">
        {recentActivities.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            No activities in the last 3 days.
          </p>
        ) : (
          recentActivities.map((activity) => {
            const Icon = activity.icon;

            return (
              <div
                key={`${activity.title}-${activity.createdAt}`}
                className="flex gap-3"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${activity.color}`}
                >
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
                    {formatActivityTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DashboardRecentActivities;
