import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Building2, FileText, LoaderCircle, X } from "lucide-react";
import type { RegistrationFile } from "../systemAdminData";
import { documentLabels, fetchRegistrationFile } from "./registrationDocuments";

type Props = {
  file: RegistrationFile;
  organizationName: string;
  registrationId: string;
  onClose: () => void;
};

export default function RegistrationDocumentPreviewModal({
  file, organizationName, registrationId, onClose,
}: Props) {
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!file.placeholderOnly);

  useEffect(() => {
    if (file.placeholderOnly) return;

    let cancelled = false;
    let objectUrl: string | null = null;
    fetchRegistrationFile(registrationId, file)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreview({ url: objectUrl, type: blob.type || file.mimeType || "" });
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not load this uploaded file.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, registrationId]);

  const previewType = preview?.type.toLowerCase() ?? "";
  const isImage = previewType.startsWith("image/")
    || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.originalName);
  const isPdf = previewType === "application/pdf"
    || file.originalName.toLowerCase().endsWith(".pdf");

  return createPortal(
    <div className="sa-document-preview-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="sa-document-preview" role="dialog" aria-modal="true" aria-labelledby="sa-document-preview-title">
        <header className="sa-document-preview-head">
          <div>
            <span className="sa-eyebrow">DOCUMENT PREVIEW</span>
            <h3 id="sa-document-preview-title">{documentLabels[file.fieldName] ?? "Supporting document"}</h3>
          </div>
          <button className="sa-icon-button" onClick={onClose} aria-label="Close preview" type="button"><X size={16} /></button>
        </header>
        <div className="sa-document-preview-content">
          {file.placeholderOnly ? (
            <div className="sa-document-preview-message">
              {file.fieldName === "companyLogo" ? <Building2 size={42} /> : <FileText size={42} />}
              <strong>{file.originalName}</strong>
              <span>{organizationName} · {registrationId}</span>
              <p>This is a demo placeholder. The original uploaded file is not available to preview.</p>
            </div>
          ) : loading ? (
            <div className="sa-document-preview-message"><LoaderCircle size={28} className="sa-spin" />Loading uploaded file…</div>
          ) : error ? (
            <p className="sa-document-preview-message sa-document-preview-error" role="alert">{error}</p>
          ) : preview && isImage ? (
            <img className="sa-document-preview-image" src={preview.url} alt={`${organizationName} ${documentLabels[file.fieldName] ?? "document"}`} />
          ) : preview && isPdf ? (
            <iframe className="sa-document-preview-frame" src={preview.url} title={`${documentLabels[file.fieldName] ?? "Document"} for ${organizationName}`} />
          ) : (
            <p className="sa-document-preview-message">Preview is not supported for this file type. Use Download to save the uploaded file.</p>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}
