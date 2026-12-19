import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Building2, CalendarClock, Check, CheckCircle2, Download, Eye, FileText,
  Globe2, Mail, MapPin, Phone, RotateCcw, Send, ShieldCheck, UserRound, X,
} from "lucide-react";
import type {
  Registration, RegistrationFile, RequestStatus, ReviewNote, VerificationChecklist,
} from "../systemAdminData";
import { canReviewRegistration } from "../utils";
import { StatusBadge } from "./shared";
import RegistrationDocumentPreviewModal from "./RegistrationDocumentPreviewModal";
import {
  documentLabels, documentType, documentUploadDate, downloadRegistrationFile,
} from "./registrationDocuments";

type Props = {
  request: Registration;
  onClose: () => void;
  onStatusChange: (request: Registration, status: RequestStatus, reason?: string) => void;
  onChecklistChange: (request: Registration, checklist: VerificationChecklist) => void;
  onAddNote: (request: Registration, note: ReviewNote) => void;
  onRequestInformation: (request: Registration, message: string, missingItems: string[]) => void;
  onToast: (message: string, tone?: "success" | "error") => void;
};

type ActionDialog = "information" | "approve" | "reject" | null;
type PreviewFile = RegistrationFile | null;

const checklistItems: Array<{ key: keyof VerificationChecklist; label: string }> = [
  { key: "organizationInfo", label: "Organization information verified" },
  { key: "applicantInfo", label: "Applicant information verified" },
  { key: "contactInfo", label: "Contact information verified" },
  { key: "documents", label: "Documents reviewed" },
];

