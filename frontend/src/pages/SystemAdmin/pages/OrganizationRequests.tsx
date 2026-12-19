import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {
  Building2, CheckCircle2, Clock3, Download, Eye, FileText, Send,
  RotateCcw, Search, XCircle,
} from "lucide-react";
import type {
  Registration, RequestStatus, ReviewNote, ReviewTimelineEvent, VerificationChecklist,
} from "../systemAdminData";
import RegistrationReviewModal from "../components/RegistrationReviewModal";
import { AdminSelect, MetricCard, PageHeading, StatusBadge } from "../components/shared";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import type { PageProps } from "../types";
import { dateLabel, organizationMonogram, updateRegistrationStatus } from "../utils";
import { showGlobalToast } from "../../../components/toastEvents";

type RequestTab = "All Requests" | Exclude<RequestStatus, "Draft">;
type RequestActivityIcon = typeof FileText | typeof Eye | typeof Send | typeof CheckCircle2 | typeof XCircle;
type RequestActivity = {
  id: string;
  organizationName: string;
  title: string;
  description: string;
  actor: string;
  createdAt: string;
  status: RequestStatus;
  badgeLabel: string;
  icon: RequestActivityIcon;
  tone: "amber" | "blue" | "orange" | "green" | "red";
  details?: string;
};

const TABS: RequestTab[] = [
  "All Requests", "Pending Verification", "Under Review", "Awaiting Applicant Response", "Approved", "Rejected",
];

