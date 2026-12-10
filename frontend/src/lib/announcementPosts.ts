export type SharedAnnouncementPost = {
  id: number;
  title: string;
  message: string;
  category: string;
  date: string;
  audience: string;
  views: number;
  status: "Published" | "Expired" | "Scheduled" | "Draft";
};

export const ANNOUNCEMENT_POSTS_STORAGE_KEY = "hrms.announcement-posts.v1";
export const ANNOUNCEMENT_POSTS_CHANGED_EVENT = "hrms:announcement-posts-changed";

function isPost(value: unknown): value is SharedAnnouncementPost {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const post = value as Record<string, unknown>;
  return (
    typeof post.id === "number" &&
    typeof post.title === "string" &&
    typeof post.message === "string" &&
    typeof post.category === "string" &&
    typeof post.date === "string" &&
    typeof post.audience === "string" &&
    typeof post.views === "number" &&
    ["Published", "Expired", "Scheduled", "Draft"].includes(
      String(post.status),
    )
  );
}

export function readAnnouncementPosts(): SharedAnnouncementPost[] | null {
  try {
    const stored = window.localStorage.getItem(ANNOUNCEMENT_POSTS_STORAGE_KEY);
    if (stored === null) return null;

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every(isPost)) {
      throw new Error("Saved announcement posts have an invalid format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load shared announcement posts.", error);
    return null;
  }
}

export function saveAnnouncementPosts(
  posts: readonly SharedAnnouncementPost[],
): void {
  try {
    window.localStorage.setItem(
      ANNOUNCEMENT_POSTS_STORAGE_KEY,
      JSON.stringify(posts),
    );
    window.dispatchEvent(new Event(ANNOUNCEMENT_POSTS_CHANGED_EVENT));
  } catch (error) {
    console.error("Could not save shared announcement posts.", error);
  }
}
