import { useState } from "react";
import { Building2 } from "lucide-react";
import { AdminSelect } from "../components/shared";
import type { AdminData } from "../systemAdminData";

export default function OrganizationsByIndustry({ data }: { data: AdminData }) {
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const organizations = data.organizations.map((organization) => ({
    id: organization.id,
    name: organization.name,
    industry: organization.industry,
  }));
  const knownOrganizations = new Set(organizations.map((organization) => organization.name.toLocaleLowerCase()));
  organizations.push(...data.requests
    .filter((request) => !knownOrganizations.has(request.organizationName.toLocaleLowerCase()))
    .map((request) => ({
      id: request.registrationId,
      name: request.organizationName,
      industry: request.industry,
    })));
  const industries = [...new Set(organizations.map((organization) => organization.industry))]
    .sort((left, right) => left.localeCompare(right));
  const filteredOrganizations = organizations.filter((organization) => !selectedIndustry || organization.industry === selectedIndustry);

  return (
    <article className="sa-panel sa-insight-card">
      <div className="sa-insight-heading sa-organization-type-heading">
        <span className="sa-insight-icon sa-insight-icon-orange"><Building2 size={17} /></span>
        <div><h2>Organizations by Industry</h2><p>Industry for each organization</p></div>
        <div className="sa-organization-type-filter">
          <AdminSelect
            ariaLabel="Filter organizations by industry"
            value={selectedIndustry}
            onChange={setSelectedIndustry}
            options={[
              { value: "", label: "All industries" },
              ...industries.map((industry) => ({ value: industry, label: industry })),
            ]}
          />
        </div>
      </div>
      <ul className="sa-industry-organization-list">
        {filteredOrganizations.map((organization) => (
          <li className="sa-industry-organization-row" key={organization.id}>
            <strong>{organization.name}</strong>
            <span>{organization.industry}</span>
          </li>
        ))}
        {!filteredOrganizations.length && <li className="sa-industry-organization-empty">No organizations found for this industry.</li>}
      </ul>
    </article>
  );
}
