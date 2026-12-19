import { ShieldCheck } from "lucide-react";
import type { AdminData } from "../systemAdminData";

export default function PlatformHealth({ data }: { data: AdminData }) {
  const items = [
    {
      label: "Maintenance mode",
      value: data.settings.maintenanceMode ? "Enabled" : "Disabled",
      detail: data.settings.maintenanceMode ? "Platform maintenance is active" : "Normal platform mode",
      tone: data.settings.maintenanceMode ? "amber" : "green",
    },
    {
      label: "Self-registration",
      value: data.settings.allowSelfRegistration ? "Open" : "Paused",
      detail: "Organization sign-up access",
      tone: data.settings.allowSelfRegistration ? "green" : "amber",
    },
    {
      label: "Email notifications",
      value: data.settings.emailNotifications ? "Enabled" : "Disabled",
      detail: "Platform email delivery setting",
      tone: data.settings.emailNotifications ? "green" : "amber",
    },
    { label: "Default plan", value: data.settings.defaultPlan, detail: "For new organization workspaces", tone: "orange" },
  ];
  return (
    <article className="sa-panel sa-insight-card sa-insight-wide">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-green"><ShieldCheck size={17} /></span>
        <div><h2>Platform Health</h2><p>Service monitoring</p></div>
      </div>
      <div className="sa-health-grid">
        {items.map((item) => (
          <div className="sa-health-item" key={item.label}>
            <span className={`sa-health-indicator sa-health-${item.tone}`} />
            <div><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div>
          </div>
        ))}
      </div>
    </article>
  );
}
