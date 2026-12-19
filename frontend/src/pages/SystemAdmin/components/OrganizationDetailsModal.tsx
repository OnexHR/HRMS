import { useEffect, useState, type FormEvent } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  BadgeCheck, Ban, Bell, Building2, CalendarDays, Download, Eye, FileText, Globe2, Mail,
  MapPin, MessageSquare, Phone, Play, Send, ShieldCheck, UserRound, Users, X,
} from "lucide-react";
import type {
  GlobalNotification, Organization, PlatformUser, Registration, RegistrationBranch, RegistrationFile,
  VerificationChecklist,
} from "../systemAdminData";
import type { CoFounder } from "../../OrgDashboard/data";
import { ORG_DEMO_STORAGE_KEY } from "../../../lib/orgTaskDemo";
import { AdminSelect, StatusBadge } from "./shared";
import RegistrationDocumentPreviewModal from "./RegistrationDocumentPreviewModal";
import {
  documentLabels, documentType, documentUploadDate, downloadRegistrationFile,
} from "./registrationDocuments";
import { showGlobalToast } from "../../../components/toastEvents";

type StoredCoFounderContact = Pick<CoFounder, "name" | "email" | "companyName">;
type CoFounderLookup = {
  matchedOrganization: boolean;
  contacts: StoredCoFounderContact[];
  error: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoredCoFounder(value: unknown): value is StoredCoFounderContact {
  if (!isRecord(value)) return false;
  return typeof value.name === "string"
    && typeof value.email === "string"
    && (typeof value.companyName === "string" || value.companyName === undefined);
}

function normalizeOrganizationName(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function readOrganizationCoFounders(organization: Organization): CoFounderLookup {
  try {
    const raw = window.localStorage.getItem(ORG_DEMO_STORAGE_KEY);
    if (!raw) return { matchedOrganization: false, contacts: [], error: null };
    const stored: unknown = JSON.parse(raw);
    if (!isRecord(stored)) {
      return { matchedOrganization: false, contacts: [], error: "Saved organization data is invalid." };
    }

    const company = isRecord(stored.company) ? stored.company : {};
    const founder = isRecord(stored.admin) ? stored.admin : {};
    const companyName = typeof company.name === "string" ? company.name : "";
    const legalName = typeof company.legalName === "string" ? company.legalName : "";
    const companyEmail = typeof company.email === "string" ? company.email.toLowerCase() : "";
    const founderEmail = typeof founder.email === "string" ? founder.email.toLowerCase() : "";
    const contacts = Array.isArray(stored.coFounders) ? stored.coFounders.filter(isStoredCoFounder) : [];
    const organizationName = normalizeOrganizationName(organization.name);
    const matchesByName = [companyName, legalName, ...contacts.map((contact) => contact.companyName ?? "")]
      .some((name) => normalizeOrganizationName(name) === organizationName);
    const matchesByEmail = [companyEmail, founderEmail].includes(organization.email.toLowerCase());
    const matchedOrganization = matchesByName || matchesByEmail;

    return {
      matchedOrganization,
      contacts: matchedOrganization ? contacts.map((contact) => ({ name: contact.name, email: contact.email })) : [],
      error: null,
    };
  } catch {
    return {
      matchedOrganization: false,
      contacts: [],
      error: "Could not read the saved Organization Admin data.",
    };
  }
}

type Props = {
  organization: Organization;
  registration?: Registration;
  users: PlatformUser[];
  onClose: () => void;
  onSendNotification: (
    notification: Omit<GlobalNotification, "id" | "status" | "createdAt">,
    action: string,
  ) => void;
  onToggleStatus: (organization: Organization) => void;
  onAddInternalNote: (text: string) => void;
};

const dateTimeLabel = (value?: string) => {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
};

const displayValue = (value?: string | number | null) => value === undefined || value === null || value === ""
  ? "Not provided"
  : String(value);

const verificationLabel = (value?: boolean) => value === undefined
  ? "Not recorded"
  : value ? "Verified" : "Not verified";

function DetailField({
  label,
  value,
  editing,
  onChange,
  multiline = false,
  wide = false,
  type = "text",
}: {
  label: string;
  value: string;
  editing?: boolean;
  onChange?: (value: string) => void;
  multiline?: boolean;
  wide?: boolean;
  type?: string;
}) {
  return (
    <div className={`sa-application-info${wide ? " sa-application-info-wide" : ""}`}>
      <span>{label}</span>
      {editing && onChange
        ? multiline
          ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} />
          : <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
        : <strong>{displayValue(value)}</strong>}
    </div>
  );
}

function VerifiedDetailField({
  label,
  value,
  verified,
  icon,
  editing,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  verified?: boolean;
  icon: ReactNode;
  editing?: boolean;
  onChange?: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="sa-application-info sa-application-info-verified">
      <span>{icon}{label}</span>
      <span className={`sa-verification-tag${verified ? " is-verified" : ""}`}>
        {verificationLabel(verified)}
      </span>
      {editing && onChange
        ? <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
        : <strong>{displayValue(value)}</strong>}
    </div>
  );
}

function VerificationSummary({ checklist }: { checklist?: VerificationChecklist }) {
  const items: Array<[keyof VerificationChecklist, string]> = [
    ["organizationInfo", "Organization information"],
    ["applicantInfo", "Authorized representative"],
    ["contactInfo", "Contact details"],
    ["documents", "Supporting documents"],
  ];

  return (
    <div className="sa-org-profile-checklist">
      {items.map(([key, label]) => (
        <div className="sa-org-profile-checklist-item" key={key}>
          <span className={checklist?.[key] ? "is-verified" : ""}>
            {checklist?.[key] ? <BadgeCheck size={14} /> : <span className="sa-org-profile-checklist-dot" />}
            {checklist ? checklist[key] ? "Verified" : "Pending" : "Not recorded"}
          </span>
          <strong>{label}</strong>
        </div>
      ))}
    </div>
  );
}

export default function OrganizationDetailsModal({
  organization, registration, users, onClose, onSendNotification, onToggleStatus, onAddInternalNote,
}: Props) {
  const editing = false;
  const [draftOrganization, setDraftOrganization] = useState(organization);
  const [draftRegistration, setDraftRegistration] = useState<Registration | null>(registration ?? null);
  const [coFounderLookup, setCoFounderLookup] = useState<CoFounderLookup>({
    matchedOrganization: false,
    contacts: [],
    error: null,
  });
  const [previewFile, setPreviewFile] = useState<RegistrationFile | null>(null);
  const [actionDialog, setActionDialog] = useState<"documents" | "notification" | "note" | null>(null);
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
  const [documentRequestNote, setDocumentRequestNote] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [notificationType, setNotificationType] = useState<"Notification" | "Complaint">("Notification");
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationChannel, setNotificationChannel] = useState<GlobalNotification["channel"]>("Both");
  const [confirmLifecycle, setConfirmLifecycle] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, []);

  useEffect(() => {
    const refreshCoFounders = () => setCoFounderLookup(readOrganizationCoFounders(organization));
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ORG_DEMO_STORAGE_KEY || event.key === null) refreshCoFounders();
    };
    refreshCoFounders();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [organization]);

  async function downloadFile(file: RegistrationFile) {
    try {
      await downloadRegistrationFile(profileRegistration.registrationId, file);
    } catch (cause) {
      showGlobalToast(cause instanceof Error ? cause.message : "Could not download this file.", "error");
    }
  }

  function updateOrganization<K extends keyof Organization>(key: K, value: Organization[K]) {
    setDraftOrganization((current) => ({ ...current, [key]: value }));
  }

  function updateRegistration<K extends keyof Registration>(key: K, value: Registration[K]) {
    setDraftRegistration((current) => current ? { ...current, [key]: value } : current);
  }

  function updateRepresentative<K extends keyof Registration["authorizedRepresentative"]>(
    key: K,
    value: Registration["authorizedRepresentative"][K],
  ) {
    setDraftRegistration((current) => current
      ? { ...current, authorizedRepresentative: { ...current.authorizedRepresentative, [key]: value } }
      : current);
  }

  function updateBranch<K extends keyof RegistrationBranch>(index: number, key: K, value: RegistrationBranch[K]) {
    setDraftRegistration((current) => current
      ? {
        ...current,
        branches: (current.branches ?? []).map((branch, branchIndex) => branchIndex === index
          ? { ...branch, [key]: value }
          : branch),
      }
      : current);
  }

  function submitDocumentRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedDocuments.length) return;
    const requestedItems = selectedDocuments.map((item) => `- ${item}`).join("\n");
    const note = documentRequestNote.trim();
    onSendNotification({
      title: "Document verification requested",
      message: `Please provide the following documents for verification:\n${requestedItems}${note ? `\n\nAdditional details: ${note}` : ""}`,
      audience: `${organization.name} — Organization Admins`,
      channel: "Both",
    }, "Verification Documents Requested");
    setActionDialog(null);
    setSelectedDocuments([]);
    setDocumentRequestNote("");
    showGlobalToast(`Document request sent to ${organization.name}.`);
  }

  function submitOrganizationNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = notificationTitle.trim();
    const message = notificationMessage.trim();
    if (!subject || !message) return;
    onSendNotification({
      title: notificationType === "Complaint" ? `Complaint: ${subject}` : subject,
      message,
      audience: `${organization.name} — Organization Admins`,
      channel: notificationChannel,
    }, notificationType === "Complaint" ? "Complaint Sent" : "Organization Notification Sent");
    setActionDialog(null);
    setNotificationTitle("");
    setNotificationMessage("");
    setNotificationType("Notification");
    setNotificationChannel("Both");
    showGlobalToast(`${notificationType} sent to ${organization.name}.`);
  }

  function submitInternalNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = internalNote.trim();
    if (!text) return;
    onAddInternalNote(text);
    setActionDialog(null);
    setInternalNote("");
    showGlobalToast("Internal note added to the organization profile.");
  }

  const organizationUsers = users.filter((user) => user.organization.toLowerCase() === organization.name.toLowerCase());
  const employees = organizationUsers.filter((user) => user.role === "Employee").length;
  const managers = organizationUsers.filter((user) => user.role === "Manager").length;
  const hrAdmins = organizationUsers.filter((user) => user.role === "HR Admin").length;
  const organizationAdmins = organizationUsers.filter((user) => user.role === "Organization Admin").length;
  const hasRegistration = Boolean(draftRegistration);
  const profileRegistration: Registration = draftRegistration ?? {
    registrationId: "",
    organizationName: draftOrganization.name,
    organizationType: "",
    industry: draftOrganization.industry,
    officialEmail: "",
    website: "",
    contactNumber: "",
    registeredAddress: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    registrationStatus: "Draft",
    createdAt: "",
    authorizedRepresentative: {
      fullName: "",
      designation: "",
      officialEmail: "",
      mobileNumber: "",
    },
  };
  const companyLogoFile: RegistrationFile | undefined = profileRegistration.companyLogo ?? (
    profileRegistration.registrationId
      ? {
        fieldName: "companyLogo",
        originalName: "company-logo-placeholder.png",
        mimeType: "image/png",
        placeholderOnly: true,
      }
      : undefined
  );
  const branchList = profileRegistration.branches ?? [];
  const coFounders = coFounderLookup.contacts;
  const verificationChecklist = draftRegistration?.verificationChecklist;
  const uploadedFiles = profileRegistration.documents ?? [];
  const internalNotes = [
    ...(profileRegistration.internalNotes ?? []),
    ...(organization.internalNotes ?? []),
  ].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  const modal = (
    <div className="sa-modal-backdrop sa-review-backdrop" role="presentation">
      <div className="sa-modal sa-review-modal sa-application-review-modal sa-org-details-modal" role="dialog" aria-modal="true" aria-labelledby="sa-org-profile-title">
        <header className="sa-modal-head sa-review-modal-head">
          <div>
            <span className="sa-eyebrow">ORGANIZATION PROFILE</span>
            <h2 id="sa-org-profile-title"><Building2 size={19} />{draftOrganization.name}</h2>
            <span className="sa-application-id">{organization.id}</span>
          </div>
          <div className="sa-application-header-status">
            <StatusBadge status={organization.status} />
            <button type="button" className="sa-icon-button" onClick={onClose} aria-label="Close organization details"><X size={17} /></button>
          </div>
        </header>

        <div className="sa-review-modal-body sa-application-review-body">
          <section className="sa-application-section">
            <h3><Building2 size={16} />Organization Information</h3>
            <div className="sa-application-info-grid">
              <DetailField label="Organization name" value={draftOrganization.name} editing={editing} onChange={(value) => updateOrganization("name", value)} />
              <DetailField label="Organization ID" value={draftOrganization.id} />
              <div className="sa-application-logo">
                <span>{draftOrganization.name.slice(0, 2).toUpperCase()}</span>
                <strong>Company Logo</strong>
                <small>{companyLogoFile?.originalName ?? "No company logo provided"}</small>
                <div className="sa-application-document-actions">
                  <button
                    type="button"
                    disabled={!companyLogoFile}
                    onClick={() => companyLogoFile && setPreviewFile(companyLogoFile)}
                    aria-label="Preview company logo"
                  ><Eye size={15} />Preview</button>
                  <button
                    type="button"
                    disabled={!companyLogoFile}
                    onClick={() => companyLogoFile && void downloadFile(companyLogoFile)}
                    aria-label="Download company logo"
                  ><Download size={15} />Download</button>
                </div>
              </div>
              <DetailField label="Industry" value={draftOrganization.industry} editing={editing} onChange={(value) => updateOrganization("industry", value)} />
              <DetailField label="Organization type" value={profileRegistration.organizationType} editing={editing && hasRegistration} onChange={(value) => updateRegistration("organizationType", value)} />
              <DetailField label="Organization size" value={profileRegistration.organizationSize ?? ""} editing={editing && hasRegistration} onChange={(value) => updateRegistration("organizationSize", value)} />
              <DetailField label="Plan" value={draftOrganization.plan} editing={editing} onChange={(value) => updateOrganization("plan", value)} />
              <DetailField label="Region" value={draftOrganization.region} editing={editing} onChange={(value) => updateOrganization("region", value)} />
              <DetailField label="Total users" value={String(draftOrganization.users)} />
              <DetailField label="Registration date" value={dateTimeLabel(draftOrganization.createdAt)} />
              {hasRegistration && <DetailField label="Registration request status" value={profileRegistration.registrationStatus} />}
              <DetailField label="Website" value={profileRegistration.website} editing={editing && hasRegistration} onChange={(value) => updateRegistration("website", value)} type="url" />
              <DetailField label="Business email" value={profileRegistration.officialEmail} editing={editing && hasRegistration} onChange={(value) => updateRegistration("officialEmail", value)} type="email" />
              <DetailField label="Contact number" value={profileRegistration.contactNumber} editing={editing && hasRegistration} onChange={(value) => updateRegistration("contactNumber", value)} type="tel" />
              <DetailField label="Registration number" value={profileRegistration.registrationNumber ?? ""} editing={editing && hasRegistration} onChange={(value) => updateRegistration("registrationNumber", value)} />
              <DetailField label="Tax identification number" value={profileRegistration.taxIdentificationNumber ?? ""} editing={editing && hasRegistration} onChange={(value) => updateRegistration("taxIdentificationNumber", value)} />
              <DetailField label="Organization description" value={profileRegistration.organizationDescription ?? ""} editing={editing && hasRegistration} onChange={(value) => updateRegistration("organizationDescription", value)} multiline wide />
            </div>
          </section>

          <section className="sa-application-section">
            <h3><UserRound size={16} />Founder &amp; Co-founders</h3>
            <div className="sa-application-info-grid">
              <DetailField label="Founder / owner name" value={draftOrganization.owner} editing={editing} onChange={(value) => updateOrganization("owner", value)} />
              <DetailField label="Founder / owner email" value={draftOrganization.email} editing={editing} onChange={(value) => updateOrganization("email", value)} type="email" />
              <DetailField label="Founder designation" value={profileRegistration.authorizedRepresentative.designation} editing={editing && hasRegistration} onChange={(value) => updateRepresentative("designation", value)} />
              <DetailField label="Founder contact number" value={profileRegistration.authorizedRepresentative.mobileNumber} editing={editing && hasRegistration} onChange={(value) => updateRepresentative("mobileNumber", value)} type="tel" />
            </div>
            <div className="sa-org-profile-subsection">
              <h4>Co-founder details</h4>
              {coFounders.length
                ? <div className="sa-application-info-grid">
                  {coFounders.map((coFounder, index) => (
                    <div className="sa-org-profile-contact" key={`${coFounder.email}-${index}`}>
                      <strong>Co-founder {index + 1}</strong>
                      <DetailField label="Name" value={coFounder.name} />
                      <DetailField label="Email" value={coFounder.email} />
                    </div>
                  ))}
                </div>
                : <p className="sa-org-profile-empty" role={coFounderLookup.error ? "alert" : "status"}>
                  {coFounderLookup.error
                    ?? (coFounderLookup.matchedOrganization
                      ? "No co-founders have been added to this organization yet."
                      : "No matching Organization Admin workspace data was found.")}
                </p>}
            </div>
          </section>

          <section className="sa-application-section">
            <h3><Users size={16} />Team Composition</h3>
            <div className="sa-org-profile-team-grid">
              <div><strong>{employees}</strong><span>Employees</span></div>
              <div><strong>{managers}</strong><span>Managers</span></div>
              <div><strong>{hrAdmins}</strong><span>HR Admins</span></div>
              <div><strong>{organizationAdmins}</strong><span>Organization Admins</span></div>
            </div>
            <p className="sa-org-profile-hint">Role counts are based on the organization&apos;s currently available demo user records.</p>
          </section>

          <section className="sa-application-section">
            <h3><MapPin size={16} />Registered Address</h3>
            <div className="sa-application-info-grid">
              <DetailField label="Address" value={profileRegistration.registeredAddress} editing={editing && hasRegistration} onChange={(value) => updateRegistration("registeredAddress", value)} wide />
              <DetailField label="City" value={profileRegistration.city} editing={editing && hasRegistration} onChange={(value) => updateRegistration("city", value)} />
              <DetailField label="State / Province" value={profileRegistration.state} editing={editing && hasRegistration} onChange={(value) => updateRegistration("state", value)} />
              <DetailField label="Country" value={profileRegistration.country} editing={editing && hasRegistration} onChange={(value) => updateRegistration("country", value)} />
              <DetailField label="Postal code" value={profileRegistration.postalCode} editing={editing && hasRegistration} onChange={(value) => updateRegistration("postalCode", value)} />
            </div>
          </section>

          <section className="sa-application-section">
            <div className="sa-application-section-heading">
              <h3><Globe2 size={16} />Branches</h3>
              <span>{branchList.length} {branchList.length === 1 ? "branch" : "branches"}</span>
            </div>
            {branchList.length
              ? <div className="sa-org-profile-branches">
                {branchList.map((branch, index) => (
                  <div className="sa-org-profile-branch" key={`${branch.branchName}-${index}`}>
                    <strong>{branch.branchName || `Branch ${index + 1}`}</strong>
                    <div className="sa-application-info-grid">
                      <DetailField label="Branch name" value={branch.branchName} editing={editing} onChange={(value) => updateBranch(index, "branchName", value)} />
                      <DetailField label="Address" value={branch.branchAddress} editing={editing} onChange={(value) => updateBranch(index, "branchAddress", value)} />
                      <DetailField label="City" value={branch.city} editing={editing} onChange={(value) => updateBranch(index, "city", value)} />
                      <DetailField label="State / Province" value={branch.state} editing={editing} onChange={(value) => updateBranch(index, "state", value)} />
                      <DetailField label="Country" value={branch.country} editing={editing} onChange={(value) => updateBranch(index, "country", value)} />
                      <DetailField label="Postal code" value={branch.postalCode} editing={editing} onChange={(value) => updateBranch(index, "postalCode", value)} />
                      <DetailField label="Contact number" value={branch.contactNumber} editing={editing} onChange={(value) => updateBranch(index, "contactNumber", value)} type="tel" />
                      <DetailField label="Email" value={branch.email} editing={editing} onChange={(value) => updateBranch(index, "email", value)} type="email" />
                    </div>
                  </div>
                ))}
              </div>
              : <p className="sa-org-profile-empty">No branch details are available.</p>}
          </section>

          <>
              <section className="sa-application-section">
                <h3><FileText size={16} />Uploaded Documents</h3>
                <div className="sa-application-document-grid">
                  {uploadedFiles.map((document, index) => (
                    <div className="sa-application-document" key={`${document.fieldName}-${index}`}>
                      <span className="sa-application-document-icon">
                        {document.fieldName === "companyLogo" ? <Building2 size={16} /> : <FileText size={16} />}
                      </span>
                      <div className="sa-application-document-copy">
                        <strong>{documentLabels[document.fieldName] ?? "Supporting document"}</strong>
                        <span>{document.placeholderOnly ? "Placeholder file — no verification document" : `${document.originalName} · ${documentType(document)}`}</span>
                        <small>Uploaded {documentUploadDate(document, profileRegistration.createdAt)} · {documentType(document)}</small>
                      </div>
                      <div className="sa-application-document-actions">
                        <button type="button" onClick={() => setPreviewFile(document)} aria-label={`Preview ${documentLabels[document.fieldName] ?? document.originalName}`}><Eye size={15} />Preview</button>
                        <button type="button" onClick={() => void downloadFile(document)} aria-label={`Download ${documentLabels[document.fieldName] ?? document.originalName}`}><Download size={15} />Download</button>
                      </div>
                    </div>
                  ))}
                  {!uploadedFiles.length && <p className="sa-org-profile-empty">No documents are attached.</p>}
                </div>
              </section>

              <section className="sa-application-section">
                <h3><ShieldCheck size={16} />Verification Checklist</h3>
                <VerificationSummary checklist={verificationChecklist} />
              </section>

              <section className="sa-application-section">
                <h3><Mail size={16} />Authorized Representative</h3>
                <div className="sa-application-info-grid">
                  <DetailField label="Full name" value={profileRegistration.authorizedRepresentative.fullName} editing={editing && hasRegistration} onChange={(value) => updateRepresentative("fullName", value)} />
                  <DetailField label="Designation" value={profileRegistration.authorizedRepresentative.designation} editing={editing && hasRegistration} onChange={(value) => updateRepresentative("designation", value)} />
                  <VerifiedDetailField
                    label="Official email"
                    value={profileRegistration.authorizedRepresentative.officialEmail}
                    verified={profileRegistration.authorizedRepresentative.emailVerified}
                    icon={<Mail size={14} />}
                    editing={editing && hasRegistration}
                    onChange={(value) => updateRepresentative("officialEmail", value)}
                    type="email"
                  />
                  <VerifiedDetailField
                    label="Mobile number"
                    value={profileRegistration.authorizedRepresentative.mobileNumber}
                    verified={profileRegistration.authorizedRepresentative.mobileVerified}
                    icon={<Phone size={14} />}
                    editing={editing && hasRegistration}
                    onChange={(value) => updateRepresentative("mobileNumber", value)}
                    type="tel"
                  />
                  <DetailField label="Relationship to organization" value={profileRegistration.representativeRelationship ?? ""} editing={editing && hasRegistration} onChange={(value) => updateRegistration("representativeRelationship", value)} />
                </div>
              </section>

              <section className="sa-application-section">
                <h3><ShieldCheck size={16} />Registration Declaration</h3>
                <DetailField
                  label="Applicant declaration"
                  value={profileRegistration.declarationAccepted === undefined ? "Not recorded" : profileRegistration.declarationAccepted ? "Accepted" : "Not accepted"}
                  wide
                />
              </section>

              <section className="sa-application-section">
                <h3><CalendarDays size={16} />Internal Review Notes</h3>
                {internalNotes.length
                  ? <div className="sa-org-profile-notes">
                    {internalNotes.map((note) => (
                      <article key={note.id}>
                        <strong>{note.adminName}</strong>
                        <p>{note.text}</p>
                        <time dateTime={note.createdAt}>{dateTimeLabel(note.createdAt)}</time>
                      </article>
                    ))}
                  </div>
                  : <p className="sa-org-profile-empty">No internal review notes.</p>}
              </section>
          </>
        </div>

        <footer className="sa-form-actions sa-org-details-actions">
          <button
            type="button"
            className="sa-secondary-button"
            onClick={() => setActionDialog("documents")}
          ><FileText size={15} />Request verification documents</button>
          <button
            type="button"
            className="sa-secondary-button"
            onClick={() => setActionDialog("note")}
          ><MessageSquare size={15} />Add internal note</button>
          <button
            type="button"
            className="sa-primary-button"
            onClick={() => setActionDialog("notification")}
          ><Bell size={15} />Send complaint / notification</button>
          <button
            type="button"
            className={`sa-secondary-button sa-org-lifecycle-button${organization.status === "Suspended" ? " is-activate" : " is-suspend"}`}
            onClick={() => setConfirmLifecycle(true)}
          >
            {organization.status === "Suspended" ? <Play size={15} /> : <Ban size={15} />}
            {organization.status === "Suspended" ? "Activate organization" : "Suspend organization"}
          </button>
        </footer>
        {confirmLifecycle && (
          <div className="sa-action-dialog-backdrop" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmLifecycle(false);
          }}>
            <section className="sa-action-dialog" role="alertdialog" aria-modal="true" aria-labelledby="sa-lifecycle-confirm-title">
              <header>
                <div>
                  <span className="sa-eyebrow">ORGANIZATION LIFECYCLE</span>
                  <h3 id="sa-lifecycle-confirm-title">{organization.status === "Suspended" ? "Activate organization?" : "Suspend organization?"}</h3>
                </div>
                <button className="sa-icon-button" onClick={() => setConfirmLifecycle(false)} aria-label="Close confirmation" type="button"><X size={16} /></button>
              </header>
              <div className="sa-action-confirm-content">
                <p>
                  {organization.status === "Suspended"
                    ? <>Activate <strong>{organization.name}</strong>? Organization access will be enabled again.</>
                    : <>Suspend <strong>{organization.name}</strong>? Organization users may lose access to their workspace.</>}
                </p>
              </div>
              <footer>
                <button className="sa-secondary-button sa-lifecycle-confirm-button" onClick={() => setConfirmLifecycle(false)} type="button">Cancel</button>
                <button
                  className={`${organization.status === "Suspended" ? "sa-primary-button" : "sa-danger-button"} sa-lifecycle-confirm-button`}
                  onClick={() => {
                    onToggleStatus(organization);
                    setConfirmLifecycle(false);
                  }}
                  type="button"
                >
                  {organization.status === "Suspended" ? "Activate" : "Suspend"}
                </button>
              </footer>
            </section>
          </div>
        )}
        {actionDialog && (
          <div className="sa-action-dialog-backdrop" role="presentation">
            <section
              className="sa-action-dialog sa-fixed-action-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sa-org-action-title"
            >
              <header>
                <div>
                  <span className="sa-eyebrow">ORGANIZATION ACTION</span>
                  <h3 id="sa-org-action-title">
                    {actionDialog === "documents"
                      ? "Request verification documents"
                      : actionDialog === "notification" ? "Send complaint / notification" : "Add internal note"}
                  </h3>
                </div>
                <button
                  type="button"
                  className="sa-icon-button"
                  onClick={() => setActionDialog(null)}
                  aria-label="Close organization action"
                ><X size={16} /></button>
              </header>
              {actionDialog === "documents" ? (
                <form onSubmit={submitDocumentRequest}>
                  <p>This request is recorded in the local Global Notifications demo history for {organization.name} admins; no live email or in-app alert is sent.</p>
                  <fieldset className="sa-missing-item-list">
                    <legend>Select the documents to request</legend>
                    {[
                      "Certificate of Incorporation / Registration",
                      "Tax Registration Document",
                      "Business Proof",
                      "Other Supporting Documents",
                    ].map((item) => (
                      <label key={item}>
                        <input
                          type="checkbox"
                          checked={selectedDocuments.includes(item)}
                          onChange={() => setSelectedDocuments((current) => current.includes(item)
                            ? current.filter((selected) => selected !== item)
                            : [...current, item])}
                        />
                        {item}
                      </label>
                    ))}
                  </fieldset>
                  <label className="sa-dialog-field">
                    <span>Additional instructions (optional)</span>
                    <textarea
                      value={documentRequestNote}
                      onChange={(event) => setDocumentRequestNote(event.target.value)}
                      rows={3}
                      placeholder="Add a due date or explain what needs to be verified."
                    />
                  </label>
                  <footer>
                    <button type="button" className="sa-secondary-button" onClick={() => setActionDialog(null)}>Cancel</button>
                    <button type="submit" className="sa-primary-button" disabled={!selectedDocuments.length}>
                      <Send size={14} />Send request
                    </button>
                  </footer>
                </form>
              ) : actionDialog === "notification" ? (
                <form onSubmit={submitOrganizationNotification}>
                  <p>This message is recorded in the local Global Notifications demo history for {organization.name} admins; no live email or in-app alert is sent.</p>
                  <div className="sa-form-grid">
                    <AdminSelect
                      name="notification-type"
                      value={notificationType}
                      options={[
                        { value: "Notification", label: "General notification" },
                        { value: "Complaint", label: "Complaint / concern" },
                      ]}
                      onChange={(value) => setNotificationType(value === "Complaint" ? "Complaint" : "Notification")}
                      ariaLabel="Message type"
                    />
                    <AdminSelect
                      name="notification-channel"
                      value={notificationChannel}
                      options={[
                        { value: "Both", label: "In-app and email" },
                        { value: "In-app", label: "In-app only" },
                        { value: "Email", label: "Email only" },
                      ]}
                      onChange={(value) => setNotificationChannel(
                        value === "Email" || value === "In-app" ? value : "Both",
                      )}
                      ariaLabel="Delivery channel"
                    />
                  </div>
                  <label className="sa-dialog-field">
                    <span>Subject</span>
                    <input
                      value={notificationTitle}
                      onChange={(event) => setNotificationTitle(event.target.value)}
                      required
                      maxLength={120}
                      placeholder={notificationType === "Complaint" ? "Describe the concern" : "Notification subject"}
                    />
                  </label>
                  <label className="sa-dialog-field">
                    <span>Message</span>
                    <textarea
                      value={notificationMessage}
                      onChange={(event) => setNotificationMessage(event.target.value)}
                      required
                      rows={4}
                      placeholder="Write the message for the organization admins."
                    />
                  </label>
                  <footer>
                    <button type="button" className="sa-secondary-button" onClick={() => setActionDialog(null)}>Cancel</button>
                    <button type="submit" className="sa-primary-button"><Send size={14} />Send message</button>
                  </footer>
                </form>
              ) : (
                <form onSubmit={submitInternalNote}>
                  <p>This note is private to Platform Admins and will not be sent to {organization.name}.</p>
                  <label className="sa-dialog-field">
                    <span>Internal note</span>
                    <textarea
                      value={internalNote}
                      onChange={(event) => setInternalNote(event.target.value)}
                      required
                      maxLength={2000}
                      rows={5}
                      placeholder="Record a private observation or follow-up for other admins."
                    />
                  </label>
                  <footer>
                    <button type="button" className="sa-secondary-button" onClick={() => setActionDialog(null)}>Cancel</button>
                    <button type="submit" className="sa-primary-button" disabled={!internalNote.trim()}>
                      <MessageSquare size={14} />Save note
                    </button>
                  </footer>
                </form>
              )}
            </section>
          </div>
        )}
        {previewFile && (
          <RegistrationDocumentPreviewModal
            key={`${previewFile.fieldName}-${previewFile.originalName}`}
            file={previewFile}
            organizationName={draftOrganization.name}
            registrationId={profileRegistration.registrationId}
            onClose={() => setPreviewFile(null)}
          />
        )}
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
