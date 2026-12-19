import { useEffect, useMemo, useState } from "react";
import {
  Activity, Ban, BadgeCheck, Building2, CheckCircle2, Download, Eye, Pencil, Play, RotateCcw, Users, X,
  type LucideIcon,
} from "lucide-react";
import type { ActivityEntry, GlobalNotification, Organization, ReviewNote } from "../systemAdminData";
import {
  AdminSelect, MetricCard, PageHeading, SearchBox, StatusBadge,
} from "../components/shared";
import type { PageProps } from "../types";
import { idFor, organizationMonogram } from "../utils";
import OrganizationDetailsModal from "../components/OrganizationDetailsModal";
import { fetchRegistrationFile } from "../components/registrationDocuments";

type OrganizationActivityKind = "added" | "activated" | "suspended" | "updated" | "reactivated";
type OrganizationActivity = {
  id: string;
  organizationName: string;
  actor: string;
  createdAt: string;
  title: string;
  description: string;
  status: "Active" | "Suspended" | "Updated";
  icon: LucideIcon;
  kind: OrganizationActivityKind;
};

const ACTIVITY_PRESENTATION: Record<OrganizationActivityKind, Omit<OrganizationActivity, "id" | "organizationName" | "actor" | "createdAt" | "kind">> = {
  added: {
    title: "Organization Added",
    description: "A new organization workspace was added.",
    status: "Active",
    icon: Building2,
  },
  activated: {
    title: "Organization Activated",
    description: "Workspace access was enabled.",
    status: "Active",
    icon: CheckCircle2,
  },
  suspended: {
    title: "Organization Suspended",
    description: "Workspace access was disabled.",
    status: "Suspended",
    icon: Ban,
  },
  updated: {
    title: "Organization Details Updated",
    description: "Organization profile details were updated.",
    status: "Updated",
    icon: Pencil,
  },
  reactivated: {
    title: "Organization Reactivated",
    description: "Workspace access was restored.",
    status: "Active",
    icon: Play,
  },
};

function activityKind(entry: ActivityEntry): OrganizationActivityKind | null {
  const action = entry.action.toLowerCase();
  if (action.includes("reactiv")) return "reactivated";
  if (action.includes("suspend")) return "suspended";
  if (action.includes("activat")) return "activated";
  if (action.includes("detail") && (action.includes("updat") || action.includes("edit"))) return "updated";
  if ((action.includes("add") || action.includes("creat")) && action.includes("organization")) return "added";
  return null;
}

function presentActivity(entry: ActivityEntry): OrganizationActivity | null {
  const kind = activityKind(entry);
  return kind ? {
    id: entry.id,
    organizationName: entry.target,
    actor: entry.actor,
    createdAt: entry.createdAt,
    kind,
    ...ACTIVITY_PRESENTATION[kind],
  } : null;
}

const dateTimeLabel = (value: string) => new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
}).format(new Date(value));

function registrationForOrganization(data: PageProps["data"], organization: Organization) {
  const normalizeName = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const normalizedName = normalizeName(organization.name);
  const byName = data.requests.find((item) => normalizeName(item.organizationName) === normalizedName);
  if (byName) return byName;

  const organizationEmail = organization.email.trim().toLocaleLowerCase();
  return data.requests.find((item) => (
    item.officialEmail.trim().toLocaleLowerCase() === organizationEmail
    || item.authorizedRepresentative.officialEmail.trim().toLocaleLowerCase() === organizationEmail
  ));
}

