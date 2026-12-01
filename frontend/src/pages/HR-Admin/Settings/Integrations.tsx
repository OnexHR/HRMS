
import React, { useState } from "react";
import {
  Plug,
  Mail,
  MessageSquare,
  CalendarDays,
  Cloud,
  CheckCircle2,
  Link2,
} from "lucide-react";

const initialIntegrations = [
  {
    name: "Google Workspace",
    description: "Connect Gmail and Google Calendar",
    icon: CalendarDays,
    color: "text-blue-600",
    bg: "bg-blue-50",
    connected: true,
  },
  {
    name: "Microsoft 365",
    description: "Connect Outlook and Microsoft services",
    icon: Mail,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    connected: false,
  },
  {
    name: "Slack",
    description: "Team communication and notifications",
    icon: MessageSquare,
    color: "text-purple-600",
    bg: "bg-purple-50",
    connected: true,
  },
  {
    name: "Cloud Storage",
    description: "Connect external storage services",
    icon: Cloud,
    color: "text-green-600",
    bg: "bg-green-50",
    connected: false,
  },
];

const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState(initialIntegrations);

  const toggleIntegration = (name: string) => {
    setIntegrations((current) =>
      current.map((item) =>
        item.name === name
          ? { ...item, connected: !item.connected }
          : item
      )
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Plug className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Integrations
          </h2>
          <p className="text-xs text-slate-500">
            Connect your HRMS with external services.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {integrations.map((integration) => {
          const Icon = integration.icon;

          return (
            <div
              key={integration.name}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`rounded-lg p-3 ${integration.bg}`}>
                  <Icon className={`h-6 w-6 ${integration.color}`} />
                </div>

                {integration.connected && (
                  <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                    <CheckCircle2 size={13} />
                    Connected
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                {integration.name}
              </h3>

              <p className="mt-1 min-h-10 text-xs text-slate-500">
                {integration.description}
              </p>

              <button
                type="button"
                onClick={() => toggleIntegration(integration.name)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  integration.connected
                    ? "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                <Link2 size={15} />
                {integration.connected ? "Disconnect" : "Connect"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Integrations;
