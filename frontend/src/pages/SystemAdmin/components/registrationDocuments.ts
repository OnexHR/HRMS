import type { RegistrationFile } from "../systemAdminData";
import { dateLabel } from "../utils";
import { systemAdminAuthHeaders, systemAdminApiUrl } from "../systemAdminApi";

export const documentLabels: Record<string, string> = {
  companyLogo: "Company Logo",
  registrationCertificate: "Certificate of Incorporation / Registration",
  gstCertificate: "Tax Registration Document",
  supportingDocuments: "Business Proof",
  additionalDocuments: "Other Supporting Documents",
};

export function documentUploadDate(file: RegistrationFile, fallback: string) {
  return dateLabel(file.uploadedAt ?? fallback);
}

export function documentType(file: RegistrationFile) {
  const extension = file.originalName.split(".").pop()?.toUpperCase() ?? "FILE";
  return file.placeholderOnly ? "Placeholder file" : extension;
}

export function downloadPlaceholderDocument(file: RegistrationFile) {
  const contents = [
    "ONEXHR FILE PREVIEW",
    "This file is a placeholder for interface preview only.",
    "It is not the original uploaded file.",
    `File name: ${file.originalName}`,
  ].join("\n");
  const url = URL.createObjectURL(new Blob([contents], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${file.fieldName}-placeholder.txt`;
  anchor.style.position = "fixed";
  anchor.style.left = "-10000px";
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => {
    anchor.remove();
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function fetchRegistrationFile(registrationId: string, file: RegistrationFile) {
  if (file.placeholderOnly) {
    throw new Error("The original uploaded file is unavailable for this demo placeholder.");
  }
  if (!registrationId) {
    throw new Error("A registration ID is required to retrieve this file.");
  }
  const response = await fetch(systemAdminApiUrl(
    `organization-requests/${encodeURIComponent(registrationId)}/documents/${encodeURIComponent(file.fieldName)}`,
  ), { headers: systemAdminAuthHeaders() });
  if (!response.ok) {
    throw new Error(`Could not retrieve ${documentLabels[file.fieldName] ?? "file"} (HTTP ${response.status}).`);
  }
  return response.blob();
}

export async function downloadRegistrationFile(registrationId: string, file: RegistrationFile) {
  if (file.placeholderOnly) {
    downloadPlaceholderDocument(file);
    return;
  }

  const url = URL.createObjectURL(await fetchRegistrationFile(registrationId, file));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.originalName;
  anchor.style.position = "fixed";
  anchor.style.left = "-10000px";
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => {
    anchor.remove();
    URL.revokeObjectURL(url);
  }, 1000);
}