function dateTimeLabel(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function RegistrationReviewModal({
  request, onClose, onStatusChange, onChecklistChange, onAddNote, onRequestInformation, onToast,
}: Props) {
  const [dialog, setDialog] = useState<ActionDialog>(null);
  const [previewFile, setPreviewFile] = useState<PreviewFile>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [missingItems, setMissingItems] = useState<string[]>([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const checklist: VerificationChecklist = request.verificationChecklist ?? {
    organizationInfo: false,
    applicantInfo: false,
    contactInfo: false,
    documents: false,
  };
  const checklistProgress = Object.values(checklist).filter(Boolean).length;
  const canApprove = checklistProgress === checklistItems.length;
  const documents = request.documents ?? [];
  const timeline = useMemo(
    () => [...(request.timeline ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [request.timeline],
  );
  const notes = request.internalNotes ?? [];
  const companyLogo = request.companyLogo;

  async function downloadFile(file: RegistrationFile) {
    try {
      setDocumentError(null);
      await downloadRegistrationFile(request.registrationId, file);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not download this file.";
      setDocumentError(message);
      onToast(message, "error");
    }
  }

  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
    };
  }, []);

  function toggleChecklist(key: keyof VerificationChecklist) {
    onChecklistChange(request, { ...checklist, [key]: !checklist[key] });
  }

  function submitNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = noteText.trim();
    if (!text) {
      onToast("Write a note before adding it.", "error");
      return;
    }
    onAddNote(request, {
      id: `${request.registrationId}-note-${Date.now()}`,
      adminName: "Platform Admin",
      text,
      createdAt: new Date().toISOString(),
    });
    setNoteText("");
  }

  function submitInformationRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requestMessage.trim() || !missingItems.length) {
      onToast("Add a message and select at least one missing item.", "error");
      return;
    }
    onRequestInformation(request, requestMessage.trim(), missingItems);
    setRequestMessage("");
    setMissingItems([]);
    setDialog(null);
  }

  function confirmApproval() {
    if (!canApprove) {
      onToast("Complete all verification checklist items before approving.", "error");
      return;
    }
    onStatusChange(request, "Approved");
    setDialog(null);
    onClose();
  }

  function confirmRejection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rejectionReason.trim()) {
      onToast("A rejection reason is required.", "error");
      return;
    }
    onStatusChange(request, "Rejected", rejectionReason.trim());
    setDialog(null);
    onClose();
  }

  function toggleMissingItem(item: string) {
    setMissingItems((current) => current.includes(item)
      ? current.filter((entry) => entry !== item)
      : [...current, item]);
  }

  const uploaded = (file: RegistrationFile) => file.placeholderOnly
    ? "Placeholder file — no verification document"
    : `${file.originalName} · ${documentType(file)}`;
  const uploadedFiles = documents;

  return createPortal(
    <div className="sa-modal-backdrop sa-review-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="sa-modal sa-review-modal sa-application-review-modal" role="dialog" aria-modal="true" aria-labelledby="sa-request-title">
        <header className="sa-modal-head sa-review-modal-head">
          <div>
            <span className="sa-eyebrow">APPLICATION REVIEW</span>
            <h2 id="sa-request-title"><Building2 size={20} />{request.organizationName}</h2>
            <span className="sa-application-id">{request.registrationId}</span>
          </div>
          <div className="sa-application-header-status"><StatusBadge status={request.registrationStatus} /><button className="sa-icon-button" onClick={onClose} aria-label="Close application review" type="button"><X size={17} /></button></div>
        </header>

        <div className="sa-review-modal-body sa-application-review-body">
          <div className="sa-application-sample-notice"><ShieldCheck size={16} /><span>Sample application. Document previews and review actions are placeholders; no live organization records are modified.</span></div>

          <section className="sa-application-section">
            <h3><Building2 size={17} />Organization Information</h3>
            <div className="sa-application-info-grid">
              <div className="sa-application-logo">
                <span>{request.organizationName.slice(0, 2).toUpperCase()}</span>
                <strong>{request.organizationName}</strong>
                <small>{companyLogo?.originalName ?? "Organization logo not provided"}</small>
                <div className="sa-application-document-actions">
                  <button type="button" disabled={!companyLogo} onClick={() => companyLogo && setPreviewFile(companyLogo)} aria-label="Preview company logo"><Eye size={15} />Preview</button>
                  <button type="button" disabled={!companyLogo} onClick={() => companyLogo && void downloadFile(companyLogo)} aria-label="Download company logo"><Download size={15} />Download</button>
                </div>
              </div>
              {documentError && <p className="sa-document-preview-error" role="alert">{documentError}</p>}
              <Info label="Organization type" value={request.organizationType} />
              <Info label="Industry" value={request.industry} />
              <Info label="Organization size" value={request.organizationSize ?? "Not provided"} />
              <Info label="Website" value={request.website} icon={<Globe2 size={14} />} />
              <Info label="Business email" value={request.officialEmail} icon={<Mail size={14} />} />
              <Info label="Contact number" value={request.contactNumber} icon={<Phone size={14} />} />
              <Info label="Registration number" value={request.registrationNumber ?? ""} />
              <Info label="Tax identification number" value={request.taxIdentificationNumber ?? ""} />
              <Info label="Organization description" value={request.organizationDescription ?? "Organization profile provided for review."} wide />
            </div>
          </section>

          <section className="sa-application-section">
            <h3><UserRound size={17} />Applicant Information</h3>
            <div className="sa-application-info-grid">
              <Info label="Full name" value={request.authorizedRepresentative.fullName} />
              <Info label="Designation" value={request.authorizedRepresentative.designation} />
              <VerifiedInfo
                label="Email"
                value={request.authorizedRepresentative.officialEmail}
                verified={request.authorizedRepresentative.emailVerified}
                icon={<Mail size={14} />}
              />
              <VerifiedInfo
                label="Phone number"
                value={request.authorizedRepresentative.mobileNumber}
                verified={request.authorizedRepresentative.mobileVerified}
                icon={<Phone size={14} />}
              />
              <Info label="Relationship with organization" value={request.representativeRelationship ?? request.authorizedRepresentative.designation} />
            </div>
          </section>

          <section className="sa-application-section">
            <h3><MapPin size={17} />Registered Address</h3>
            <div className="sa-application-info-grid">
              <Info label="Address line" value={request.registeredAddress} wide />
              <Info label="City" value={request.city} />
              <Info label="State" value={request.state} />
              <Info label="Country" value={request.country} />
              <Info label="Postal code" value={request.postalCode} />
            </div>
          </section>

          <section className="sa-application-section">
            <div className="sa-application-section-heading">
              <h3><Building2 size={17} />Branch Information</h3>
              <span>{request.branches?.length ?? 0} {(request.branches?.length ?? 0) === 1 ? "branch" : "branches"}</span>
            </div>
            {request.branches?.length ? (
              <div className="sa-org-profile-branches">
                {request.branches.map((branch, index) => (
                  <article className="sa-org-profile-branch" key={`${branch.branchName}-${index}`}>
                    <strong>{branch.branchName || `Branch ${index + 1}`}</strong>
                    <div className="sa-application-info-grid">
                      <Info label="Branch name" value={branch.branchName} />
                      <Info label="Branch address" value={branch.branchAddress} />
                      <Info label="Country" value={branch.country} />
                      <Info label="State / Province" value={branch.state} />
                      <Info label="City" value={branch.city} />
                      <Info label="Postal code" value={branch.postalCode} />
                      <Info label="Contact number" value={branch.contactNumber} />
                      <Info label="Email" value={branch.email} />
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="sa-review-empty">No branches were provided.</p>}
          </section>

          <section className="sa-application-section">
            <div className="sa-application-section-heading"><h3><FileText size={17} />Uploaded Documents <span className="sa-document-tag">PLACEHOLDER FILES</span></h3><span>{uploadedFiles.length} files</span></div>
            <div className="sa-application-document-grid">
              {uploadedFiles.length ? uploadedFiles.map((file) => (
                <article className="sa-application-document" key={file.fieldName}>
                  <div className="sa-application-document-icon"><FileText size={19} /></div>
                  <div className="sa-application-document-copy">
                    <strong>{documentLabels[file.fieldName] ?? "Supporting document"}</strong>
                    <span>{uploaded(file)}</span>
                    <small>Uploaded {documentUploadDate(file, request.createdAt)} · {documentType(file)}</small>
                  </div>
                  <div className="sa-application-document-actions">
                    <button type="button" onClick={() => setPreviewFile(file)} aria-label={`Preview ${documentLabels[file.fieldName] ?? file.originalName}`}><Eye size={15} />Preview</button>
                    <button type="button" onClick={() => void downloadFile(file)} aria-label={`Download ${documentLabels[file.fieldName] ?? file.originalName}`}><Download size={15} />Download</button>
                  </div>
                </article>
              )) : <p className="sa-review-empty">No documents are attached to this sample application.</p>}
            </div>
            {documentError && <p className="sa-document-preview-error" role="alert">{documentError}</p>}
          </section>

          <section className="sa-application-section">
            <h3><ShieldCheck size={17} />Registration Declaration</h3>
            <Info
              label="Applicant declaration"
              value={request.declarationAccepted === undefined ? "Not recorded" : request.declarationAccepted ? "Accepted" : "Not accepted"}
              wide
            />
          </section>

          <section className="sa-application-section">
            <div className="sa-application-section-heading"><h3><CheckCircle2 size={17} />Verification Checklist</h3><span>{checklistProgress}/{checklistItems.length} verified</span></div>
            <div className="sa-checklist-progress"><span style={{ width: `${checklistProgress / checklistItems.length * 100}%` }} /></div>
            <div className="sa-verification-checklist">
              {checklistItems.map(({ key, label }) => (
                <label key={key} className="sa-verification-item">
                  <input type="checkbox" checked={checklist[key]} onChange={() => toggleChecklist(key)} />
                  <span className="sa-verification-check"><Check size={13} /></span>
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="sa-application-section">
            <h3><FileText size={17} />Internal Review Notes</h3>
            <form className="sa-review-note-form" onSubmit={submitNote}>
              <textarea value={noteText} onChange={(event) => setNoteText(event.target.value)} placeholder="Add an internal review note…" rows={3} aria-label="Internal review note" />
              <button className="sa-secondary-button" type="submit"><Send size={14} />Add Note</button>
            </form>
            <div className="sa-review-notes-list">
              {notes.length ? notes.map((note) => (
                <article className="sa-review-note" key={note.id}><div><strong>{note.adminName}</strong><time>{dateTimeLabel(note.createdAt)}</time></div><p>{note.text}</p></article>
              )) : <p className="sa-review-empty">No internal notes yet.</p>}
            </div>
          </section>

          <section className="sa-application-section">
            <h3><CalendarClock size={17} />Request History</h3>
            <ol className="sa-request-timeline" aria-label="Request history timeline" tabIndex={0}>
              {timeline.map((event) => (
                <li key={event.id}><span className="sa-timeline-dot" /><div><strong>{event.event}</strong><small>{event.actor} · {dateTimeLabel(event.createdAt)}</small></div></li>
              ))}
              {!timeline.length && <li className="sa-review-empty">No timeline events yet.</li>}
            </ol>
          </section>

          <div className="sa-application-actions">
            {canReviewRegistration(request.registrationStatus) && (
              <>
                {request.registrationStatus === "Awaiting Applicant Response"
                  ? <button className="sa-secondary-button" onClick={() => onStatusChange(request, "Under Review")} type="button"><CheckCircle2 size={15} />Mark Response Received</button>
                  : <button className="sa-secondary-button" onClick={() => onStatusChange(request, "Under Review")} type="button"><Eye size={15} />Mark Under Review</button>}
                <button className="sa-secondary-button" onClick={() => setDialog("information")} type="button"><Send size={15} />Request Additional Information</button>
                <button className="sa-secondary-button sa-reject-button" onClick={() => setDialog("reject")} type="button"><X size={15} />Reject Request</button>
                <button className="sa-primary-button" disabled={!canApprove} onClick={() => setDialog("approve")} type="button"><Check size={15} />Approve Request</button>
              </>
            )}
            {!canReviewRegistration(request.registrationStatus) && (
              <button className="sa-secondary-button" onClick={() => onStatusChange(request, "Pending Verification")} type="button"><RotateCcw size={15} />Reopen Request</button>
            )}
            {!canApprove && canReviewRegistration(request.registrationStatus) && <small>Complete all checklist items to enable approval.</small>}
          </div>
        </div>

        {previewFile && (
          <RegistrationDocumentPreviewModal
            key={`${previewFile.fieldName}-${previewFile.originalName}`}
            file={previewFile}
            organizationName={request.organizationName}
            registrationId={request.registrationId}
            onClose={() => setPreviewFile(null)}
          />
        )}
        {dialog && (
          <ActionDialogView
            dialog={dialog}
            request={request}
            canApprove={canApprove}
            requestMessage={requestMessage}
            setRequestMessage={setRequestMessage}
            missingItems={missingItems}
            toggleMissingItem={toggleMissingItem}
            rejectionReason={rejectionReason}
            setRejectionReason={setRejectionReason}
            onClose={() => setDialog(null)}
            onSubmitInformation={submitInformationRequest}
            onConfirmApproval={confirmApproval}
            onSubmitRejection={confirmRejection}
          />
        )}
      </section>
    </div>,
    document.body,
  );
}

function Info({ label, value, icon, wide = false }: { label: string; value: string; icon?: ReactNode; wide?: boolean }) {
  return <div className={`sa-application-info${wide ? " sa-application-info-wide" : ""}`}><span>{icon}{label}</span><strong>{value || "Not provided"}</strong></div>;
}

function VerifiedInfo({ label, value, icon, verified }: {
  label: string;
  value: string;
  icon: ReactNode;
  verified?: boolean;
}) {
  return (
    <div className="sa-application-info sa-application-info-verified">
      <span>{icon}{label}</span>
      <span className={`sa-verification-tag${verified ? " is-verified" : ""}`}>
        {verified === undefined ? "Not recorded" : verified ? "Verified" : "Not verified"}
      </span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}

function ActionDialogView({
  dialog, request, canApprove, requestMessage, setRequestMessage, missingItems,
  toggleMissingItem, rejectionReason, setRejectionReason, onClose,
  onSubmitInformation, onConfirmApproval, onSubmitRejection,
}: {
  dialog: Exclude<ActionDialog, null>;
  request: Registration;
  canApprove: boolean;
  requestMessage: string;
  setRequestMessage: (value: string) => void;
  missingItems: string[];
  toggleMissingItem: (value: string) => void;
  rejectionReason: string;
  setRejectionReason: (value: string) => void;
  onClose: () => void;
  onSubmitInformation: (event: FormEvent<HTMLFormElement>) => void;
  onConfirmApproval: () => void;
  onSubmitRejection: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const title = dialog === "information" ? "Request Additional Information"
    : dialog === "approve" ? "Confirm Approval" : "Reject Request";

  return (
    <div className="sa-action-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="sa-action-dialog sa-fixed-action-dialog" role="dialog" aria-modal="true" aria-labelledby="sa-action-dialog-title">
        <header><div><span className="sa-eyebrow">APPLICATION ACTION</span><h3 id="sa-action-dialog-title">{title}</h3></div><button className="sa-icon-button" onClick={onClose} aria-label="Close dialog" type="button"><X size={16} /></button></header>
        {dialog === "information" && (
          <form onSubmit={onSubmitInformation}>
            <p>Select the missing information and add the message shown in the request timeline.</p>
            <fieldset className="sa-missing-item-list"><legend>Missing information / documents</legend>{["Organization information", "Applicant information", "Contact details", "Certificate of Incorporation / Registration", "Tax Registration Document", "Business Proof", "Other Supporting Documents"].map((item) => <label key={item}><input type="checkbox" checked={missingItems.includes(item)} onChange={() => toggleMissingItem(item)} />{item}</label>)}</fieldset>
            <label className="sa-dialog-field"><span>Message to applicant</span><textarea value={requestMessage} onChange={(event) => setRequestMessage(event.target.value)} rows={4} placeholder="Describe what additional information is needed…" /></label>
            <footer><button className="sa-secondary-button" onClick={onClose} type="button">Cancel</button><button className="sa-primary-button" disabled={!requestMessage.trim() || !missingItems.length} type="submit"><Send size={14} />Send Request</button></footer>
          </form>
        )}
        {dialog === "approve" && (
          <div className="sa-dialog-confirm-content"><p>Approve <strong>{request.organizationName}</strong>?</p><p className="sa-dialog-warning">This updates the sample record only. It will not create an organization or account.</p><footer><button className="sa-secondary-button" onClick={onClose} type="button">Cancel</button><button className="sa-primary-button" disabled={!canApprove} onClick={onConfirmApproval} type="button"><Check size={14} />Confirm Approval</button></footer></div>
        )}
        {dialog === "reject" && (
          <form onSubmit={onSubmitRejection}><p>Provide a reason for rejecting this request.</p><label className="sa-dialog-field"><span>Rejection reason</span><textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} rows={4} required placeholder="Enter the rejection reason…" /></label><footer><button className="sa-secondary-button" onClick={onClose} type="button">Cancel</button><button className="sa-primary-button" disabled={!rejectionReason.trim()} type="submit"><X size={14} />Confirm Rejection</button></footer></form>
        )}
      </section>
    </div>
  );
}
