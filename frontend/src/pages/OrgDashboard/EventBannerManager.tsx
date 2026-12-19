import React from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  CalendarClock,
  Clock3,
  Eye,
  Heart,
  ImagePlus,
  Megaphone,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Card, CardTitle } from "../ManagerDashboard/ui";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import ConfirmationModal from "../../components/ConfirmationModal";
import {
  Modal,
  ModalButtons,
  TextAreaField,
  TextField,
} from "./Layout";
import TimeSelectField from "../../components/TimeSelectField";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import {
  EVENT_BANNERS_UPDATED_EVENT,
  getEventBannerUserKey,
  readEventBanners,
  writeEventBanners,
  type EventBanner,
} from "../../lib/eventBannerStorage";
import { newId } from "./data";
import { showGlobalToast } from "../../components/toastEvents";

type BannerDraft = {
  title: string;
  description: string;
  link: string;
  audience: string;
  expiresDate: string;
  expiresTime: string;
  imageDataUrl: string;
  fileName: string;
};

const MAX_IMAGE_SIZE = 1_500_000;

const localDateTimeValue = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

const isSafeEventLink = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const blankDraft = (): BannerDraft => {
  const defaultExpiry = localDateTimeValue(new Date(Date.now() + 24 * 60 * 60 * 1000));
  return {
    title: "",
    description: "",
    link: "",
    audience: "All Audiences",
    expiresDate: defaultExpiry.slice(0, 10),
    expiresTime: defaultExpiry.slice(11, 16),
    imageDataUrl: "",
    fileName: "",
  };
};

const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected file is not a valid image."));
    };
    reader.readAsDataURL(file);
  });

const formatDate = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

const statusClass = {
  Live: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Expired: "bg-slate-100 text-slate-600 ring-slate-200",
  Replaced: "bg-amber-50 text-amber-700 ring-amber-200",
  Removed: "bg-rose-50 text-rose-700 ring-rose-200",
};

function bannerStatus(banner: EventBanner, now: number): keyof typeof statusClass {
  if (banner.deletedAt) return "Removed";
  if (banner.supersededAt) return "Replaced";
  return Date.parse(banner.expiresAt) > now ? "Live" : "Expired";
}

function readOrganizationBanners() {
  return readEventBanners().filter((banner) => banner.source !== "system-admin");
}

