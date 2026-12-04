
import React from "react";
import {
  PlusCircle,
  Pencil,
  Send,
  Trash2,
  Clock,
  Users,
  Eye,
  MessageCircle,
} from "lucide-react";
import {
  reactionEmoji,
  useAnnouncementReactionStore,
} from "../../../lib/announcementReactions";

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
  {
    title: "Announcement scheduled",
    description: "Holiday Office Schedule",
    user: "Admin",
    time: "3 days ago",
    icon: Clock,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    title: "Audience updated",
    description: "Security Awareness Training",
    user: "HR Admin",
    time: "4 days ago",
    icon: Users,
    color: "text-cyan-600",
    bg: "bg-cyan-50",
  },
  {
    title: "Views milestone reached",
    description: "Welcome to TechNova!",
    user: "Admin",
    time: "5 days ago",
    icon: Eye,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const AnnouncementRecentActivity: React.FC = () => {
  const { activities: reactionEvents } = useAnnouncementReactionStore();
  const [now, setNow] = React.useState(0);

  React.useEffect(() => {
    const updateTime = () => setNow(Date.now());
    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const reactionActivities = reactionEvents
    .slice()
    .sort((first, second) => second.createdAt - first.createdAt)
    .map((event) => {
      const elapsedMinutes = Math.max(
        0,
        Math.floor((now - event.createdAt) / 60_000),
      );
      const time =
        elapsedMinutes < 1
          ? "Just now"
          : elapsedMinutes < 60
            ? `${elapsedMinutes} min ago`
            : elapsedMinutes < 1_440
              ? `${Math.floor(elapsedMinutes / 60)} hours ago`
              : `${Math.floor(elapsedMinutes / 1_440)} days ago`;

      return {
        id: event.id,
        title: "Employee reacted to an announcement",
        description: `${event.employeeName} reacted ${reactionEmoji(event.type)} to "${event.announcementTitle}"`,
        user: event.employeeName,
        time,
        icon: MessageCircle,
        color: "text-blue-600",
        bg: "bg-blue-50",
      };
    });
  const visibleActivities = [...reactionActivities, ...activities];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Clock className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Recent Activity
        </h2>
      </div>

      <div
        role="region"
        aria-label="Recent announcement activity"
        tabIndex={0}
        className="announcement-list-scroll h-[324px] space-y-3"
      >
        {visibleActivities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div
              key={index}
              className="flex h-[72px] shrink-0 items-center gap-3 overflow-hidden"
            >
              <div className={`rounded-lg p-2 ${activity.bg}`}>
                <Icon className={`h-5 w-5 ${activity.color}`} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {activity.title}
                </p>
                <p className="mt-0.5 truncate text-sm text-slate-600">
                  {activity.description}
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">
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
