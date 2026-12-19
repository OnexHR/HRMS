import { Bell } from "lucide-react";
import type { AdminData } from "../systemAdminData";
import type { PageSlug } from "../types";
import { StatusBadge } from "../components/shared";
import { shortDate } from "../utils";

export default function GlobalNotificationsOverview({ data, onNavigate }: {
  data: AdminData; onNavigate: (page: PageSlug) => void;
}) {
  return (
    <article className="sa-panel sa-insight-card">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-amber"><Bell size={17} /></span>
        <div><h2>Global Notifications</h2><p>Latest notification activity</p></div>
        <button type="button" className="sa-text-button sa-insight-view-all" onClick={() => onNavigate("global-notifications")}>View All →</button>
      </div>
      <div className="sa-insight-list">
        {data.notifications.map((item) => (
          <div className="sa-insight-list-row" key={item.id}>
            <div className="sa-insight-list-title"><strong>{item.title}</strong><StatusBadge status={item.status} /></div>
            <div className="sa-insight-list-meta"><span>{item.channel} · {item.audience}</span><time dateTime={item.createdAt}>{shortDate(item.createdAt)}</time></div>
          </div>
        ))}
      </div>
    </article>
  );
}
