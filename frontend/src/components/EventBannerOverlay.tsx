import React from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, CalendarClock, Clock3, Heart, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import {
  dismissEventBanner,
  EVENT_BANNERS_UPDATED_EVENT,
  getEventBannerUserKey,
  readDismissedEventBanners,
  readEventBanners,
  writeEventBanners,
  type EventBanner,
} from "../lib/eventBannerStorage";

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
  const [showDetails, setShowDetails] = React.useState(false);
  const [dismissError, setDismissError] = React.useState("");
  const [reactionError, setReactionError] = React.useState("");
  const userKey = React.useMemo(() => getEventBannerUserKey(), [pathname]);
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
            !item.supersededAt &&
            !item.deletedAt &&
            item.createdByUserKey !== userKey &&
            Date.parse(item.expiresAt) > Date.now() &&
            !dismissed.has(item.id),
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
      setBanner(activeBanner ?? null);
    };

    refresh();
    window.addEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT_BANNERS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [isSignedIn, userKey]);

  React.useEffect(() => {
    if (!banner) return;
    const timeout = window.setTimeout(
      () => window.dispatchEvent(new Event(EVENT_BANNERS_UPDATED_EVENT)),
      Math.max(0, Date.parse(banner.expiresAt) - Date.now()) + 25,
    );
    return () => window.clearTimeout(timeout);
  }, [banner]);

  React.useEffect(() => {
    setShowDetails(false);
    setDismissError("");
    setReactionError("");
  }, [banner?.id]);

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
      setBanner(null);
    } catch (error) {
      console.error("Could not save the event banner dismissal.", error);
      setDismissError("We couldn't save this dismissal. Please try again.");
    }
  };

  if (!banner) return null;

  const liked = Boolean(banner.likedBy?.includes(userKey));
  const eventLink = banner.link ? safeEventLink(banner.link) : null;
  const toggleLike = () => {
    const updatedBanners = readEventBanners().map((item) => {
      if (item.id !== banner.id) return item;
      const currentLikes = item.likedBy ?? [];
      const likedBy = liked
        ? currentLikes.filter((user) => user !== userKey)
        : [...currentLikes, userKey];
      return { ...item, likedBy };
    });
    try {
      writeEventBanners(updatedBanners);
      setReactionError("");
    } catch (error) {
      console.error("Could not save the event banner reaction.", error);
      setReactionError("We couldn't save your reaction. Please try again.");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-[#071533]/65 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Organization event banner"
        className="relative my-auto w-fit max-w-[90vw] rounded-3xl bg-transparent md:max-w-3xl"
      >
        <div className="relative inline-block max-w-full overflow-hidden rounded-2xl">
          <img
            src={banner.imageDataUrl}
            alt=""
            className="block h-auto max-h-[70vh] max-w-full w-auto rounded-2xl object-contain"
          />
          <button
            type="button"
            aria-label="Dismiss event banner until it expires"
            onClick={dismiss}
            className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-xl border border-white/70 bg-white/90 text-slate-600 shadow-md transition hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
          >
            <X size={20} />
          </button>
          {reactionError && (
            <p role="alert" className="absolute bottom-14 right-3 z-10 rounded-lg bg-white px-3 py-2 text-xs font-medium text-rose-600 shadow-md">
              {reactionError}
            </p>
          )}
          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              aria-expanded={showDetails}
              aria-controls="event-banner-details"
              onClick={() => setShowDetails(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-3.5 text-xs font-bold text-white shadow-md shadow-blue-950/25 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
            >
              View details
              <ArrowUpRight size={14} />
            </button>
            <button
              type="button"
              aria-label={liked ? "Remove love reaction" : "Love this event banner"}
              aria-pressed={liked}
              onClick={toggleLike}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold shadow-md transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 ${
                liked
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              <Heart size={15} className={liked ? "fill-current" : ""} />
              {banner.likedBy?.length ?? 0}
            </button>
          </div>
          {showDetails && (
            <div
              className="fixed inset-0 z-[130] grid place-items-center overflow-y-auto bg-[#071533]/65 p-4 backdrop-blur-sm"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setShowDetails(false);
              }}
            >
              <section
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
                    onClick={() => setShowDetails(false)}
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
                    Posted by {banner.createdBy}
                  </p>
                </div>
              </section>
            </div>
          )}
        </div>
        {dismissError && !showDetails && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-200">{dismissError}</p>
        )}
      </section>
    </div>,
    document.body,
  );
};

export default EventBannerOverlay;
