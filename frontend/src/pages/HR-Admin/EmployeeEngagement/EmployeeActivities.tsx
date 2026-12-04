import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Bell,
  CheckCircle,
  Heart,
  MessageSquare,
  UserMinus,
  UserPlus,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  ENGAGEMENT_DATA_EVENT,
  readAppreciations,
  type AppreciationRecord,
} from "../../../lib/engagementStore";

type Activity = {
  id: string;
  name: string;
  time: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  timestamp?: number;
};

const staticActivities: Activity[] = [
  {
    id: "team-left",
    name: "Arjun Singh left the Product team",
    time: "12 minutes ago",
    icon: UserMinus,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    id: "team-joined",
    name: "Nikhil Joshi joined the Engineering team",
    time: "35 minutes ago",
    icon: UserPlus,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    id: "transfer-request",
    name: "Aisha Khan requested a team transfer",
    time: "1 hour ago",
    icon: ArrowLeftRight,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    id: "customer-success-assignment",
    name: "Kavya Pillai was assigned to Customer Success",
    time: "2 hours ago",
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    id: "profile-updated",
    name: "Pooja Menon updated her employee profile",
    time: "3 hours ago",
    icon: UserRound,
    color: "text-cyan-600",
    bg: "bg-cyan-50",
  },
  {
    id: "training-completed",
    name: "Farhan Ali completed compliance training",
    time: "Yesterday",
    icon: CheckCircle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
];

const formatRelativeTime = (value: string) => {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return value;

  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes} minute${elapsedMinutes === 1 ? "" : "s"} ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} hour${elapsedHours === 1 ? "" : "s"} ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays === 1) return "Yesterday";
  if (elapsedDays < 7) return `${elapsedDays} days ago`;
  return new Date(value).toLocaleDateString();
};

const appreciationActivities = (records: AppreciationRecord[]): Activity[] =>
  records
    .flatMap((record) => {
      const activities: Activity[] = [];
      if (record.likedAt) {
        activities.push({
          id: `${record.id}-love`,
          name: `${record.recipientName} loved an appreciation from ${record.senderName}`,
          time: formatRelativeTime(record.likedAt),
          icon: Heart,
          color: "text-rose-600",
          bg: "bg-rose-50",
          timestamp: new Date(record.likedAt).getTime(),
        });
      }
      if (record.replyText && record.repliedAt) {
        activities.push({
          id: `${record.id}-reply`,
          name: `${record.recipientName} replied to an appreciation from ${record.senderName}`,
          time: formatRelativeTime(record.repliedAt),
          icon: MessageSquare,
          color: "text-blue-600",
          bg: "bg-blue-50",
          timestamp: new Date(record.repliedAt).getTime(),
        });
      }
      return activities;
    })
    .sort((left, right) => (right.timestamp ?? 0) - (left.timestamp ?? 0));

const EmployeeActivities: React.FC = () => {
  const [engagementActivities, setEngagementActivities] = useState<Activity[]>([]);
  const [error, setError] = useState("");

  const refreshEngagementActivities = useCallback(() => {
    try {
      setEngagementActivities(appreciationActivities(readAppreciations()));
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load appreciation activity.",
      );
    }
  }, []);

  useEffect(() => {
    refreshEngagementActivities();
    window.addEventListener("storage", refreshEngagementActivities);
    window.addEventListener(ENGAGEMENT_DATA_EVENT, refreshEngagementActivities);
    return () => {
      window.removeEventListener("storage", refreshEngagementActivities);
      window.removeEventListener(ENGAGEMENT_DATA_EVENT, refreshEngagementActivities);
    };
  }, [refreshEngagementActivities]);

  const activities = [...engagementActivities, ...staticActivities];

  return (
    <div className="flex h-[460px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex shrink-0 items-center">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Employee Activities
          </h2>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="min-h-0 max-h-[385px] flex-1 divide-y divide-slate-100 overflow-y-auto">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div key={activity.id} className="flex h-[77px] shrink-0 items-center gap-3">
              <div className={`shrink-0 rounded-lg p-2 ${activity.bg}`}>
                <Icon className={`h-5 w-5 ${activity.color}`} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium leading-5 text-slate-800">
                  {activity.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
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
