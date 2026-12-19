export type SharedAnnouncementPost = {
  id: number;
  title: string;
  message: string;
  category: string;
  priority?: string;
  attachmentName?: string;
  date: string;
  audience: string;
  views: number;
  status: "Published" | "Expired" | "Scheduled" | "Draft";
  source?: "system-admin" | "hr-admin";
  scheduledAt?: string;
  expiresAt?: string;
  demo?: boolean;
};

export const ANNOUNCEMENT_POSTS_STORAGE_KEY = "hrms.announcement-posts.v1";
export const ANNOUNCEMENT_POSTS_CHANGED_EVENT = "hrms:announcement-posts-changed";

export function isAnnouncementForRole(audience: string, role: string, demo = false): boolean {
  if (demo) return false;
  const target = audience.toLowerCase().replace(/[^a-z]/g, "");
  const normalizedRole = role.toLowerCase().replace(/[^a-z]/g, "");
  const isHrAdmin = ["admin", "hradmin", "hradministrator"].includes(normalizedRole);
  const isOrgAdmin = ["organization", "organizationadmin", "orgadmin", "founder"].includes(normalizedRole);
  const isManager = normalizedRole === "manager";
  const isEmployee = ["employee", "emp"].includes(normalizedRole);

  if (["all", "alluser", "allusers", "everyone", "allorganization", "allorganizations"].includes(target)) return true;
  if (["hradmin", "hradmins", "hrdepartment"].includes(target)) return isHrAdmin;
  if (["orgadmin", "orgadmins", "organizationadmin", "organizationadmins"].includes(target)) return isOrgAdmin;
  if (["manager", "managers"].includes(target)) return isManager;
  if (["employee", "employees"].includes(target)) return isEmployee;
  if (target === "allemployees") return isEmployee || isManager;
  return false;
}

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
    ) &&
    (post.source === undefined || post.source === "system-admin" || post.source === "hr-admin") &&
    (post.priority === undefined || typeof post.priority === "string") &&
    (post.attachmentName === undefined || typeof post.attachmentName === "string") &&
    (post.scheduledAt === undefined || typeof post.scheduledAt === "string") &&
    (post.expiresAt === undefined || typeof post.expiresAt === "string") &&
    (post.demo === undefined || typeof post.demo === "boolean")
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
): boolean {
  try {
    window.localStorage.setItem(
      ANNOUNCEMENT_POSTS_STORAGE_KEY,
      JSON.stringify(posts),
    );
    window.dispatchEvent(new Event(ANNOUNCEMENT_POSTS_CHANGED_EVENT));
    return true;
  } catch (error) {
    console.error("Could not save shared announcement posts.", error);
    return false;
  }
}
