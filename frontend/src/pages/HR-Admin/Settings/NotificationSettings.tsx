
import React, { useState } from "react";
import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  CalendarDays,
} from "lucide-react";

const initialNotifications = [
  { label: "Email Notifications", description: "Receive updates through email", enabled: true, icon: Mail },
  { label: "Push Notifications", description: "Receive browser notifications", enabled: true, icon: Bell },
  { label: "SMS Notifications", description: "Receive updates through SMS", enabled: false, icon: Smartphone },
  { label: "Leave Request Updates", description: "Get notified about leave requests", enabled: true, icon: CalendarDays },
  { label: "Announcements", description: "Receive company announcement alerts", enabled: true, icon: MessageSquare },
];

const NotificationSettings: React.FC = () => {
  const [notifications, setNotifications] = useState(initialNotifications);

  const toggleNotification = (label: string) => {
    setNotifications((current) =>
      current.map((item) =>
        item.label === label ? { ...item, enabled: !item.enabled } : item
      )
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Bell className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Notification Settings
          </h2>
          <p className="text-xs text-slate-500">
            Manage how you receive notifications.
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {notifications.map((notification) => {
          const Icon = notification.icon;

          return (
            <div
              key={notification.label}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2">
                  <Icon className="h-5 w-5 text-blue-600" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {notification.label}
                  </p>
                  <p className="text-xs text-slate-500">
                    {notification.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={notification.enabled}
                aria-label={notification.label}
                onClick={() => toggleNotification(notification.label)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  notification.enabled ? "bg-blue-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    notification.enabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NotificationSettings;
