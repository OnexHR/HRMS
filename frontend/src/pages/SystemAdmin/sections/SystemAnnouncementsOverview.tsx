import { Megaphone } from "lucide-react";
import type { AdminData } from "../systemAdminData";
import type { PageSlug } from "../types";
import { StatusBadge } from "../components/shared";
import { shortDate } from "../utils";

export default function SystemAnnouncementsOverview({ data, onNavigate }: {
  data: AdminData; onNavigate: (page: PageSlug) => void;
}) {
  return (
    <article className="sa-panel sa-insight-card">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-orange"><Megaphone size={17} /></span>
        <div><h2>System Announcements</h2><p>Latest platform announcements</p></div>
        <button type="button" className="sa-text-button sa-insight-view-all" onClick={() => onNavigate("system-announcements")}>View All →</button>
      </div>
      <div className="sa-insight-list">
        {data.announcements.map((item) => (
          <div className="sa-insight-list-row" key={item.id}>
            <div className="sa-insight-list-title"><strong>{item.title}</strong><StatusBadge status={item.status} /></div>
            <div className="sa-insight-list-meta"><span>{item.audience}</span><time dateTime={item.createdAt}>{shortDate(item.createdAt)}</time></div>
          </div>
        ))}
      </div>
    </article>
  );
}