const EventBannerManager: React.FC<{ createdBy: string }> = ({ createdBy }) => {
  const [banners, setBanners] = React.useState<EventBanner[]>(readOrganizationBanners);
  const [formOpen, setFormOpen] = React.useState(false);
  const [form, setForm] = React.useState<BannerDraft>(blankDraft);
  const [editingBanner, setEditingBanner] = React.useState<EventBanner | null>(null);
  const [viewingBanner, setViewingBanner] = React.useState<EventBanner | null>(null);
  const [previewDetailsOpen, setPreviewDetailsOpen] = React.useState(false);
  const [previewLikeError, setPreviewLikeError] = React.useState("");
  const [bannerToDelete, setBannerToDelete] = React.useState<EventBanner | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [actionError, setActionError] = React.useState("");
  const [now, setNow] = React.useState(() => Date.now());
  const [historySearch, setHistorySearch] = React.useState("");
  const [audienceFilter, setAudienceFilter] = React.useState("__all__");
  const formRef = React.useRef<HTMLFormElement>(null);
  const userKey = React.useMemo(() => getEventBannerUserKey(), []);

  React.useEffect(() => {
    if (!viewingBanner) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (previewDetailsOpen) setPreviewDetailsOpen(false);
      else setViewingBanner(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewDetailsOpen, viewingBanner]);

  React.useEffect(() => {
    const refresh = () => {
      setBanners(readOrganizationBanners());
      setNow(Date.now());
    };
    refresh();
    window.addEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    const refreshTimer = window.setInterval(refresh, 60_000);
    const clockTimer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      window.removeEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  React.useEffect(() => {
    if (!successMessage) return;
    showGlobalToast(successMessage, "success");
    const timer = window.setTimeout(() => {
      setSuccessMessage("");
      setUploading(false);
      setForm(blankDraft());
      setEditingBanner(null);
      setError("");
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const liveBannerCount = banners.filter(
    (banner) => !banner.supersededAt && !banner.deletedAt && Date.parse(banner.expiresAt) > now,
  ).length;
  const history = [...banners]
    .filter((banner) => {
      const query = historySearch.trim().toLowerCase();
      const matchesSearch =
        !query || `${banner.title} ${banner.description ?? ""}`.toLowerCase().includes(query);
      const matchesAudience =
        audienceFilter === "__all__" || (banner.audience ?? "All audiences") === audienceFilter;
      return matchesSearch && matchesAudience;
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const originalExpiry = editingBanner
    ? localDateTimeValue(new Date(editingBanner.expiresAt))
    : "";
  const hasEditChanges = Boolean(
    editingBanner &&
      (form.title !== editingBanner.title ||
        form.description !== editingBanner.description ||
        form.link !== (editingBanner.link ?? "") ||
        form.audience !== (editingBanner.audience ?? "All audiences") ||
        form.expiresDate !== originalExpiry.slice(0, 10) ||
        form.expiresTime !== originalExpiry.slice(11, 16) ||
        form.imageDataUrl !== editingBanner.imageDataUrl),
  );

  const selectImage = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("The image must be 1.5 MB or smaller.");
      return;
    }
    try {
      const imageDataUrl = await readImage(file);
      setForm((current) => ({ ...current, imageDataUrl, fileName: file.name }));
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Could not read the image.");
    }
  };

  const saveBanner = (submitEvent: React.FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    setError("");
    if (editingBanner && !hasEditChanges) return;
    const title = form.title.trim();
    const link = form.link.trim();
    const expiresAt = new Date(`${form.expiresDate}T${form.expiresTime}:00`);
    if (!title) {
      setError("Enter a banner title.");
      return;
    }
    if (!form.imageDataUrl) {
      setError("Upload an image for the banner.");
      return;
    }
    if (link && !isSafeEventLink(link)) {
      setError("Enter a valid http:// or https:// link, or leave it blank.");
      return;
    }
    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      setError("Choose an expiry time in the future.");
      return;
    }

    const updatedAt = new Date().toISOString();
    const currentBanners = readEventBanners();
    const banner: EventBanner = editingBanner
      ? {
          ...editingBanner,
          title,
          description: form.description.trim(),
          imageDataUrl: form.imageDataUrl,
          link: link || undefined,
          audience: form.audience,
          expiresAt: expiresAt.toISOString(),
          createdBy,
          createdByUserKey: getEventBannerUserKey(),
          source: "organization",
          deletedAt: undefined,
          supersededAt: undefined,
          likedBy: editingBanner.likedBy ?? [],
        }
      : {
          id: newId("BN"),
          title,
          description: form.description.trim(),
          imageDataUrl: form.imageDataUrl,
          link: link || undefined,
          audience: form.audience,
          expiresAt: expiresAt.toISOString(),
          createdAt: updatedAt,
          createdBy,
          createdByUserKey: getEventBannerUserKey(),
          source: "organization",
          likedBy: [],
        };
    const nextBanners = editingBanner
      ? currentBanners.map((item) => item.id === editingBanner.id ? banner : item)
      : [banner, ...currentBanners];
    try {
      writeEventBanners(nextBanners);
      setUploading(true);
      setSuccessMessage(editingBanner ? "Event banner updated" : "Event banner uploaded");
      setFormOpen(false);
    } catch (saveError) {
      console.error("Could not save the event banner in this browser.", saveError);
      setError("The banner could not be saved. Try a smaller image or free up browser storage.");
    }
  };

  const openNewBanner = () => {
    setEditingBanner(null);
    setForm(blankDraft());
    setError("");
    setFormOpen(true);
  };

  const openEditBanner = (banner: EventBanner) => {
    const expiry = localDateTimeValue(new Date(banner.expiresAt));
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      description: banner.description,
      link: banner.link ?? "",
      audience: banner.audience ?? "All audiences",
      expiresDate: expiry.slice(0, 10),
      expiresTime: expiry.slice(11, 16),
      imageDataUrl: banner.imageDataUrl,
      fileName: "Current image — upload to replace",
    });
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingBanner(null);
    setForm(blankDraft());
    setError("");
  };

  const openBannerPreview = (banner: EventBanner) => {
    setViewingBanner(banner);
    setPreviewDetailsOpen(false);
    setPreviewLikeError("");
  };

  const togglePreviewLike = () => {
    if (!viewingBanner) return;
    const likedBy = viewingBanner.likedBy ?? [];
    const nextLikedBy = likedBy.includes(userKey)
      ? likedBy.filter((user) => user !== userKey)
      : [...likedBy, userKey];
    const updatedBanner = { ...viewingBanner, likedBy: nextLikedBy };
    try {
      writeEventBanners(
        readEventBanners().map((banner) =>
          banner.id === viewingBanner.id ? updatedBanner : banner,
        ),
      );
      setViewingBanner(updatedBanner);
      setPreviewLikeError("");
    } catch (likeError) {
      console.error("Could not save the event banner reaction.", likeError);
      setPreviewLikeError("We couldn't save your reaction. Please try again.");
    }
  };

  const removeBanner = () => {
    if (!bannerToDelete) return;
    const deletedAt = new Date().toISOString();
    try {
      writeEventBanners(
        readEventBanners().map((banner) =>
          banner.id === bannerToDelete.id ? { ...banner, deletedAt } : banner,
        ),
      );
      setBannerToDelete(null);
      setActionError("");
    } catch (removeError) {
      console.error("Could not remove the event banner.", removeError);
      setActionError("The banner could not be removed. Please try again.");
    }
  };

  return (
    <>
      <div className="space-y-5">
        <Card className="flex min-h-[260px] flex-col">
          <CardTitle icon={Megaphone} title="Event Banner" />
          <p className="mt-2 text-[12px] leading-5 text-[#617492]">
            Upload a banner that appears after sign-in. Each person can dismiss it until the next login or expiry.
            {liveBannerCount > 0 && ` ${liveBannerCount} live banner${liveBannerCount === 1 ? "" : "s"} in history below.`}
          </p>
          <div className="mt-4 flex min-h-32 flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 px-4 py-5 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-blue-700 shadow-sm">
              <ImagePlus size={20} />
            </span>
            <p className="mt-2 text-sm font-bold text-[#14226B]">Ready for a new event banner</p>
            <p className="mt-1 text-[11px] text-slate-500">Your upload form clears after publishing.</p>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={openNewBanner}
            className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-[13px] font-bold text-white shadow-md shadow-blue-200 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={16} /> Upload Event Banner
          </button>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle icon={CalendarClock} title="Banner History" />
            <div className="flex items-center gap-2">
              <StyledSelect
                ariaLabel="Filter by audience"
                value={audienceFilter}
                options={[
                  { value: "__all__", label: "All Audiences" },
                  { value: "Organization Admins", label: "Organization Admins" },
                  { value: "HR Admins", label: "HR Admins" },
                  { value: "Managers", label: "Managers" },
                  { value: "Employees", label: "Employees" },
                ]}
                onChange={setAudienceFilter}
                triggerClassName="!h-9 !w-[185px] !rounded-lg !border-slate-200 !bg-white !px-3 !py-2 !pr-8 !text-xs !font-semibold !text-[#52658F] !shadow-none"
                menuWidth={220}
                maxMenuHeight={260}
              />
              <label className="org-banner-history-search flex h-9 w-[190px] items-center gap-2 rounded-lg bg-white px-3 text-[#52658F]">
                <Search size={15} className="text-[#2459A6]" />
                <input
                  value={historySearch}
                  onChange={(event) => setHistorySearch(event.target.value)}
                  placeholder="Search banner history..."
                  className="min-w-0 flex-1 bg-transparent text-[12px] outline-none"
                />
              </label>
            </div>
          </div>
          {actionError && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{actionError}</p>}
          <div className="mt-4 overflow-x-auto rounded-xl border border-[#DCE6F7] bg-white">
            <div className="min-w-[780px]">
              <div className="bg-gradient-to-r from-[#E6EEFF] via-[#F1F5FF] to-[#E6EEFF] pr-2">
                <table className="w-full table-fixed text-left">
                  <colgroup>
                    <col className="w-[22%]" />
                    <col className="w-[15%]" />
                    <col className="w-[17%]" />
                    <col className="w-[12%]" />
                    <col className="w-[14%]" />
                    <col className="w-[10%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <thead>
                    <tr className="h-14 align-middle text-[15px] font-extrabold uppercase tracking-wide text-[#14226B]">
                      <th className="relative -left-4 border-b border-[#C9D8F7] px-3 py-3 text-center">Banner</th>
                      <th className="relative -left-[25px] border-b border-[#C9D8F7] px-3 py-3 text-center">Title</th>
                      <th className="relative left-[17px] border-b border-[#C9D8F7] px-3 py-3 text-center">Expires</th>
                      <th className="relative left-[8px] border-b border-[#C9D8F7] px-3 py-3 text-center">Status</th>
                      <th className="relative -left-[21px] border-b border-[#C9D8F7] px-2 py-3 text-center">Audience</th>
                      <th className="relative -left-[30px] border-b border-[#C9D8F7] px-2 py-3 text-center">Likes</th>
                      <th className="relative -left-[15px] border-b border-[#C9D8F7] px-2 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                </table>
              </div>
              <div className="org-table-scroll org-banner-history-scroll max-h-[336px] overflow-y-auto">
                <table className="w-full table-fixed text-left">
                  <colgroup>
                    <col className="w-[22%]" />
                    <col className="w-[15%]" />
                    <col className="w-[17%]" />
                    <col className="w-[12%]" />
                    <col className="w-[14%]" />
                    <col className="w-[10%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <tbody>
                    {history.map((banner) => {
                      const status = bannerStatus(banner, now);
                      const actionsEnabled = status === "Live";
                      return (
                        <tr key={banner.id} className="h-14 border-b border-[#EAF0F8] last:border-0 align-middle">
                          <td className="px-3 py-3 align-middle text-center">
                            <div className="flex min-w-0 items-center justify-center gap-2">
                              <img src={banner.imageDataUrl} alt="" className="h-9 w-12 shrink-0 rounded-md object-cover" />
                            </div>
                          </td>
                          <td className="relative -left-[25px] h-14 px-3 py-3 align-middle text-center text-[16px] font-semibold text-[#10284A]" title={banner.title}>{banner.title}</td>
                          <td className="relative -left-[15px] h-14 px-3 py-3 align-middle text-center text-[14px] text-slate-500">{formatDate(banner.expiresAt)}</td>
                          <td className="relative -left-[18px] px-3 py-3 align-middle text-center">
                            <span className={`inline-flex rounded-full px-2 py-1 text-[13px] font-bold ring-1 ${statusClass[status]}`}>
                              {status}
                            </span>
                          </td>
                          <td className="relative -left-[21px] px-2 py-3 align-middle text-center text-[14px] font-semibold text-[#52658F]">
                            {banner.audience ?? "All audiences"}
                          </td>
                          <td className="relative -left-[30px] px-2 py-3 align-middle text-center">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                              <Heart size={13} className={banner.likedBy?.length ? "fill-current" : ""} />
                              {banner.likedBy?.length ?? 0}
                            </span>
                          </td>
                          <td className="px-2 py-3 align-middle">
                            <div className="relative -left-[18px] flex items-center justify-center gap-1">
                              <button
                                type="button"
                                aria-label={`View ${banner.title}`}
                                title="View banner"
                                onClick={() => openBannerPreview(banner)}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${banner.title}`}
                                title={actionsEnabled ? "Edit banner" : "Only live banners can be edited"}
                                disabled={!actionsEnabled}
                                onClick={() => openEditBanner(banner)}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:enabled:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${banner.title}`}
                                title={actionsEnabled ? "Delete banner" : "Only live banners can be deleted"}
                                disabled={!actionsEnabled}
                                onClick={() => setBannerToDelete(banner)}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-rose-100 bg-white text-rose-600 transition hover:enabled:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {history.length === 0 && (
                      <tr>
                        <td colSpan={7} className="h-20 text-center text-xs text-slate-500">
                          {historySearch || audienceFilter !== "__all__"
                            ? "No banners match your filters."
                            : "Uploaded banners will appear here."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {formOpen && (
        <Modal
          title={editingBanner ? "Edit Event Banner" : "Upload Event Banner"}
          icon={ImagePlus}
          onClose={closeForm}
          wide
          footer={
            uploading ? (
              <>
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled
                  className="h-10 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-sm font-semibold text-white opacity-60"
                >
                  Uploaded
                </button>
              </>
            ) : editingBanner ? (
              <>
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!hasEditChanges}
                  onClick={() => formRef.current?.requestSubmit()}
                  className="h-10 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:enabled:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save Changes
                </button>
              </>
            ) : (
              <ModalButtons
                onCancel={closeForm}
                onSubmit={() => formRef.current?.requestSubmit()}
                submitLabel="Publish Banner"
              />
            )
          }
        >
          <form ref={formRef} onSubmit={saveBanner} className="space-y-4">
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
            <fieldset disabled={uploading} className="min-w-0 space-y-4 disabled:opacity-70">
              <TextField
                label="Banner title"
                value={form.title}
                onChange={(title) => setForm((current) => ({ ...current, title }))}
                placeholder="e.g. Annual company gathering"
              />
              <div className="space-y-2">
                <TextAreaField
                  label="Details"
                  value={form.description}
                  onChange={(description) => setForm((current) => ({ ...current, description }))}
                  placeholder="Add the event details people should know"
                  rows={3}
                />
                <TextField
                  label="Event link (optional)"
                  type="url"
                  value={form.link}
                  onChange={(link) => setForm((current) => ({ ...current, link }))}
                  placeholder="https://example.com/event"
                />
              </div>
              <div className="org-banner-audience-field">
                <span className="block text-[12px] font-semibold text-[#4B5F7D]">Target audience</span>
                <StyledSelect
                  ariaLabel="Target audience"
                  value={form.audience}
                  options={[
                    { value: "All audiences", label: "All audiences" },
                    { value: "Organization Admins", label: "Organization Admins" },
                    { value: "HR Admins", label: "HR Admins" },
                    { value: "Managers", label: "Managers" },
                    { value: "Employees", label: "Employees" },
                  ]}
                  onChange={(audience) => setForm((current) => ({ ...current, audience }))}
                  triggerClassName="mt-1.5 !h-10 !w-full !rounded-lg !border-slate-200 !px-3 !py-2 !pr-8 !text-xs !font-medium !shadow-none"
                  menuWidth={320}
                  maxMenuHeight={280}
                />
              </div>
              <label className="block text-[12px] font-semibold text-[#4B5F7D]">
                Banner image
                <span className="mt-1 block text-[11px] font-normal text-slate-500">
                  Recommended dimensions: 1800 x 600 px (3:1). Maximum file size: 1.5 MB.
                </span>
                <span className="mt-1.5 flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-[#DCE6F7] bg-white px-3 py-2.5 text-[13px] text-[#10284A] transition hover:border-blue-300">
                  <Upload size={16} className="shrink-0 text-blue-600" />
                  <span className="min-w-0 flex-1 truncate">{form.fileName || "Choose JPG, PNG, or WEBP (max 1.5 MB)"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      void selectImage(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </span>
              </label>
              {form.imageDataUrl && (
                <img src={form.imageDataUrl} alt="Banner preview" className="max-h-48 w-full rounded-xl border border-blue-100 bg-slate-50 object-contain" />
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[12px] font-semibold text-[#4B5F7D]">
                  Expiry date *
                  <div className="mt-1.5">
                    <LeaveDatePicker
                      value={form.expiresDate}
                      min={localDateTimeValue(new Date()).slice(0, 10)}
                      onChange={(expiresDate) => setForm((current) => ({ ...current, expiresDate }))}
                      label="Banner expiry date"
                      triggerClassName="!h-10 !rounded-lg !border-slate-200 !px-3 !py-2 !text-xs !font-medium !shadow-none"
                    />
                  </div>
                </label>
                <TimeSelectField
                  label="Expiry time *"
                  value={form.expiresTime}
                  onChange={(expiresTime) => setForm((current) => ({ ...current, expiresTime }))}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Choose when this event banner expires. It appears on each login until it expires or is dismissed for that login.
              </p>
            </fieldset>
          </form>
        </Modal>
      )}
      {viewingBanner && (
        <div
          className={`fixed inset-0 z-[120] grid place-items-center overflow-y-auto p-4 ${previewDetailsOpen ? "bg-transparent" : "bg-[#071533]/65 backdrop-blur-sm"}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewingBanner(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Event banner preview"
            onMouseDown={(event) => event.stopPropagation()}
            className="relative my-auto w-fit max-w-[94vw] overflow-hidden rounded-2xl bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]"
          >
            <header className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-4 py-3 text-white sm:px-5">
              <p className="min-w-0 truncate text-sm font-bold">
                Posted by {viewingBanner.createdBy || "Org Admin"}
              </p>
              <button
                type="button"
                aria-label="Close announcement banner preview"
                onClick={() => setViewingBanner(null)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
              >
                <X size={19} />
              </button>
            </header>
            <img
              src={viewingBanner.imageDataUrl}
              alt={viewingBanner.title}
              className="block h-auto max-h-[72vh] max-w-[94vw] w-auto object-contain"
            />
            {previewLikeError && (
              <p role="alert" className="absolute bottom-14 right-3 z-10 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-rose-600 shadow-md">
                {previewLikeError}
              </p>
            )}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
              <button
                type="button"
                aria-expanded={previewDetailsOpen}
                aria-controls="event-banner-preview-details"
                onClick={() => setPreviewDetailsOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
              >
                View details <ArrowUpRight size={14} />
              </button>
              <button
                type="button"
                aria-label={viewingBanner.likedBy?.includes(userKey) ? "Remove love reaction" : "Love this event banner"}
                aria-pressed={viewingBanner.likedBy?.includes(userKey) ?? false}
                onClick={togglePreviewLike}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold shadow-sm transition ${
                  viewingBanner.likedBy?.includes(userKey)
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                }`}
              >
                <Heart size={15} className={viewingBanner.likedBy?.includes(userKey) ? "fill-current" : ""} />
                {viewingBanner.likedBy?.length ?? 0}
              </button>
            </div>
            {previewDetailsOpen && createPortal(
              <div
                className="fixed inset-0 z-[130] grid place-items-center overflow-y-auto bg-[#071533]/65 p-4 backdrop-blur-md"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setPreviewDetailsOpen(false);
                }}
              >
                <section
                  id="event-banner-preview-details"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="event-banner-preview-title"
                  onMouseDown={(event) => event.stopPropagation()}
                  className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]"
                >
                  <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-4 text-white sm:px-7">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                        <CalendarClock size={19} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">Event details</p>
                        <h2 id="event-banner-preview-title" className="mt-0.5 truncate text-lg font-extrabold tracking-tight !text-white sm:text-xl">
                          {viewingBanner.title}
                        </h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Close event details"
                      onClick={() => setPreviewDetailsOpen(false)}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                    >
                      <X size={18} />
                    </button>
                  </header>
                  <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-700">
                        Organization event
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock3 size={14} />
                        Until {formatDate(viewingBanner.expiresAt)}
                      </span>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-white p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#617492]">Details</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {viewingBanner.description || "No details provided."}
                      </p>
                    </div>
                    {viewingBanner.link && isSafeEventLink(viewingBanner.link) && (
                      <div className="rounded-2xl border border-blue-100 bg-white p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-[#617492]">Event link</p>
                        <a
                          href={viewingBanner.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-2 break-all text-sm font-semibold text-blue-700 underline decoration-blue-200 underline-offset-4 hover:text-blue-900"
                        >
                          Open event link <ArrowUpRight size={15} />
                        </a>
                      </div>
                    )}
                    <p className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <CalendarClock size={14} />
                      Posted by {viewingBanner.createdBy}
                    </p>
                  </div>
                </section>
              </div>,
              document.body,
            )}
          </section>
        </div>
      )}
      {bannerToDelete && (
        <ConfirmationModal
          eyebrow="Banner confirmation"
          subtitle="Remove announcement banner"
          message={<>Remove “{bannerToDelete.title}” from the active announcement banners? It will remain in banner history.</>}
          confirmLabel="Remove banner"
          icon={Trash2}
          danger
          onCancel={() => setBannerToDelete(null)}
          onConfirm={removeBanner}
        />
      )}
    </>
  );
};

export default EventBannerManager;