export default function OrganizationManagement({ data, setData }: PageProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [viewingOrganization, setViewingOrganization] = useState<Organization | null>(null);
  const [pendingLifecycleOrganization, setPendingLifecycleOrganization] = useState<Organization | null>(null);
  const filtered = data.organizations.filter((item) => `${item.name} ${item.id} ${item.owner}`.toLowerCase().includes(search.toLowerCase()) && (!status || item.status === status));

  function resetFilters() {
    setSearch("");
    setStatus("");
  }

  const organizationActivities = useMemo(() => {
    const recordedActivities = data.activities
      .filter((entry) => entry.category === "Organization")
      .map(presentActivity)
      .filter((entry): entry is OrganizationActivity => entry !== null);
    const recordedAdds = new Set(recordedActivities
      .filter((entry) => entry.kind === "added")
      .map((entry) => entry.organizationName.toLowerCase()));
    const seededAdds = data.organizations
      .filter((organization) => !recordedAdds.has(organization.name.toLowerCase()))
      .map((organization) => presentActivity({
        id: `seed-added-${organization.id}`,
        actor: "Platform Admin",
        action: "Organization Added",
        target: organization.name,
        category: "Organization",
        createdAt: organization.createdAt,
      }))
      .filter((entry): entry is OrganizationActivity => entry !== null);
    return [...recordedActivities, ...seededAdds]
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  }, [data.activities, data.organizations]);

  const recentlyAdded = useMemo(() => [...data.organizations]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)), [data.organizations]);

  function exportCsv() {
    const rows = [
      ["Organization ID", "Organization", "Industry", "Plan", "Owner", "Email", "Users", "Region", "Status", "Registered"],
      ...filtered.map((item) => [
        item.id,
        item.name,
        item.industry,
        item.plan,
        item.owner,
        item.email,
        item.users,
        item.region,
        item.status,
        dateTimeLabel(item.createdAt),
      ]),
    ];
    const csv = rows.map((row) => row.map((field) => {
      const value = String(field);
      const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safeValue.replaceAll('"', '""')}"`;
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `organizations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function sendOrganizationNotification(
    notification: Omit<GlobalNotification, "id" | "status" | "createdAt">,
    action: string,
  ) {
    if (!viewingOrganization) return;
    const timestamp = new Date().toISOString();
    const sentNotification: GlobalNotification = {
      ...notification,
      id: idFor("NTF"),
      status: "Sent",
      createdAt: timestamp,
    };
    const activity: ActivityEntry = {
      id: idFor("ACT"),
      actor: "Platform Admin",
      action,
      target: viewingOrganization.name,
      category: "Organization",
      createdAt: timestamp,
    };
    setData((current) => ({
      ...current,
      notifications: [sentNotification, ...current.notifications],
      activities: [activity, ...current.activities],
    }));
  }

  function addOrganizationInternalNote(text: string) {
    if (!viewingOrganization) return;
    const timestamp = new Date().toISOString();
    const note: ReviewNote = {
      id: idFor("NOTE"),
      adminName: "Platform Admin",
      text,
      createdAt: timestamp,
    };
    const activity: ActivityEntry = {
      id: idFor("ACT"),
      actor: "Platform Admin",
      action: "Organization Internal Note Added",
      target: viewingOrganization.name,
      category: "Organization",
      createdAt: timestamp,
    };
    setData((current) => ({
      ...current,
      organizations: current.organizations.map((item) => item.id === viewingOrganization.id
        ? { ...item, internalNotes: [...(item.internalNotes ?? []), note] }
        : item),
      activities: [activity, ...current.activities],
    }));
    setViewingOrganization((current) => current?.id === viewingOrganization.id
      ? { ...current, internalNotes: [...(current.internalNotes ?? []), note] }
      : current);
  }

  function toggleStatus(organization: Organization) {
    const nextStatus = organization.status === "Suspended" ? "Active" : "Suspended";
    const activity: ActivityEntry = {
      id: idFor("ACT"),
      actor: "Platform Admin",
      action: nextStatus === "Suspended" ? "Organization Suspended" : "Organization Reactivated",
      target: organization.name,
      category: "Organization",
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({
      ...current,
      organizations: current.organizations.map((item) => item.id === organization.id
        ? { ...item, status: nextStatus }
        : item),
      activities: [activity, ...current.activities],
    }));
    setViewingOrganization((current) => current?.id === organization.id
      ? { ...current, status: nextStatus }
      : current);
  }

  return (
    <>
      <PageHeading className="sa-org-management-page-heading" eyebrow="WORKSPACE DIRECTORY" title="Organization Management" description="Manage organization workspaces, plans, usage, and lifecycle status." icon={Building2} iconTone="green">
        <button className="sa-request-export-button" onClick={exportCsv} type="button"><Download size={15} />Export CSV</button>
      </PageHeading>
      <section className="sa-metric-grid sa-mini-metrics">
        <MetricCard label="Total organizations" value={data.organizations.length} helper="Across the platform" icon={Building2} tone="orange" />
        <MetricCard label="Active" value={data.organizations.filter((item) => item.status === "Active").length} helper="Currently enabled" icon={BadgeCheck} tone="green" />
        <MetricCard label="Suspended" value={data.organizations.filter((item) => item.status === "Suspended").length} helper="Access disabled" icon={X} tone="red" />
        <MetricCard label="Total users" value={data.organizations.reduce((sum, item) => sum + item.users, 0)} helper="Across all organizations" icon={Users} tone="amber" />
      </section>
      <section className="sa-panel sa-table-panel">
        <div className="sa-table-toolbar">
          <SearchBox value={search} onChange={setSearch} placeholder="Search organizations or owners" />
          <AdminSelect ariaLabel="Filter organizations by status" value={status} onChange={setStatus} options={[{ value: "", label: "All statuses" }, ...["Active", "Suspended"].map((item) => ({ value: item, label: item }))]} />
          <button type="button" className="sa-request-reset sa-org-management-reset" aria-label="Reset filters" onClick={resetFilters} disabled={!search && !status}><RotateCcw size={14} />Reset Filter</button>
          <span className="sa-org-feed-count">{filtered.length} organizations</span>
        </div>
        <div className="sa-table-wrap">
          <table className="sa-table sa-org-management-table">
            <thead><tr><th>ORGANIZATION</th><th>PLAN</th><th>OWNER</th><th>USERS</th><th>REGION</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="sa-organization-cell">
                      <OrganizationLogo
                        organizationName={item.name}
                        registration={registrationForOrganization(data, item)}
                      />
                      <div><div className="sa-table-primary">{item.name}</div><div className="sa-table-secondary">{item.id} · {item.industry}</div></div>
                    </div>
                  </td>
                  <td>{item.plan}</td>
                  <td><div className="sa-table-primary">{item.owner}</div><div className="sa-table-secondary">{item.email}</div></td>
                  <td>{item.users}</td><td>{item.region}</td><td><StatusBadge status={item.status} /></td>
                  <td>
                    <div className="sa-org-management-actions">
                      <button className="sa-icon-button sa-org-view-action" aria-label={`View ${item.name}`} onClick={() => setViewingOrganization(item)} title={`View ${item.name}`} type="button"><Eye size={16} /></button>
                      <button
                        className={`sa-icon-button ${item.status === "Suspended" ? "sa-org-activate-action" : "sa-org-suspend-action"}`}
                        aria-label={`${item.status === "Suspended" ? "Activate" : "Suspend"} ${item.name}`}
                        onClick={() => setPendingLifecycleOrganization(item)}
                        title={`${item.status === "Suspended" ? "Activate" : "Suspend"} ${item.name}`}
                        type="button"
                      >
                        {item.status === "Suspended" ? <Play size={16} /> : <Ban size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td className="sa-table-empty" colSpan={7}>No organizations match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sa-org-management-feed-grid" aria-label="Organization activity and recently added organizations">
        <article className="sa-panel sa-org-management-feed-panel">
          <header className="sa-panel-heading">
            <div className="sa-heading-title">
              <Activity className="sa-panel-heading-icon sa-insight-icon-orange" size={20} />
              <div><h2>Organization Activity Overview</h2><p>Recent organization lifecycle activity.</p></div>
            </div>
            <span className="sa-org-feed-count">{organizationActivities.length} activities</span>
          </header>
          <ol className="sa-org-management-feed-list" aria-label="Organization activity" tabIndex={0}>
            {organizationActivities.map((activity) => {
              const Icon = activity.icon;
              return (
                <li className={`sa-org-activity-item sa-org-activity-${activity.kind}`} key={activity.id}>
                  <span className="sa-org-activity-icon"><Icon size={16} aria-hidden="true" /></span>
                  <div className="sa-org-activity-copy">
                    <div className="sa-org-activity-heading">
                      <strong>{activity.organizationName}</strong>
                      <StatusBadge status={activity.status} />
                    </div>
                    <p><b>{activity.title}</b><span>{activity.description}</span></p>
                    <div className="sa-org-activity-meta">
                      <span>By <strong>{activity.actor}</strong></span>
                      <time dateTime={activity.createdAt}>{dateTimeLabel(activity.createdAt)}</time>
                    </div>
                  </div>
                </li>
              );
            })}
            {!organizationActivities.length && <li className="sa-table-empty">No organization activity yet.</li>}
          </ol>
        </article>

        <article className="sa-panel sa-org-management-feed-panel">
          <header className="sa-panel-heading">
            <div className="sa-heading-title">
              <Building2 className="sa-panel-heading-icon sa-insight-icon-amber" size={20} />
              <div><h2>Recently Added Organizations</h2><p>Newest registered workspaces first.</p></div>
            </div>
            <span className="sa-org-feed-count">{recentlyAdded.length} organizations</span>
          </header>
          <ol className="sa-org-management-feed-list" aria-label="Recently added organizations" tabIndex={0}>
            {recentlyAdded.map((organization) => (
              <li className="sa-org-recent-item" key={organization.id}>
                <div className="sa-org-recent-heading">
                  <strong>{organization.name}</strong>
                  <StatusBadge status={organization.status} />
                </div>
                <div className="sa-org-recent-details"><span>{organization.id}</span><span>{organization.industry}</span></div>
                <div className="sa-org-recent-meta">
                  <span>Owner <strong>{organization.owner}</strong></span>
                  <time dateTime={organization.createdAt}>Registered {dateTimeLabel(organization.createdAt)}</time>
                </div>
              </li>
            ))}
            {!recentlyAdded.length && <li className="sa-table-empty">No organizations have been added yet.</li>}
          </ol>
        </article>
      </section>

      {viewingOrganization && (
        <OrganizationDetailsModal
          key={viewingOrganization.id}
          organization={viewingOrganization}
          registration={registrationForOrganization(data, viewingOrganization)}
          users={data.users}
          onClose={() => setViewingOrganization(null)}
          onSendNotification={sendOrganizationNotification}
          onToggleStatus={toggleStatus}
          onAddInternalNote={addOrganizationInternalNote}
        />
      )}
      {pendingLifecycleOrganization && (
        <div
          className="sa-action-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingLifecycleOrganization(null);
          }}
        >
          <section className="sa-action-dialog" role="alertdialog" aria-modal="true" aria-labelledby="sa-table-lifecycle-confirm-title">
            <header>
              <div>
                <span className="sa-eyebrow">ORGANIZATION LIFECYCLE</span>
                <h3 id="sa-table-lifecycle-confirm-title">
                  {pendingLifecycleOrganization.status === "Suspended" ? "Activate organization?" : "Suspend organization?"}
                </h3>
              </div>
              <button className="sa-icon-button" onClick={() => setPendingLifecycleOrganization(null)} aria-label="Close confirmation" type="button"><X size={16} /></button>
            </header>
            <div className="sa-action-confirm-content">
              <p>
                {pendingLifecycleOrganization.status === "Suspended"
                  ? <>Activate <strong>{pendingLifecycleOrganization.name}</strong>? Organization access will be enabled again.</>
                  : <>Suspend <strong>{pendingLifecycleOrganization.name}</strong>? Organization users may lose access to their workspace.</>}
              </p>
            </div>
            <footer>
              <button className="sa-secondary-button sa-lifecycle-confirm-button" onClick={() => setPendingLifecycleOrganization(null)} type="button">Cancel</button>
              <button
                className={`${pendingLifecycleOrganization.status === "Suspended" ? "sa-primary-button" : "sa-danger-button"} sa-lifecycle-confirm-button`}
                onClick={() => {
                  toggleStatus(pendingLifecycleOrganization);
                  setPendingLifecycleOrganization(null);
                }}
                type="button"
              >
                {pendingLifecycleOrganization.status === "Suspended" ? "Activate" : "Suspend"}
              </button>
            </footer>
          </section>
        </div>
      )}

    </>
  );
}

function OrganizationLogo({ organizationName, registration }: {
  organizationName: string;
  registration?: Registration;
}) {
  const [loadedLogo, setLoadedLogo] = useState<{ key: string; url: string } | null>(null);
  const logo = registration?.companyLogo;
  const registrationId = registration?.registrationId;
  const logoKey = logo && registrationId
    ? `${registrationId}:${logo.fieldName}:${logo.originalName}:${logo.uploadedAt ?? ""}`
    : "";
  const logoUrl = loadedLogo?.key === logoKey ? loadedLogo.url : null;

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    if (!registrationId || !logo || logo.placeholderOnly || !logo.mimeType?.startsWith("image/")) return;

    void fetchRegistrationFile(registrationId, logo)
      .then((file) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(file);
        setLoadedLogo({ key: logoKey, url: objectUrl });
      })
      .catch((cause: unknown) => {
        if (active) console.error(`Could not load the logo for ${organizationName}:`, cause);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [logo, logoKey, organizationName, registrationId]);

  return (
    <span
      className={`sa-organization-logo${logoUrl ? " has-image" : ""}`}
      role="img"
      aria-label={`${organizationName} logo`}
      title={`${organizationName} logo`}
    >
      {logoUrl ? <img src={logoUrl} alt="" /> : organizationMonogram(organizationName)}
    </span>
  );
}
