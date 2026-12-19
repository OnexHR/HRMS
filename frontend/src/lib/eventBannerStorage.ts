export type EventBanner = {
  id: string;
  title: string;
  description: string;
  imageDataUrl: string;
  link?: string;
  expiresAt: string;
  createdAt: string;
  createdBy: string;
  createdByUserKey?: string;
  audience?: string;
  source?: "system-admin" | "organization";
  demo?: boolean;
  likedBy?: string[];
  supersededAt?: string;
  deletedAt?: string;
};

export const EVENT_BANNERS_STORAGE_KEY = "hrms.org.event-banners-v1";
export const EVENT_BANNERS_UPDATED_EVENT = "hrms:event-banners-updated";
const DISMISSALS_PREFIX = "hrms.org.event-banner-dismissals:";

export function getEventBannerUserKey() {
  const storedUser =
    window.sessionStorage.getItem("hrms.demo.user") ??
    window.localStorage.getItem("employee");
  if (storedUser) {
    try {
      const user: unknown = JSON.parse(storedUser);
      if (typeof user === "object" && user !== null) {
        const profile = user as Record<string, unknown>;
        const id =
          typeof profile.id === "string"
            ? profile.id
            : typeof profile._id === "string"
              ? profile._id
              : "";
        const email = typeof profile.email === "string" ? profile.email : "";
        if (id || email) return id || email.toLowerCase();
      }
    } catch (error) {
      console.error("Could not read the signed-in user for event banners.", error);
    }
  }

  const accessToken =
    window.sessionStorage.getItem("hrms.demo.accessToken") ??
    window.localStorage.getItem("employeeToken") ??
    window.localStorage.getItem("token");
  return accessToken ? `session:${accessToken.slice(-16)}` : "signed-in-user";
}

const isEventBanner = (value: unknown): value is EventBanner => {
  if (typeof value !== "object" || value === null) return false;
  const banner = value as Partial<EventBanner>;
  return (
    typeof banner.id === "string" &&
    typeof banner.title === "string" &&
    typeof banner.description === "string" &&
    typeof banner.imageDataUrl === "string" &&
    typeof banner.expiresAt === "string" &&
    typeof banner.createdAt === "string" &&
    typeof banner.createdBy === "string" &&
    (banner.audience === undefined || typeof banner.audience === "string") &&
    (banner.source === undefined || banner.source === "system-admin" || banner.source === "organization") &&
    (banner.demo === undefined || typeof banner.demo === "boolean")
  );
};

export function readEventBanners(): EventBanner[] {
  try {
    const stored = window.localStorage.getItem(EVENT_BANNERS_STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      console.error("Stored event banners are not a list.");
      return [];
    }
    return parsed.filter(isEventBanner);
  } catch (error) {
    console.error("Could not read event banners from this browser.", error);
    return [];
  }
}

export function writeEventBanners(banners: EventBanner[]) {
  window.localStorage.setItem(EVENT_BANNERS_STORAGE_KEY, JSON.stringify(banners));
  window.dispatchEvent(new Event(EVENT_BANNERS_UPDATED_EVENT));
}

function dismissalKey(userKey: string) {
  return `${DISMISSALS_PREFIX}${encodeURIComponent(userKey)}`;
}

export function readDismissedEventBanners(userKey: string): string[] {
  try {
    const stored = window.sessionStorage.getItem(dismissalKey(userKey));
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch (error) {
    console.error("Could not read event banner dismissals.", error);
    return [];
  }
}

export function dismissEventBanner(userKey: string, bannerId: string) {
  const dismissed = readDismissedEventBanners(userKey);
  if (!dismissed.includes(bannerId)) {
    window.sessionStorage.setItem(
      dismissalKey(userKey),
      JSON.stringify([...dismissed, bannerId]),
    );
  }
}

export function clearDismissedEventBanners() {
  for (let index = window.sessionStorage.length - 1; index >= 0; index -= 1) {
    const key = window.sessionStorage.key(index);
    if (key?.startsWith(DISMISSALS_PREFIX)) {
      window.sessionStorage.removeItem(key);
    }
  }
}
