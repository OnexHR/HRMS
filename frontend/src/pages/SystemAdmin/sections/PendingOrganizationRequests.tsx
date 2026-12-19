import { useState } from "react";
import { FileText } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type { AdminData, Registration } from "../systemAdminData";
import { StatusBadge } from "../components/shared";
import RegistrationReviewModal from "../components/RegistrationReviewModal";
import { dateLabel, organizationMonogram } from "../utils";
import type { PageSlug } from "../types";
import { showGlobalToast } from "../../../components/toastEvents";

export default function PendingOrganizationRequests({ requests, setData, onNavigate }: {
  requests: Registration[];
  setData: Dispatch<SetStateAction<AdminData>>;
  onNavigate: (page: PageSlug) => void;
}) {
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const selectedRequest = requests.find((request) => request.registrationId === selectedRequestId) ?? null;
  const visibleRequests = requests.slice(0, 5);
  const underReviewRequest = requests.find((request) => request.registrationStatus === "Under Review");
  if (
    underReviewRequest
    && visibleRequests.length > 0
    && !visibleRequests.some((request) => request.registrationId === underReviewRequest.registrationId)
  ) {
    visibleRequests[visibleRequests.length - 1] = underReviewRequest;
  }

  function updateReview(request: Registration, update: (current: Registration) => Registration) {
    setData((current) => ({
      ...current,
      requests: current.requests.map((item) => item.registrationId === request.registrationId ? update(item) : item),
    }));
  }

  function recordStatus(request: Registration, status: Registration["registrationStatus"], reason?: string) {
    const updatedAt = new Date().toISOString();
    const labels: Partial<Record<Registration["registrationStatus"], string>> = {
      "Under Review": "Review Started",
      Approved: "Application Approved",
      Rejected: "Application Rejected",
      "Pending Verification": "Returned to Pending Verification",
    };
    const event = status === "Under Review" && request.registrationStatus === "Awaiting Applicant Response"
      ? "Applicant Response Received"
      : labels[status];
    updateReview(request, (current) => ({
      ...current,
      registrationStatus: status,
      lastUpdatedAt: updatedAt,
      timeline: event ? [
        ...(current.timeline ?? []),
        { id: `${request.registrationId}-${Date.now()}`, event, actor: "Platform Admin", createdAt: updatedAt },
        ...(status === "Rejected" && reason ? [
          { id: `${request.registrationId}-${Date.now()}-reason`, event: `Rejection reason: ${reason}`, actor: "Platform Admin", createdAt: updatedAt },
        ] : []),
      ] : current.timeline,
    }));
    showGlobalToast(event === "Applicant Response Received"
      ? `${request.organizationName}: applicant response recorded.`
      : `${request.organizationName} marked ${status.toLowerCase()}.`);
  }

  return (
    <>
      <section className="sa-panel sa-table-panel sa-pending-panel" aria-label="Pending organization requests">
        <div className="sa-pending-heading sa-panel-heading">
          <div className="sa-heading-title"><FileText className="sa-panel-heading-icon sa-insight-icon-amber" size={20} /><div><h2>Pending organization requests</h2><p>Review and update registration submissions.</p></div></div>
          <div className="sa-pending-heading-actions">
            <span className="sa-request-count" aria-label={`${requests.length} total requests`}>{requests.length}</span>
            <button type="button" className="sa-text-button" onClick={() => onNavigate("organization-requests")}>View All →</button>
          </div>
        </div>
        <div className="sa-table-wrap">
          <table className="sa-table sa-pending-table">
            <thead><tr><th>ORGANIZATION</th><th>APPLICANT</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>{visibleRequests.map((request) => (
              <tr key={request.registrationId}>
                <td><div className="sa-organization-cell"><span className="sa-organization-logo" aria-hidden="true">{organizationMonogram(request.organizationName)}</span><div><div className="sa-table-primary">{request.organizationName}</div><div className="sa-table-secondary">{request.registrationId} · {request.industry}</div></div></div></td>
                <td><div className="sa-table-primary">{request.authorizedRepresentative.fullName}</div><div className="sa-table-secondary">{request.officialEmail}</div></td>
                <td>{dateLabel(request.createdAt)}</td>
                <td><StatusBadge
                  status={request.registrationStatus}
                  label={request.registrationStatus === "Pending Verification"
                    ? "Pending"
                    : request.registrationStatus === "Awaiting Applicant Response"
                      ? "Awaiting Response"
                      : request.registrationStatus}
                /></td>
                <td><button type="button" className="sa-secondary-button sa-small-button sa-request-review-button" aria-label={`Review ${request.organizationName}`} title="Review request" onClick={() => setSelectedRequestId(request.registrationId)}>Review</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      {selectedRequest && <RegistrationReviewModal
        request={selectedRequest}
        onClose={() => setSelectedRequestId(null)}
        onStatusChange={recordStatus}
        onChecklistChange={(request, checklist) => updateReview(request, (current) => ({ ...current, verificationChecklist: checklist, lastUpdatedAt: new Date().toISOString() }))}
        onAddNote={(request, note) => updateReview(request, (current) => ({ ...current, internalNotes: [note, ...(current.internalNotes ?? [])], lastUpdatedAt: note.createdAt }))}
        onRequestInformation={(request, message, missingItems) => {
          const updatedAt = new Date().toISOString();
          updateReview(request, (current) => ({
            ...current,
            registrationStatus: "Awaiting Applicant Response",
            lastUpdatedAt: updatedAt,
            timeline: [
              ...(current.timeline ?? []),
              { id: `${request.registrationId}-${Date.now()}`, event: `Additional information requested: ${missingItems.join(", ")}. ${message}`, actor: "Platform Admin", createdAt: updatedAt },
            ],
          }));
          showGlobalToast("Additional information requested; awaiting applicant response.");
        }}
        onToast={(message) => showGlobalToast(message)}
      />}
    </>
  );
}
