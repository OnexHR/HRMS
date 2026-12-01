
import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  ChevronRight,
} from "lucide-react";

import GeneralSettings from "./GeneralSettings";
import OrganizationDetails from "./OrganizationDetails";
import SystemPreferences from "./SystemPreferences";
import SecuritySettings from "./SecuritySettings";
import NotificationSettings from "./NotificationSettings";
import Integrations from "./Integrations";
import AppearanceSettings from "./AppearanceSettings";
import DataManagement from "./DataManagement";
import SupportHelp from "./SupportHelp";

const tabs = [
  "General",
  "Organization",
  "Security",
  "Notifications",
  "Integrations",
  "Appearance",
];

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState("General");

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <SettingsIcon className="text-blue-600" size={27} />
            Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your organization and HRMS preferences.
          </p>
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          HR Admin
          <ChevronRight size={14} />
          <span className="font-semibold text-blue-600">
            Settings
          </span>
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "General" && (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <GeneralSettings />
          <OrganizationDetails />
          <SystemPreferences />
          <SecuritySettings />
          <NotificationSettings />
          <Integrations />
          <DataManagement />
          <SupportHelp />
        </div>
      )}

      {activeTab === "Organization" && (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <OrganizationDetails />
          <GeneralSettings />
        </div>
      )}

      {activeTab === "Security" && (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <SecuritySettings />
          <DataManagement />
        </div>
      )}

      {activeTab === "Notifications" && (
        <div className="max-w-3xl">
          <NotificationSettings />
        </div>
      )}

      {activeTab === "Integrations" && (
        <div className="max-w-4xl">
          <Integrations />
        </div>
      )}

      {activeTab === "Appearance" && (
        <div className="max-w-3xl">
          <AppearanceSettings />
        </div>
      )}
    </div>
  );
};

export default Settings;
