import React from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, CalendarClock, Clock3, Heart, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { readSessionIdentity } from "../lib/sessionIdentity";
import {
  dismissEventBanner,
  EVENT_BANNERS_UPDATED_EVENT,
  getEventBannerUserKey,
  readDismissedEventBanners,
  readEventBanners,
  writeEventBanners,
  type EventBanner,
} from "../lib/eventBannerStorage";

const bannerPriority = (banner: EventBanner) =>
  banner.source === "system-admin" ? 0 : 1;

const formatExpiry = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

const safeEventLink = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
};

const EventBannerOverlay: React.FC = () => {
  const { pathname } = useLocation();
  const [banner, setBanner] = React.useState<EventBanner | null>(null);
  const [dismissFailure, setDismissFailure] = React.useState<{
    bannerId: string;
    message: string;
  } | null>(null);
  const [detailsBannerId, setDetailsBannerId] = React.useState<string | null>(null);
  const [reactionFailure, setReactionFailure] = React.useState<{
    bannerId: string;
    message: string;
  } | null>(null);
  const userKey = getEventBannerUserKey();
  const identity = readSessionIdentity();
  const role = identity.sourceRole || identity.role || "";
  const isSignedIn =
    pathname !== "/" &&
    Boolean(
      window.localStorage.getItem("employeeToken") ||
        window.localStorage.getItem("token") ||
        window.sessionStorage.getItem("hrms.demo.accessToken"),
    );

  React.useEffect(() => {
    const refresh = () => {
      if (!isSignedIn) {
        setBanner(null);
        return;
      }

      const dismissed = new Set(readDismissedEventBanners(userKey));
      const activeBanner = readEventBanners()
        .filter(
          (item) =>
            !item.demo &&
            !item.supersededAt &&
            !item.deletedAt &&
            isBannerForRole(item.audience, role) &&
            Date.parse(item.expiresAt) > Date.now() &&
            !dismissed.has(item.id),
        )
        .sort(
          (a, b) =>
            bannerPriority(a) - bannerPriority(b) ||
            Date.parse(b.createdAt) - Date.parse(a.createdAt),
        )[0];
      setBanner(activeBanner ?? null);
    };

    refresh();
    window.addEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [isSignedIn, role, userKey]);

  React.useEffect(() => {
    if (!banner) return;
    const timeout = window.setTimeout(
      () => window.dispatchEvent(new Event(EVENT_BANNERS_UPDATED_EVENT)),
      Math.max(0, Date.parse(banner.expiresAt) - Date.now()) + 25,
    );
    return () => window.clearTimeout(timeout);
  }, [banner]);

  React.useEffect(() => {
    if (!banner) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [banner]);

  const dismiss = () => {
    if (!banner) return;
    try {
      dismissEventBanner(userKey, banner.id);
      setDismissFailure(null);
      setBanner(null);
      window.dispatchEvent(new Event(EVENT_BANNERS_UPDATED_EVENT));
    } catch (error) {
      console.error("Could not save the announcement banner dismissal.", error);
      setDismissFailure({
        bannerId: banner.id,
        message: "We couldn't save this dismissal. Please try again.",
      });
    }
  };

  const toggleLike = () => {
    if (!banner || banner.source === "system-admin") return;
    const currentLikes = banner.likedBy ?? [];
    const likedBy = currentLikes.includes(userKey)
      ? currentLikes.filter((user) => user !== userKey)
      : [...currentLikes, userKey];
    try {
      writeEventBanners(
        readEventBanners().map((item) =>
          item.id === banner.id ? { ...item, likedBy } : item,
        ),
      );
      setReactionFailure(null);
    } catch (error) {
      console.error("Could not save the event banner reaction.", error);
      setReactionFailure({
        bannerId: banner.id,
        message: "We couldn't save your reaction. Please try again.",
      });
    }
  };

  if (!banner) return null;
  const dismissError =
    dismissFailure?.bannerId === banner.id ? dismissFailure.message : "";
  const reactionError =
    reactionFailure?.bannerId === banner.id ? reactionFailure.message : "";
  const isOrgEventBanner = banner.source !== "system-admin";
  const showDetails = detailsBannerId === banner.id;
  const liked = Boolean(banner.likedBy?.includes(userKey));
  const eventLink = banner.link ? safeEventLink(banner.link) : null;
  const sender = banner.createdBy.trim() ||
    (banner.source === "system-admin" ? "System Admin" : "Org Admin");

  return createPortal(
    <div className={`fixed inset-0 z-[120] grid place-items-center overflow-y-auto p-4 ${showDetails ? "bg-transparent" : "bg-[#071533]/65 backdrop-blur-sm"}`}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Announcement banner"
        className="relative my-auto w-fit max-w-[94vw] overflow-hidden rounded-2xl bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.65)]"
      >
        <header className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-4 py-3 text-white sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-blue-100">
              Announcement
            </span>
            <p className="min-w-0 truncate text-sm font-bold">
              Posted by {sender}
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss announcement banner"
            onClick={dismiss}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
          >
            <X size={19} />
          </button>
        </header>
        <img
          src={banner.imageDataUrl}
          alt={banner.title}
          className="block h-auto max-h-[72vh] max-w-[94vw] w-auto object-contain"
        />
        {dismissError && (
          <p role="alert" className="absolute bottom-3 left-3 z-10 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-rose-600 shadow-md">
            {dismissError}
          </p>
        )}
        {isOrgEventBanner && (
          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
            {reactionError && (
              <p role="alert" className="absolute bottom-full right-0 mb-2 max-w-[90vw] rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-rose-600 shadow-md">
                {reactionError}
              </p>
            )}
            <button
              type="button"
              aria-expanded={showDetails}
              aria-controls="event-banner-details"
              onClick={() => setDetailsBannerId(banner.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
            >
              View details <ArrowUpRight size={14} />
            </button>
            <button
              type="button"
              aria-label={liked ? "Remove love reaction" : "Love this event banner"}
              aria-pressed={liked}
              onClick={toggleLike}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold shadow-sm transition ${
                liked
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              <Heart size={15} className={liked ? "fill-current" : ""} />
              {banner.likedBy?.length ?? 0}
            </button>
          </div>
        )}
        {showDetails && isOrgEventBanner && createPortal(
          <div
            className="fixed inset-0 z-[130] grid place-items-center overflow-y-auto bg-[#071533]/65 p-4 backdrop-blur-md"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setDetailsBannerId(null);
            }}
          >
            <section
              id="event-banner-details"
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-banner-title"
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
                    <h2 id="event-banner-title" className="mt-0.5 truncate text-lg font-extrabold tracking-tight !text-white sm:text-xl">
                      {banner.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close event details"
                  onClick={() => setDetailsBannerId(null)}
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
                    Until {formatExpiry(banner.expiresAt)}
                  </span>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#617492]">Details</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {banner.description || "No details provided."}
                  </p>
                </div>
                {eventLink && (
                  <div className="rounded-2xl border border-blue-100 bg-white p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#617492]">Event link</p>
                    <a
                      href={eventLink}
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
                  Posted by {sender}
                </p>
              </div>
            </section>
          </div>,
          document.body,
        )}
      </section>
    </div>,
    document.body,
  );
};

function isBannerForRole(audience: string | undefined, role: string): boolean {
  if (!audience || audience.toLowerCase() === "all users") return true;
  const target = audience.toLowerCase().replace(/[^a-z]/g, "");
  const normalizedRole = role.toLowerCase().replace(/[^a-z]/g, "");
  if (["hradmins", "hradmin", "hradministrator"].includes(target)) {
    return ["admin", "hradmin", "hradministrator"].includes(normalizedRole);
  }
  if (["orgadmins", "orgadmin", "organizationadmin", "organizationadmins"].includes(target)) {
    return ["organization", "orgadmin", "organizationadmin", "founder"].includes(normalizedRole);
  }
  if (["managers", "manager"].includes(target)) return normalizedRole === "manager";
  if (["employees", "employee"].includes(target)) return ["employee", "emp"].includes(normalizedRole);
  return false;
}

export default EventBannerOverlay;
