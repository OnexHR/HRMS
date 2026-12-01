
import React, { useState } from "react";
import {
  SlidersHorizontal,
  Moon,
  Mail,
  Database,
  Users,
} from "lucide-react";

const initialPreferences = [
  { label: "Enable Dark Mode", enabled: true, icon: Moon },
  { label: "Enable Email Notifications", enabled: true, icon: Mail },
  { label: "Auto Backup Data", enabled: true, icon: Database },
  { label: "Allow Employee Self-Update", enabled: false, icon: Users },
];

const SystemPreferences: React.FC = () => {
  const [preferences, setPreferences] = useState(initialPreferences);

  const togglePreference = (label: string) => {
    setPreferences((current) =>
      current.map((item) =>
        item.label === label
          ? { ...item, enabled: !item.enabled }
          : item
      )
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <SlidersHorizontal className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            System Preferences
          </h2>
          <p className="text-xs text-slate-500">
            Customize system behaviour.
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {preferences.map((preference) => {
          const Icon = preference.icon;

          return (
            <div
              key={preference.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-slate-700">
                  {preference.label}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preference.enabled}
                aria-label={preference.label}
                onClick={() => togglePreference(preference.label)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  preference.enabled ? "bg-blue-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    preference.enabled ? "left-6" : "left-1"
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

export default SystemPreferences;
