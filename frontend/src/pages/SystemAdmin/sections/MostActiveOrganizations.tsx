import { Building2 } from "lucide-react";
import type { AdminData } from "../systemAdminData";
import { organizationMonogram } from "../utils";

export default function MostActiveOrganizations({ data }: { data: AdminData }) {
  const organizations = data.organizations
    .filter((item) => item.status === "Active")
    .sort((left, right) => right.users - left.users);
  const largest = Math.max(...organizations.map((item) => item.users), 1);
  return (
    <article className="sa-panel sa-insight-card">
      <div className="sa-insight-heading">
        <span className="sa-insight-icon sa-insight-icon-green"><Building2 size={17} /></span>
        <div><h2>Most Active Organizations</h2><p>Ranking by active workspace users</p></div>
      </div>
      <ol className="sa-organization-ranking">
        {organizations.map((organization, index) => (
          <li className="sa-organization-rank-row" key={organization.id}>
            <span className="sa-organization-rank">{String(index + 1).padStart(2, "0")}</span>
            <span className="sa-organization-rank-logo" aria-hidden="true">{organizationMonogram(organization.name)}</span>
            <div className="sa-organization-rank-details"><strong>{organization.name}</strong><span>{organization.plan} plan</span></div>
            <div className="sa-organization-user-count"><strong>{organization.users}</strong><span>users</span></div>
            <div className="sa-organization-rank-track"><span style={{ width: `${organization.users / largest * 100}%` }} /></div>
          </li>
        ))}
      </ol>
    </article>
  );
}
