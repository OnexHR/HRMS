import { Activity } from "lucide-react";
import type { AdminData } from "../systemAdminData";
import { shortDate } from "../utils";

export default function RecentPlatformActivities({ data }: { data: AdminData }) {
  return (
    <article className="sa-panel sa-insight-card sa-activity-fill-card">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-blue"><Activity size={17} /></span>
        <div><h2>Recent Platform Activities</h2><p>Activity timeline</p></div>
      </div>
      <ol className="sa-activity-timeline">
        {data.activities.map((item) => (
          <li className="sa-activity-row" key={item.id}>
            <span className={`sa-activity-marker sa-activity-${item.category.toLowerCase()}`} />
            <div className="sa-activity-copy"><strong>{item.action}</strong><span>{item.target} <i>·</i> {item.actor}</span></div>
            <time dateTime={item.createdAt}>{shortDate(item.createdAt)}</time>
          </li>
        ))}
      </ol>
    </article>
  );
}
