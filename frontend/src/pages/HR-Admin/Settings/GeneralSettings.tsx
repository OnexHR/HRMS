
import React, { useState } from "react";
import { Settings, Clock, Globe, CalendarDays } from "lucide-react";

const GeneralSettings: React.FC = () => {
  const [organizationName, setOrganizationName] = useState("TechNova Pvt. Ltd.");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [language, setLanguage] = useState("English");
  const [dateFormat, setDateFormat] = useState("DD-MM-YYYY");
  const [timeFormat, setTimeFormat] = useState("12 Hours (AM/PM)");

  const handleSave = () => {
    alert("Settings saved locally. Backend integration is pending.");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Settings className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            General Settings
          </h2>
          <p className="text-xs text-slate-500">
            Basic organization settings.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Organization Name *
          </label>
          <input
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Timezone *
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">America/New_York</option>
            <option value="Europe/London">Europe/London</option>
          </select>
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Default Language *
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option>English</option>
            <option>Hindi</option>
          </select>
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Date Format
          </label>
          <select
            value={dateFormat}
            onChange={(e) => setDateFormat(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option>DD-MM-YYYY</option>
            <option>MM-DD-YYYY</option>
            <option>YYYY-MM-DD</option>
          </select>
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Time Format
          </label>
          <select
            value={timeFormat}
            onChange={(e) => setTimeFormat(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option>12 Hours (AM/PM)</option>
            <option>24 Hours</option>
          </select>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default GeneralSettings;
