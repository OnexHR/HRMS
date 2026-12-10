import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Plug,
  Mail,
  MessageSquare,
  CalendarDays,
  Cloud,
  CheckCircle2,
  Link2,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";

export type IntegrationItem = {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  connected: boolean;
};

type IntegrationsSettingsProps = {
  integrations?: IntegrationItem[];
  onToggle?: (name: string, connected: boolean) => void;
  onAdd?: (integration: Pick<IntegrationItem, "name" | "description">) => void;
};

const initialIntegrations: IntegrationItem[] = [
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

const IntegrationsSettings: React.FC<IntegrationsSettingsProps> = ({
  integrations: controlledIntegrations,
  onToggle,
  onAdd,
}) => {
  const [localIntegrations, setLocalIntegrations] = useState(initialIntegrations);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [formError, setFormError] = useState("");
  const integrations = controlledIntegrations ?? localIntegrations;

  const toggleIntegration = (name: string, connected: boolean) => {
    if (onToggle) {
      onToggle(name, connected);
      return;
    }

    setLocalIntegrations((current) =>
      current.map((item) =>
        item.name === name ? { ...item, connected: !connected } : item,
      ),
    );
  };

  const closeAddDialog = () => {
    setAddDialogOpen(false);
    setNewName("");
    setNewDescription("");
    setFormError("");
  };

  const handleAddIntegration = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newName.trim();
    const description = newDescription.trim();

    if (!name || !description) {
      setFormError("Enter an integration name and description.");
      return;
    }

    if (
      integrations.some(
        (integration) => integration.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setFormError("An integration with this name already exists.");
      return;
    }

    if (onAdd) {
      onAdd({ name, description });
    } else {
      setLocalIntegrations((current) => [
        ...current,
        {
          name,
          description,
          icon: Plug,
          color: "text-blue-600",
          bg: "bg-blue-50",
          connected: false,
        },
      ]);
    }
    closeAddDialog();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Plug className="h-7 w-7 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">Integrations</h2>
            <p className="text-xs text-slate-500">
              Connect your HRMS with external services.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAddDialogOpen(true)}
          className="employee-primary-action flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition"
        >
          <Plus size={16} />
          Add Integration
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {integrations.map((integration) => {
          const Icon = integration.icon;

          return (
            <div
              key={integration.name}
              className="rounded-xl border border-slate-300 p-4"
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
                onClick={() =>
                  toggleIntegration(integration.name, integration.connected)
                }
                className="employee-primary-action mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition"
              >
                <Link2 size={15} />
                {integration.connected ? "Disconnect" : "Connect"}
              </button>
            </div>
          );
        })}
      </div>

      {addDialogOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onClick={closeAddDialog}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-integration-title"
              className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                    <Plug size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Settings · Integrations
                    </p>
                    <h3
                      id="add-integration-title"
                      className="mt-1 text-lg font-extrabold tracking-tight text-white"
                    >
                      Add Integration
                    </h3>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      Add a service card to your integrations list.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={closeAddDialog}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X size={17} />
                </button>
              </header>

              <form
                className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-5"
                onSubmit={handleAddIntegration}
              >
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Integration name
                  </span>
                  <input
                    autoFocus
                    required
                    maxLength={50}
                    value={newName}
                    onChange={(event) => {
                      setNewName(event.target.value);
                      setFormError("");
                    }}
                    className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="e.g. Zoom"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Description
                  </span>
                  <input
                    required
                    maxLength={100}
                    value={newDescription}
                    onChange={(event) => setNewDescription(event.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="What does this service connect?"
                  />
                </label>

                {formError && (
                  <p className="text-sm text-red-600" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-3 border-t border-[#EAF0F8] pt-4">
                  <button
                    type="button"
                    onClick={closeAddDialog}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110"
                  >
                    Add Integration
                  </button>
                </div>
              </form>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default IntegrationsSettings;