function requestActivity(request: Registration, event: ReviewTimelineEvent): RequestActivity | null {
  const eventName = event.event.toLowerCase();
  const base = {
    id: `${request.registrationId}-${event.id}`,
    organizationName: request.organizationName,
    actor: event.actor,
    createdAt: event.createdAt,
  };

  if (eventName === "application submitted") {
    return {
      ...base,
      title: "New Application Submitted",
      description: "Organization registration submitted for review.",
      status: "Pending Verification",
      badgeLabel: "Pending",
      icon: FileText,
      tone: "amber",
    };
  }
  if (eventName === "review started") {
    return {
      ...base,
      title: "Application Moved to Under Review",
      description: "Application entered active review.",
      status: "Under Review",
      badgeLabel: "Under Review",
      icon: Eye,
      tone: "blue",
    };
  }
  if (eventName.startsWith("additional information requested")) {
    return {
      ...base,
      title: "Additional Information Requested",
      description: "Additional details or documents requested from the applicant.",
      details: event.event.includes(":") ? event.event.slice(event.event.indexOf(":") + 1).trim() : undefined,
      status: "Awaiting Applicant Response",
      badgeLabel: "Awaiting Response",
      icon: Send,
      tone: "orange",
    };
  }
  if (eventName === "applicant responded" || eventName === "applicant response received") {
    return {
      ...base,
      title: "Applicant Response Received",
      description: "The applicant responded to the information request.",
      status: "Under Review",
      badgeLabel: "Under Review",
      icon: CheckCircle2,
      tone: "blue",
    };
  }
  if (eventName === "application approved") {
    return {
      ...base,
      title: "Application Approved",
      description: "Organization registration approved.",
      status: "Approved",
      badgeLabel: "Approved",
      icon: CheckCircle2,
      tone: "green",
    };
  }
  if (eventName === "application rejected") {
    return {
      ...base,
      title: "Application Rejected",
      description: "Organization registration rejected.",
      status: "Rejected",
      badgeLabel: "Rejected",
      icon: XCircle,
      tone: "red",
    };
  }
  return null;
}
export default function OrganizationRequests({ data, setData }: PageProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<RequestTab>("All Requests");
  const [organizationType, setOrganizationType] = useState("");
  const [industry, setIndustry] = useState("");
  const [submittedDate, setSubmittedDate] = useState("");
  const [applicantName, setApplicantName] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 250);
    return () => window.clearTimeout(timer);
  }, []);

  const stats = useMemo(() => ({
    total: data.requests.length,
    pending: data.requests.filter((item) => item.registrationStatus === "Pending Verification").length,
    review: data.requests.filter((item) => item.registrationStatus === "Under Review").length,
    awaitingResponse: data.requests.filter((item) => item.registrationStatus === "Awaiting Applicant Response").length,
    approved: data.requests.filter((item) => item.registrationStatus === "Approved").length,
    rejected: data.requests.filter((item) => item.registrationStatus === "Rejected").length,
  }), [data.requests]);

  const tabCounts: Record<RequestTab, number> = {
    "All Requests": stats.total,
    "Pending Verification": stats.pending,
    "Under Review": stats.review,
    "Awaiting Applicant Response": stats.awaitingResponse,
    Approved: stats.approved,
    Rejected: stats.rejected,
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const applicantQuery = applicantName.trim().toLowerCase();
    return data.requests.filter((item) => {
      const applicant = item.authorizedRepresentative.fullName.toLowerCase();
      const searchableText = [
        item.organizationName,
        item.registrationId,
        item.organizationType,
        item.industry,
        item.registrationStatus,
        item.officialEmail,
        applicant,
        item.authorizedRepresentative.officialEmail,
      ].join(" ").toLowerCase();
      const submittedAt = new Date(item.createdAt).toISOString().slice(0, 10);
      const checks = Object.values(item.verificationChecklist ?? {}).filter(Boolean).length;
      const allVerified = checks === 4;

      return (!query || searchableText.includes(query))
        && (!applicantQuery || applicant.includes(applicantQuery))
        && (activeTab === "All Requests" || item.registrationStatus === activeTab)
        && (!organizationType || item.organizationType === organizationType)
        && (!industry || item.industry === industry)
        && (!submittedDate || submittedAt === submittedDate)
        && (!verificationStatus
          || (verificationStatus === "Verified" ? allVerified : !allVerified));
    }).sort((a, b) => {
      const difference = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? -difference : difference;
    });
  }, [
    activeTab, applicantName, data.requests, industry, organizationType, search,
    sortOrder, submittedDate, verificationStatus,
  ]);

  const activities = useMemo(() => data.requests
    .flatMap((request) => (request.timeline ?? []).map((event) => requestActivity(request, event)))
    .filter((activity): activity is RequestActivity => activity !== null)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)), [data.requests]);

  const selectedRequest = data.requests.find((item) => item.registrationId === selectedId) ?? null;

  function showToast(message: string, tone: "success" | "error" = "success") {
    showGlobalToast(message, tone);
  }

  function exportCsv() {
    const rows = [
      ["Registration ID", "Organization", "Type", "Industry", "Applicant", "Applicant Email", "Submitted", "Last Updated", "Status"],
      ...filtered.map((item) => [
        item.registrationId,
        item.organizationName,
        item.organizationType,
        item.industry,
        item.authorizedRepresentative.fullName,
        item.officialEmail,
        dateLabel(item.createdAt),
        dateLabel(item.lastUpdatedAt ?? item.createdAt),
        item.registrationStatus,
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
    link.download = `organization-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} organization request${filtered.length === 1 ? "" : "s"}.`);
  }

  function updateFilter<T>(setter: Dispatch<SetStateAction<T>>, value: T) {
    setter(value);
  }

  function updateRequest(
    registrationId: string,
    updater: (request: Registration) => Registration,
  ) {
    setData((current) => ({
      ...current,
      requests: current.requests.map((request) => request.registrationId === registrationId
        ? updater(request)
        : request),
    }));
  }

  function appendTimeline(request: Registration, event: string): ReviewTimelineEvent[] {
    const createdAt = new Date().toISOString();
    return [
      ...(request.timeline ?? []),
      { id: `${request.registrationId}-${Date.now()}`, event, actor: "Platform Admin", createdAt },
    ];
  }

  function setRequestStatus(request: Registration, next: RequestStatus, reason?: string) {
    const eventLabel: Partial<Record<RequestStatus, string>> = {
      "Under Review": "Review Started",
      Approved: "Application Approved",
      Rejected: "Application Rejected",
      "Pending Verification": "Returned to Pending Verification",
    };
    const event = next === "Under Review" && request.registrationStatus === "Awaiting Applicant Response"
      ? "Applicant Response Received"
      : eventLabel[next];
    updateRequest(request.registrationId, (current) => {
      const updatedAt = new Date().toISOString();
      return {
        ...updateRegistrationStatus(current, next),
        lastUpdatedAt: updatedAt,
        timeline: event
          ? [
            ...appendTimeline(current, event),
            ...(next === "Rejected" && reason ? [{
              id: `${request.registrationId}-${Date.now()}-reason`,
              event: `Rejection reason: ${reason}`,
              actor: "Platform Admin",
              createdAt: updatedAt,
            }] : []),
          ]
          : current.timeline,
      };
    });
    showToast(event === "Applicant Response Received"
      ? `${request.organizationName}: applicant response recorded.`
      : `${request.organizationName} marked ${next.toLowerCase()}.`);
  }

  function updateChecklist(request: Registration, checklist: VerificationChecklist) {
    updateRequest(request.registrationId, (current) => {
      const updatedAt = new Date().toISOString();
      const documentReviewed = checklist.documents && !current.verificationChecklist?.documents;
      return {
        ...current,
        verificationChecklist: checklist,
        lastUpdatedAt: updatedAt,
        timeline: documentReviewed
          ? [...(current.timeline ?? []), {
            id: `${request.registrationId}-${Date.now()}`,
            event: "Documents Verified",
            actor: "Platform Admin",
            createdAt: updatedAt,
          }]
          : current.timeline,
      };
    });
  }

  function addNote(request: Registration, note: ReviewNote) {
    updateRequest(request.registrationId, (current) => ({
      ...current,
      internalNotes: [note, ...(current.internalNotes ?? [])],
      lastUpdatedAt: note.createdAt,
    }));
    showToast("Internal note added.");
  }

  function requestInformation(request: Registration, message: string, missingItems: string[]) {
    updateRequest(request.registrationId, (current) => {
      const updatedAt = new Date().toISOString();
      return {
        ...current,
        registrationStatus: "Awaiting Applicant Response",
        lastUpdatedAt: updatedAt,
        timeline: [
          ...(current.timeline ?? []),
          {
            id: `${current.registrationId}-${Date.now()}`,
            event: `Additional information requested: ${missingItems.join(", ")}. ${message}`,
            actor: "Platform Admin",
            createdAt: updatedAt,
          },
        ],
      };
    });
    showToast("Additional information requested; awaiting applicant response.");
  }

  function resetFilters() {
    setSearch("");
    setActiveTab("All Requests");
    setOrganizationType("");
    setIndustry("");
    setSubmittedDate("");
    setApplicantName("");
    setVerificationStatus("");
    setSortOrder("newest");
  }

  const organizationTypes = [...new Set(data.requests.map((item) => item.organizationType))].sort();
  const industries = [...new Set(data.requests.map((item) => item.industry))].sort();
  const statCards = [
    { label: "Total Requests", count: stats.total, description: "Applications", icon: Building2, tone: "orange" },
    { label: "Pending", count: stats.pending, description: "Awaiting review", icon: Clock3, tone: "amber" },
    { label: "Under Review", count: stats.review, description: "Being reviewed", icon: Eye, tone: "blue" },
    { label: "Awaiting Response", count: stats.awaitingResponse, description: "Awaiting reply", icon: Clock3, tone: "amber" },
    { label: "Approved", count: stats.approved, description: "Approvals", icon: CheckCircle2, tone: "green" },
    { label: "Rejected", count: stats.rejected, description: "Rejections", icon: XCircle, tone: "red" },
  ];

  return (
    <>
      <PageHeading className="sa-request-page-heading" eyebrow="ORGANIZATION ONBOARDING" title="Organization Requests" description="Review and update organization registration submissions." icon={FileText} iconTone="amber">
        <button
          className="sa-request-export-button"
          disabled={loading || filtered.length === 0}
          onClick={exportCsv}
          type="button"
        >
          <Download size={15} aria-hidden="true" />Export CSV
        </button>
      </PageHeading>
      <div className="sa-request-data-banner" role="note">
        <strong>SAMPLE DATA</strong>
        <span>Sample records and review actions are simulated here only. No live applications or organization accounts are affected.</span>
      </div>

      <section className="sa-request-stat-grid" aria-label="Request statistics">
        {statCards.map(({ label, count, description, icon: Icon, tone }) => (
          <MetricCard key={label} label={label} value={count} helper={description} icon={Icon} tone={tone} />
        ))}
      </section>

      <section className="sa-panel sa-table-panel sa-requests-panel">
        <div className="sa-request-toolbar">
          <nav className="sa-request-tabs" aria-label="Filter requests by status">
            {TABS.map((tab) => (
              <button
                aria-current={activeTab === tab ? "page" : undefined}
                className={`sa-request-tab${activeTab === tab ? " active" : ""}`}
                key={tab}
                onClick={() => updateFilter(setActiveTab, tab)}
                type="button"
              >
                <span>{tab === "Pending Verification" ? "Pending" : tab}</span><b>{tabCounts[tab]}</b>
              </button>
            ))}
          </nav>
        </div>

        <div className="sa-request-filter-panel">
          <div className="sa-request-filter"><span>Search requests</span><label className="sa-request-search"><Search size={16} aria-hidden="true" /><input value={search} onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Search organization, ID, email" aria-label="Search requests" /></label></div>
          <div className="sa-request-filter"><span>Organization type</span><AdminSelect ariaLabel="Filter by organization type" value={organizationType} onChange={(value) => updateFilter(setOrganizationType, value)} options={[{ value: "", label: "All types" }, ...organizationTypes.map((value) => ({ value, label: value }))]} /></div>
          <div className="sa-request-filter"><span>Industry</span><AdminSelect ariaLabel="Filter by industry" value={industry} onChange={(value) => updateFilter(setIndustry, value)} options={[{ value: "", label: "All industries" }, ...industries.map((value) => ({ value, label: value }))]} /></div>
          <label className="sa-request-filter"><span>Applicant name</span><input value={applicantName} onChange={(event) => updateFilter(setApplicantName, event.target.value)} placeholder="Filter by applicant" /></label>
          <div className="sa-request-filter"><span>Verification status</span><AdminSelect ariaLabel="Filter by verification status" value={verificationStatus} onChange={(value) => updateFilter(setVerificationStatus, value)} options={[{ value: "", label: "All checklist states" }, { value: "Verified", label: "All verified" }, { value: "Incomplete", label: "Needs review" }]} /></div>
          <div className="sa-request-filter"><span>Submitted date</span><LeaveDatePicker label="Submitted date" value={submittedDate} onChange={(value) => updateFilter(setSubmittedDate, value)} placeholder="Select submitted date" theme="system-admin" /></div>
          <div className="sa-request-filter"><span>Sort by</span><AdminSelect ariaLabel="Sort requests" value={sortOrder} onChange={(value) => updateFilter(setSortOrder, value as "newest" | "oldest")} options={[{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }]} /></div>
          <div className="sa-request-filter"><span>Actions</span><button className="sa-request-reset" aria-label="Reset filters" onClick={resetFilters} type="button"><RotateCcw size={14} />Reset Filter</button></div>
        </div>

        <div className="sa-table-wrap sa-requests-table-wrap">
          <table className="sa-table sa-requests-table">
            <thead>
              <tr><th>ORGANIZATION</th><th>TYPE</th><th>INDUSTRY</th><th>APPLICANT</th><th>SUBMITTED</th><th>LAST UPDATED</th><th>STATUS</th><th>REVIEW</th></tr>
            </thead>
            <tbody>
              {loading ? <tr><td className="sa-table-empty" colSpan={8}>Loading requests…</td></tr> : filtered.map((item) => (
                <tr key={item.registrationId}>
                  <td data-label="Organization"><div className="sa-request-org-cell"><span className="sa-request-org-logo">{organizationMonogram(item.organizationName)}</span><span><strong className="sa-table-primary">{item.organizationName}</strong><small className="sa-table-secondary">{item.registrationId}</small></span></div></td>
                  <td data-label="Type">{item.organizationType}</td>
                  <td data-label="Industry">{item.industry}</td>
                  <td data-label="Applicant"><strong className="sa-table-primary">{item.authorizedRepresentative.fullName}</strong><small className="sa-table-secondary">{item.authorizedRepresentative.officialEmail}</small></td>
                  <td data-label="Submitted">{dateLabel(item.createdAt)}</td>
                  <td data-label="Last updated">{dateLabel(item.lastUpdatedAt ?? item.createdAt)}</td>
                  <td data-label="Status"><StatusBadge
                    status={item.registrationStatus}
                    label={item.registrationStatus === "Pending Verification"
                      ? "Pending"
                      : item.registrationStatus === "Awaiting Applicant Response"
                        ? "Awaiting Response"
                        : item.registrationStatus}
                  /></td>
                  <td data-label="Review"><button className="sa-secondary-button sa-small-button sa-request-review-button" onClick={() => setSelectedId(item.registrationId)} type="button">Review</button></td>
                </tr>
              ))}
              {!loading && !filtered.length && <tr><td className="sa-table-empty" colSpan={8}>No requests match these filters. Try resetting or adjusting your filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sa-panel sa-request-activity-panel" aria-labelledby="sa-request-activity-title">
        <header className="sa-request-activity-heading">
          <div>
            <span className="sa-eyebrow">APPLICATION HISTORY</span>
            <h2 id="sa-request-activity-title">Request Activity Overview</h2>
            <p>Latest activity across organization applications.</p>
          </div>
          <span className="sa-request-activity-count">{activities.length} recent {activities.length === 1 ? "activity" : "activities"}</span>
        </header>
        <ol className="sa-request-activity-list" aria-label="Recent organization application activity" tabIndex={0}>
          {activities.map((activity) => {
            const Icon = activity.icon;
            return (
              <li className="sa-request-activity-item" key={activity.id}>
                <span className={`sa-request-activity-icon sa-request-activity-icon-${activity.tone}`}><Icon size={17} aria-hidden="true" /></span>
                <div className="sa-request-activity-copy">
                  <div className="sa-request-activity-title">
                    <strong>{activity.organizationName}</strong>
                    <StatusBadge status={activity.status} label={activity.badgeLabel} />
                  </div>
                  <p><b>{activity.title}</b><span>{activity.description}</span></p>
                  {activity.details && <small>{activity.details}</small>}
                  <div className="sa-request-activity-meta">
                    <span>Performed by <strong>{activity.actor}</strong></span>
                    <time dateTime={activity.createdAt}>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(activity.createdAt))}</time>
                  </div>
                </div>
              </li>
            );
          })}
          {!activities.length && <li className="sa-table-empty">No organization activity yet.</li>}
        </ol>
      </section>

      {selectedRequest && (
        <RegistrationReviewModal
          key={selectedRequest.registrationId}
          request={selectedRequest}
          onClose={() => setSelectedId(null)}
          onStatusChange={setRequestStatus}
          onChecklistChange={updateChecklist}
          onAddNote={addNote}
          onRequestInformation={requestInformation}
          onToast={showToast}
        />
      )}
    </>
  );
}
