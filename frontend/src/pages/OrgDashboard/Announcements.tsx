import React from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  BellRing,
  CalendarClock,
  CalendarDays,
  BarChart3,
  Clock3,
  Eye,
  FileText,
  Gift,
  Megaphone,
  MessageCircle,
  MoreVertical,
  Pencil,
  Paperclip,
  Search,
  Send,
  Star,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import AnnouncementReactions from "../../components/AnnouncementReactions";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import AdminStatCard from "../HR-Admin/AdminStatCard";
import { reactionEmoji, useAnnouncementReactionStore } from "../../lib/announcementReactions";
import TimeSelectField from "../../components/TimeSelectField";
import {
  ANNOUNCEMENT_POSTS_CHANGED_EVENT,
  ANNOUNCEMENT_POSTS_STORAGE_KEY,
  isAnnouncementForRole,
  readAnnouncementPosts,
  type SharedAnnouncementPost,
} from "../../lib/announcementPosts";
import { fmtDate, newId, TODAY } from "./data";
import type { Announcement } from "./data";
import { resolveActionActor, useOrg } from "./store";

type AnnouncementStatus = Announcement["status"];
type FormValues = {
  title: string;
  message: string;
  category: string;
  priority: "High" | "Medium" | "Low" | "";
  audience: string;
  publishDate: string;
  publishHour: string;
  publishMinute: string;
  publishPeriod: "AM" | "PM" | "";
  expiresDate: string;
  expiresTime: string;
  attachmentName: string;
};
type FormErrors = Partial<Record<"title" | "message" | "publishDate" | "expiresAt" | "required", string>>;
type DialogState = { type: "view" | "edit" | "delete"; announcement: Announcement } | null;

const CATEGORIES = ["General", "Policy", "HR", "Company", "Events", "Others"];
const PRIORITIES = ["High", "Medium", "Low"] as const;
const CATEGORY_TILES: Array<{ name: string; icon: LucideIcon; color: string; bg: string; cardBg: string; hoverStyle: string }> = [
  { name: "General", icon: Megaphone, color: "text-blue-600", bg: "bg-blue-100", cardBg: "bg-gradient-to-br from-blue-50 via-white to-blue-100", hoverStyle: "hover:border-blue-300 hover:ring-2 hover:ring-blue-100 hover:shadow-[0_8px_20px_rgba(37,99,235,0.2)]" },
  { name: "Policy", icon: CalendarDays, color: "text-green-600", bg: "bg-green-100", cardBg: "bg-gradient-to-br from-green-50 via-white to-green-100", hoverStyle: "hover:border-green-300 hover:ring-2 hover:ring-green-100 hover:shadow-[0_8px_20px_rgba(22,163,74,0.2)]" },
  { name: "HR", icon: Gift, color: "text-orange-500", bg: "bg-orange-100", cardBg: "bg-gradient-to-br from-orange-50 via-white to-orange-100", hoverStyle: "hover:border-orange-300 hover:ring-2 hover:ring-orange-100 hover:shadow-[0_8px_20px_rgba(249,115,22,0.2)]" },
  { name: "Company", icon: AlertCircle, color: "text-blue-600", bg: "bg-cyan-100", cardBg: "bg-gradient-to-br from-cyan-50 via-white to-cyan-100", hoverStyle: "hover:border-cyan-300 hover:ring-2 hover:ring-cyan-100 hover:shadow-[0_8px_20px_rgba(6,182,212,0.2)]" },
  { name: "Events", icon: Star, color: "text-amber-500", bg: "bg-amber-100", cardBg: "bg-gradient-to-br from-amber-50 via-white to-amber-100", hoverStyle: "hover:border-amber-300 hover:ring-2 hover:ring-amber-100 hover:shadow-[0_8px_20px_rgba(245,158,11,0.2)]" },
  { name: "Others", icon: BellRing, color: "text-orange-500", bg: "bg-orange-100", cardBg: "bg-gradient-to-br from-rose-50 via-white to-rose-100", hoverStyle: "hover:border-rose-300 hover:ring-2 hover:ring-rose-100 hover:shadow-[0_8px_20px_rgba(244,63,94,0.2)]" },
];
const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");
  return { value, label: value };
});
const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const value = String(index * 5).padStart(2, "0");
  return { value, label: value };
});
function expiryFormParts(value?: string) {
  const expiry = value ? new Date(value) : new Date();
  if (!value) expiry.setDate(expiry.getDate() + 7);
  if (Number.isNaN(expiry.getTime())) return { expiresDate: "", expiresTime: "23:59" };
  return {
    expiresDate: `${expiry.getFullYear()}-${String(expiry.getMonth() + 1).padStart(2, "0")}-${String(expiry.getDate()).padStart(2, "0")}`,
    expiresTime: `${String(expiry.getHours()).padStart(2, "0")}:${String(expiry.getMinutes()).padStart(2, "0")}`,
  };
}
const DEFAULT_ANNOUNCEMENT_ACTIVITY = [
  { id: "org-announcement-activity-1", title: "New announcement created", description: "New hybrid work policy", user: "Ananya Rao", time: "2 hours ago", icon: Megaphone, color: "text-green-600", bg: "bg-green-50" },
  { id: "org-announcement-activity-2", title: "Announcement updated", description: "Holiday calendar 2027", user: "Meera Iyer", time: "5 hours ago", icon: Pencil, color: "text-blue-600", bg: "bg-blue-50" },
  { id: "org-announcement-activity-3", title: "Announcement published", description: "Annual company offsite - Coorg", user: "Ananya Rao", time: "Yesterday", icon: Send, color: "text-purple-600", bg: "bg-purple-50" },
  { id: "org-announcement-activity-4", title: "Announcement scheduled", description: "Year-end finance close", user: "Amit Singh", time: "2 days ago", icon: Clock3, color: "text-orange-600", bg: "bg-orange-50" },
  { id: "org-announcement-activity-5", title: "Audience updated", description: "Engineering hackathon", user: "Rahul Sharma", time: "3 days ago", icon: Users, color: "text-cyan-600", bg: "bg-cyan-50" },
  { id: "org-announcement-activity-6", title: "Views milestone reached", description: "December payroll schedule", user: "Ananya Rao", time: "4 days ago", icon: Eye, color: "text-indigo-600", bg: "bg-indigo-50" },
  { id: "org-announcement-activity-7", title: "Announcement deleted", description: "Old holiday notice", user: "Meera Iyer", time: "5 days ago", icon: Trash2, color: "text-red-600", bg: "bg-red-50" },
];
const INITIAL_FORM: FormValues = {
  title: "",
  message: "",
  category: "",
  priority: "",
  audience: "",
  publishDate: TODAY,
  publishHour: "",
  publishMinute: "",
  publishPeriod: "",
  ...expiryFormParts(),
  attachmentName: "",
};
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";

const PlatformAnnouncements: React.FC = () => {
  const [posts, setPosts] = React.useState<SharedAnnouncementPost[]>([]);
  React.useEffect(() => {
    const refresh = () => {
      setPosts((readAnnouncementPosts() ?? [])
        .filter((post) =>
          isAnnouncementForRole(post.audience, "organization", post.demo) &&
          (post.status === "Published" ||
            (post.status === "Scheduled" && Date.parse(post.scheduledAt ?? post.date) <= Date.now())),
        )
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)));
    };
    const refreshForStorage = (event: StorageEvent) => {
      if (event.key === ANNOUNCEMENT_POSTS_STORAGE_KEY || event.key === null) refresh();
    };
    refresh();
    window.addEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refreshForStorage);
    return () => {
      window.removeEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refreshForStorage);
    };
  }, []);

  if (!posts.length) return null;
  return (
    <section aria-label="Platform announcements" className="rounded-2xl border border-[#DCE6F7] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EFF5FF] text-[#1D5BFF]"><Megaphone size={18} /></span>
        <div><h2 className="text-sm font-extrabold text-[#14226B]">Platform Announcements</h2><p className="text-[11px] text-[#617492]">Updates shared by the OnexHR platform team.</p></div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-[#E2EAF7] bg-[#F8FAFD] p-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[13px] font-bold text-[#14226B]">{post.title}</h3>
              <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">{post.category}</span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-[12px] leading-5 text-[#52688A]">{post.message}</p>
            <p className="mt-2 text-[10px] font-semibold text-[#8795AA]">{new Date(post.date).toLocaleDateString()} · {post.audience}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

function todayIso() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function timeParts(value?: string) {
  const [rawHour, rawMinute] = (value || "09:00").split(":").map(Number);
  const hour = Number.isFinite(rawHour) ? rawHour : 9;
  return {
    hour: String(hour % 12 || 12).padStart(2, "0"),
    minute: String(Number.isFinite(rawMinute) ? rawMinute : 0).padStart(2, "0"),
    period: hour >= 12 ? ("PM" as const) : ("AM" as const),
  };
}

function to24Hour(values: FormValues) {
  const hour = Number(values.publishHour) % 12;
  return `${String(hour + (values.publishPeriod === "PM" ? 12 : 0)).padStart(2, "0")}:${values.publishMinute}`;
}

const Announcements: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const actor = React.useMemo(() => resolveActionActor(data), [data]);
  const formRef = React.useRef<HTMLElement>(null);
  const attachmentInputRef = React.useRef<HTMLInputElement>(null);
  const [form, setForm] = React.useState<FormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = React.useState<FormErrors>({});
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | AnnouncementStatus>("All");
  const [categoryFilter, setCategoryFilter] = React.useState<string | null>(null);
  const [dateFilter, setDateFilter] = React.useState("");
  const [dialog, setDialog] = React.useState<DialogState>(null);
  const [now, setNow] = React.useState(() => Date.now());

  const publishedCount = data.announcements.filter((item) => item.status === "Published").length;
  const scheduled = data.announcements.filter((item) => item.status === "Scheduled");
  const drafts = data.announcements.filter((item) => item.status === "Draft");
  const totalViews = data.announcements.reduce((total, item) => total + (item.views ?? 0), 0);
  const { activities: reactionActivities } = useAnnouncementReactionStore();
  const categories = React.useMemo(
    () => CATEGORY_TILES.map(({ name }) => ({
      name,
      count: data.announcements.filter((item) => {
        const category = item.category.toLowerCase();
        if (name === "Events") return category === "event" || category === "events";
        if (name === "Others") return !["general", "policy", "hr", "company", "event", "events"].includes(category);
        return category === name.toLowerCase();
      }).length,
    })),
    [data.announcements],
  );
  const audienceOptions = React.useMemo(
    () => Array.from(new Set([
      "All Employees",
      "HR Department",
      "Managers",
      ...data.departments.map((department) => `${department.name} team`),
      ...data.announcements.map((item) => item.audience),
    ])),
    [data.departments, data.announcements],
  );
  const editingAnnouncement = data.announcements.find((item) => item.id === editingId);
  const categoryOptions = React.useMemo(
    () => form.category && !CATEGORIES.includes(form.category)
      ? [...CATEGORIES, form.category]
      : CATEGORIES,
    [form.category],
  );
  const canPublish = Boolean(
    form.title.trim() && form.message.trim() && form.category && form.priority && form.audience,
  );

  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);
  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  React.useEffect(() => {
    if (!data.announcements.some((item) =>
      item.status === "Published" && item.expiresAt && Date.parse(item.expiresAt) <= now,
    )) return;
    set("announcements", (all) => all.map((item) =>
      item.status === "Published" && item.expiresAt && Date.parse(item.expiresAt) <= now
        ? { ...item, status: "Expired" }
        : item,
    ));
  }, [data.announcements, now, set]);

  const updateForm = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => ({
      ...current,
      required: undefined,
      ...(key === "title" ? { title: undefined } : {}),
      ...(key === "message" ? { message: undefined } : {}),
      ...(key === "publishDate" ? { publishDate: undefined } : {}),
      ...(key === "expiresDate" || key === "expiresTime" ? { expiresAt: undefined } : {}),
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setFormErrors({});
    setEditingId(null);
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
  };

  const openEditor = (announcement: Announcement) => {
    const time = timeParts(announcement.time);
    setForm({
      title: announcement.title,
      message: announcement.body,
      category: announcement.category,
      priority: announcement.priority ?? "",
      audience: announcement.audience,
      publishDate: announcement.date,
      publishHour: time.hour,
      publishMinute: time.minute,
      publishPeriod: time.period,
      ...expiryFormParts(announcement.expiresAt),
      attachmentName: announcement.attachmentName ?? "",
    });
    setFormErrors({});
    setEditingId(announcement.id);
    setDialog(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const saveAnnouncement = (status: Exclude<AnnouncementStatus, "Expired">) => {
    const errors: FormErrors = {};
    const title = form.title.trim();
    const message = form.message.trim();
    if (!title) errors.title = "Enter an announcement title.";
    else if (title.length > 90) errors.title = "Keep the title under 90 characters.";
    if (!message) errors.message = "Write the message employees will read.";
    if (status !== "Draft" && (!form.category || !form.priority || !form.audience)) {
      errors.required = "Complete the announcement type, priority, and audience first.";
    }
    const expiresAt = new Date(`${form.expiresDate}T${form.expiresTime}:00`);
    if (!form.expiresDate || !form.expiresTime || Number.isNaN(expiresAt.getTime())) {
      errors.expiresAt = "Select a valid expiry date and time.";
    } else if (expiresAt <= new Date()) {
      errors.expiresAt = "Choose an expiry time in the future.";
    }
    if (status === "Scheduled") {
      const hour = Number(form.publishHour);
      const minute = Number(form.publishMinute);
      if (!form.publishHour || hour < 1 || hour > 12 || !form.publishMinute || minute < 0 || minute > 59 || !form.publishPeriod) {
        errors.publishDate = "Select a valid publish date and time.";
      }
      const scheduledDate = new Date(`${form.publishDate}T${to24Hour(form)}:00`);
      if (!errors.publishDate && (!form.publishDate || Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date())) {
        errors.publishDate = "Choose a future date and time.";
      }
      if (!Number.isNaN(scheduledDate.getTime()) && expiresAt <= scheduledDate) {
        errors.expiresAt = "Expiry must be after the scheduled publish time.";
      }
    }
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    const current = data.announcements.find((item) => item.id === editingId);
    const now = todayIso();
    const next: Announcement = {
      id: current?.id ?? newId("AN"),
      title,
      body: message,
      category: form.category || "General",
      audience: form.audience || "All Employees",
      date: status === "Published" ? now : form.publishDate || now,
      expiresAt: expiresAt.toISOString(),
      time: status === "Scheduled" ? to24Hour(form) : undefined,
      author: current?.author ?? actor.name,
      pinned: current?.pinned ?? false,
      status,
      priority: form.priority || undefined,
      views: current?.views ?? 0,
      attachmentName: form.attachmentName || undefined,
    };
    set("announcements", (all) =>
      current
        ? all.map((item) => item.id === current.id ? next : item)
        : [next, ...all],
    );
    const action = status === "Published" ? "Published" : status === "Scheduled" ? "Scheduled" : "Saved";
    log(`${action} announcement “${title}”`, status === "Draft" ? "blue" : "purple");
    notify(status === "Draft" ? "Draft saved." : status === "Scheduled" ? `Announcement scheduled for ${fmtDate(next.date)}.` : "Announcement published.");
    resetForm();
  };

  const updateAnnouncement = (announcement: Announcement, patch: Partial<Announcement>, activity: string) => {
    set("announcements", (all) => all.map((item) =>
      item.id === announcement.id ? { ...item, ...patch } : item,
    ));
    log(activity, "purple");
    notify(`${activity}.`);
  };

  const deleteAnnouncement = (announcement: Announcement) => {
    set("announcements", (all) => all.filter((item) => item.id !== announcement.id));
    log(`Deleted announcement “${announcement.title}”`, "red");
    notify(`“${announcement.title}” deleted.`);
    setDialog(null);
    if (editingId === announcement.id) resetForm();
  };

  const filteredAnnouncements = data.announcements
    .filter((item) => statusFilter === "All" || item.status === statusFilter)
    .filter((item) => !categoryFilter || item.category.toLowerCase() === categoryFilter.toLowerCase())
    .filter((item) => {
      const query = search.trim().toLowerCase();
      return !query || `${item.title} ${item.body} ${item.category} ${item.audience} ${item.author}`.toLowerCase().includes(query);
    })
    .filter((item) => !dateFilter || item.date === dateFilter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));

  const quickStats = [...data.announcements]
    .filter((item) => item.status === "Published")
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 6)
    .map((item, index) => ({
      ...item,
      label: ["Most Viewed", "Recent Post", "Most Discussed", "Latest Update", "Popular Event", "Staff Favorite"][index],
      detail: `${item.category} update · shared with ${item.audience}`,
    }));
  const reactionRows = reactionActivities
    .slice()
    .sort((first, second) => second.createdAt - first.createdAt)
    .map((event) => {
      const elapsedMinutes = Math.max(0, Math.floor((now - event.createdAt) / 60_000));
      const time = elapsedMinutes < 1
        ? "Just now"
        : elapsedMinutes < 60
          ? `${elapsedMinutes} min ago`
          : elapsedMinutes < 1_440
            ? `${Math.floor(elapsedMinutes / 60)} hours ago`
            : `${Math.floor(elapsedMinutes / 1_440)} days ago`;
      return {
        id: `reaction-${event.id}`,
        title: "Employee reacted to an announcement",
        description: `${event.employeeName} reacted ${reactionEmoji(event.type)} to "${event.announcementTitle}"`,
        user: event.employeeName,
        time,
        icon: MessageCircle,
        color: "text-blue-600",
        bg: "bg-blue-50",
      };
    });
  const logRows = data.activity
    .filter((item) => item.text.toLowerCase().includes("announcement") || data.announcements.some((announcement) => item.text.includes(announcement.title)))
    .map((item) => {
      const text = item.text;
      const title = text.toLowerCase().includes("deleted")
        ? "Announcement deleted"
        : text.toLowerCase().includes("scheduled")
          ? "Announcement scheduled"
          : text.toLowerCase().includes("published")
            ? "Announcement published"
            : text.toLowerCase().includes("pinned") || text.toLowerCase().includes("unpinned")
              ? "Announcement updated"
              : "Announcement saved";
      const description = text.replace(/^(Published|Scheduled|Saved|Deleted|Pinned|Unpinned)\s+announcement\s*/i, "");
      const icon = title.includes("deleted") ? Trash2 : title.includes("scheduled") ? Clock3 : title.includes("published") ? Send : Pencil;
      const color = title.includes("deleted") ? "text-red-600" : title.includes("scheduled") ? "text-orange-600" : title.includes("published") ? "text-purple-600" : "text-blue-600";
      const bg = title.includes("deleted") ? "bg-red-50" : title.includes("scheduled") ? "bg-orange-50" : title.includes("published") ? "bg-purple-50" : "bg-blue-50";
      return { id: item.id, title, description, user: actor.name, time: item.time, icon, color, bg };
    });
  const activity = [...reactionRows, ...logRows, ...DEFAULT_ANNOUNCEMENT_ACTIVITY].slice(0, 7);

  return (
    <div className="space-y-6">
      <header className="admin-page-banner">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Announcements</h1>
          <p className="mt-1 text-sm text-slate-500">Create, manage, and share important company updates with employees.</p>
        </div>
      </header>
      <PlatformAnnouncements />

      <section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
        <div className="flex h-full flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4" aria-label="Announcement overview">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <AdminStatCard title="Total Announcements" value={data.announcements.length} icon={Megaphone} tone="blue" detail="All announcement records" className="org-announcement-overview-stat-card" />
              <AdminStatCard title="Total Views" value={totalViews.toLocaleString()} icon={Eye} tone="green" detail="Across published posts" className="org-announcement-overview-stat-card" />
              <AdminStatCard title="Active Announcements" value={publishedCount} icon={Users} tone="purple" detail="Currently published" className="org-announcement-overview-stat-card" />
            </div>
          </div>
          <section aria-label="Announcement status counts" className="mt-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard title="Published" value={publishedCount} icon={Send} tone="blue" />
              <AdminStatCard title="Scheduled" value={scheduled.length} icon={CalendarClock} tone="purple" />
              <AdminStatCard title="Drafts" value={drafts.length} icon={FileText} tone="orange" />
              <AdminStatCard title="Expired" value={data.announcements.filter((item) => item.status === "Expired").length} icon={Clock3} tone="slate" />
            </div>
          </section>
        </div>

        <section className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(37,70,170,0.08)]" aria-label="Announcement categories">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Announcement Categories</h2>
          <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3">
            {categories.map(({ name, count }) => {
              const tile = CATEGORY_TILES.find((category) => category.name === name)!;
              const Icon = tile.icon;
              const selected = categoryFilter === name;
              return (
                <button
                  type="button"
                  key={name}
                  aria-pressed={selected}
                  onClick={() => setCategoryFilter(selected ? null : name)}
                  className={`group relative isolate flex flex-col items-center justify-center overflow-hidden rounded-lg border p-2.5 text-center shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${tile.cardBg} ${tile.hoverStyle} ${selected ? "border-blue-400 ring-2 ring-blue-100 shadow-md" : "border-slate-200"}`}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/55 transition-transform duration-300 group-hover:scale-125" />
                  <span className={`relative mb-1.5 rounded-md p-2 shadow-sm ring-1 ring-white/70 ${tile.bg}`}>
                    <Icon className={`h-5 w-5 ${tile.color}`} />
                  </span>
                  <span className="relative text-base font-semibold text-slate-800">{name}</span>
                  <span className="relative text-sm text-slate-500">({count})</span>
                </button>
              );
            })}
          </div>
        </section>
      </section>

      <section ref={formRef} className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <Megaphone className="h-6 w-6 text-blue-600" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-slate-900">
              {editingAnnouncement
                ? editingAnnouncement.status === "Scheduled"
                  ? "Review Scheduled Announcement"
                  : "Review Announcement"
                : "Create Announcement"}
            </h2>
            {editingAnnouncement && <p className="mt-0.5 truncate text-xs text-slate-500">Reviewing announcement: {editingAnnouncement.title}</p>}
          </div>
          {editingAnnouncement && <button type="button" onClick={resetForm} className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Cancel Review</button>}
        </div>

        <form onSubmit={(event) => { event.preventDefault(); saveAnnouncement("Published"); }} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
            <label>
              <span className={labelClass}>Title *</span>
              <input type="text" required value={form.title} maxLength={90} onChange={(event) => updateForm("title", event.target.value)} placeholder="Enter announcement title..." className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" aria-invalid={Boolean(formErrors.title)} />
              {formErrors.title && <span className="mt-1 block text-xs text-rose-600">{formErrors.title}</span>}
            </label>
            <label>
              <span className={labelClass}>Message *</span>
              <textarea required rows={3} value={form.message} onChange={(event) => updateForm("message", event.target.value)} placeholder="Write your announcement message..." className="w-full resize-none rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500" aria-invalid={Boolean(formErrors.message)} />
              {formErrors.message && <span className="mt-1 block text-xs text-rose-600">{formErrors.message}</span>}
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label>
              <span className={labelClass}>Announcement Type</span>
              <StyledSelect value={form.category} onChange={(category) => updateForm("category", category)} options={categoryOptions.map((category) => ({ value: category, label: category }))} ariaLabel="Announcement type" placeholder="Select type" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
            </label>
            <label>
              <span className={labelClass}>Priority</span>
              <StyledSelect value={form.priority} onChange={(priority) => { if (PRIORITIES.includes(priority as (typeof PRIORITIES)[number])) updateForm("priority", priority as FormValues["priority"]); }} options={PRIORITIES.map((priority) => ({ value: priority, label: priority }))} ariaLabel="Announcement priority" placeholder="Select priority" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
            </label>
            <label>
              <span className={labelClass}>Target Audience</span>
              <StyledSelect value={form.audience} onChange={(audience) => updateForm("audience", audience)} options={audienceOptions.map((audience) => ({ value: audience, label: audience }))} ariaLabel="Target audience" placeholder="Select audience" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
            </label>
            <div>
              <span className={`${labelClass} block`}>Attach File (Optional)</span>
              <div className="flex h-[46px] min-w-0 items-center gap-2 rounded-lg border-2 border-blue-300 bg-white px-2">
                <input ref={attachmentInputRef} type="file" aria-label="Choose an optional attachment" onChange={(event) => updateForm("attachmentName", event.target.files?.[0]?.name ?? "")} className="hidden" id="org-announcement-attachment" />
                <label htmlFor="org-announcement-attachment" className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"><Paperclip size={14} />Browse</label>
                <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{form.attachmentName || "No file chosen"}</span>
              </div>
            </div>
          </div>

          <div className="space-y-0">
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Announcement expires *</label>
            <div className="grid max-w-3xl grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <LeaveDatePicker
                value={form.expiresDate}
                min={todayIso()}
                onChange={(date) => updateForm("expiresDate", date)}
                label="Announcement expiry date"
                triggerClassName="!border-blue-300"
              />
              <TimeSelectField
                label="Time (12-hour)"
                value={form.expiresTime}
                onChange={(expiresTime) => updateForm("expiresTime", expiresTime)}
                hideLabel
              />
            </div>
            {formErrors.expiresAt && <p className="mt-2 text-sm text-red-600" role="alert">{formErrors.expiresAt}</p>}
          </div>

          {formErrors.required && <p role="alert" className="text-sm text-red-600">{formErrors.required}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={editingAnnouncement ? resetForm : () => saveAnnouncement("Draft")} className="h-12 w-full rounded-lg border border-blue-200 bg-white px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">{editingAnnouncement ? "Back to List" : "Draft Announcement"}</button>
            <button type="submit" disabled={!canPublish} className={`flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition ${canPublish ? "bg-blue-600 text-white hover:bg-blue-700" : "cursor-not-allowed bg-slate-200 text-slate-400"}`}><Send size={17} />{editingAnnouncement ? "Publish Reviewed Announcement" : "Publish Announcement"}</button>
          </div>

          <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-blue-600 shadow-sm"><CalendarDays size={20} /></span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{editingAnnouncement?.status === "Scheduled" ? "Update Schedule" : "Schedule Announcement"}</h3>
                  <p className="text-xs text-slate-500">Choose when this announcement should be published.</p>
                </div>
              </div>
              <button type="button" onClick={() => saveAnnouncement("Scheduled")} className="flex h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110"><CalendarDays size={16} />Schedule Announcement</button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarDays size={16} className="text-blue-600" />Publish Date</label>
                <LeaveDatePicker value={form.publishDate} onChange={(date) => { updateForm("publishDate", date); setFormErrors((current) => ({ ...current, publishDate: undefined })); }} label="Publish date" triggerClassName="!border-blue-300" />
              </div>
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Clock3 size={16} className="text-blue-600" />Publish Time</label>
                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.35fr)] gap-2">
                  <StyledSelect value={form.publishHour} onChange={(hour) => updateForm("publishHour", hour)} options={HOUR_OPTIONS} ariaLabel="Publish hour" placeholder="Hour" triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm" />
                  <StyledSelect value={form.publishMinute} onChange={(minute) => updateForm("publishMinute", minute)} options={MINUTE_OPTIONS} ariaLabel="Publish minute" placeholder="Minute" triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm" />
                  <StyledSelect value={form.publishPeriod} onChange={(period) => { if (period === "AM" || period === "PM") updateForm("publishPeriod", period); }} options={[{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }]} ariaLabel="AM or PM" placeholder="AM/PM" triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm" />
                </div>
              </div>
            </div>
            {formErrors.publishDate && <p className="mt-3 text-sm text-red-600" role="alert">{formErrors.publishDate}</p>}
          </section>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AnnouncementQueue
          title="Scheduled Announcements"
          icon={CalendarClock}
          announcements={scheduled}
          emptyText="No announcements are scheduled."
          onEdit={openEditor}
          onPublish={(item) => updateAnnouncement(item, { status: "Published", date: todayIso(), time: undefined }, `Published announcement “${item.title}”`)}
          onDelete={(item) => setDialog({ type: "delete", announcement: item })}
        />
        <AnnouncementQueue
          title="Draft Announcements"
          icon={FileText}
          announcements={drafts}
          emptyText="No saved drafts."
          onEdit={openEditor}
          onDelete={(item) => setDialog({ type: "delete", announcement: item })}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><Megaphone className="h-5 w-5" /></span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">All Announcements</h2>
              <p className="text-xs font-medium text-slate-500">Browse and manage company announcements</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(190px,0.8fr)_minmax(190px,0.8fr)_minmax(240px,1fr)]">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Status</span>
              <StyledSelect value={statusFilter} onChange={(value) => setStatusFilter(value as "All" | AnnouncementStatus)} options={[
                { value: "All", label: "All statuses" },
                { value: "Published", label: "Published" },
                { value: "Expired", label: "Expired" },
                { value: "Scheduled", label: "Scheduled" },
                { value: "Draft", label: "Draft" },
              ]} ariaLabel="Filter announcements by status" triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Date</span>
              <LeaveDatePicker value={dateFilter} onChange={setDateFilter} label="Filter announcements by date" placeholder="All dates" clearable triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-3 !text-sm !font-semibold !shadow-none" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Search</span>
              <span className="relative block">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search announcements..." className="h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
              </span>
            </label>
          </div>
        </div>
        <div className="announcement-list-frame overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <div role="table" aria-label="All announcements" className="w-full min-w-[850px] text-sm">
              <div role="rowgroup" className="rounded-t-xl bg-blue-100 text-slate-700">
                <div role="row" className="grid grid-cols-[24%_12%_14%_18%_8%_12%_12%] rounded-t-xl pr-[10px]">
                  {["Title", "Category", "Date", "Audience", "Views", "Status", "Actions"].map((heading) => (
                    <div key={heading} role="columnheader" className="flex h-[52px] items-center justify-center px-3 text-center font-semibold">{heading}</div>
                  ))}
                </div>
              </div>
              <div role="rowgroup" className="announcement-table-scroll bg-white">
                {filteredAnnouncements.map((item) => (
                  <div key={item.id} role="row" className="grid h-[52px] grid-cols-[24%_12%_14%_18%_8%_12%_12%] border-b border-slate-100 text-center transition-colors hover:bg-slate-50">
                    <div role="cell" className="flex min-w-0 items-center justify-center px-3 font-semibold text-slate-800"><span className="block w-full truncate">{item.title}</span></div>
                    <div role="cell" className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600">{item.category}</div>
                    <div role="cell" className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600">{fmtDate(item.date)}</div>
                    <div role="cell" className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600">{item.audience}</div>
                    <div role="cell" className="flex items-center justify-center whitespace-nowrap px-3 text-slate-700">{(item.views ?? 0).toLocaleString("en-IN")}</div>
                    <div role="cell" className="flex items-center justify-center px-3">
                      <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Published" ? "bg-green-100 text-green-700" : item.status === "Expired" ? "bg-red-100 text-red-700" : item.status === "Scheduled" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>{item.status}</span>
                    </div>
                    <div role="cell" className="flex items-center justify-center px-2">
                      <div className="flex items-center justify-center gap-2">
                        <button type="button" aria-label={`View ${item.title}`} onClick={() => setDialog({ type: "view", announcement: item })} title="View announcement" className="rounded-lg border border-blue-300 p-1.5 text-blue-600 transition hover:bg-blue-50"><Eye size={16} /></button>
                        <button type="button" aria-label={`Edit ${item.title}`} onClick={() => setDialog({ type: "edit", announcement: item })} title="Edit announcement" className="rounded-lg border border-slate-300 p-1.5 text-slate-600 transition hover:bg-slate-100"><Pencil size={16} /></button>
                        <button type="button" aria-label={`Delete ${item.title}`} onClick={() => setDialog({ type: "delete", announcement: item })} title="Delete announcement" className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredAnnouncements.length === 0 && <div role="row" className="flex h-20 items-center justify-center text-slate-500"><div role="cell">No announcements found.</div></div>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="flex h-[406px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex shrink-0 items-center gap-3">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Quick Stats</h2>
          </div>
          <div role="region" aria-label="Announcement quick stats" tabIndex={0} className="announcement-list-scroll min-h-0 flex-1 divide-y divide-slate-100">
            {quickStats.map((item) => (
              <div key={item.id} className="flex h-[84px] shrink-0 items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-800">{item.title}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{item.detail}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700"><Eye size={14} />{(item.views ?? 0).toLocaleString()} views</span>
              </div>
            ))}
            {quickStats.length === 0 && <p className="py-10 text-center text-xs text-slate-500">Published announcement stats will appear here.</p>}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <Clock3 className="h-6 w-6 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
          </div>
          <div role="region" aria-label="Recent announcement activity" tabIndex={0} className="announcement-list-scroll h-[324px] space-y-3">
            {activity.map((item) => (
              <div key={item.id} className="flex h-[72px] shrink-0 items-center gap-3 overflow-hidden">
                <div className={`rounded-lg p-2 ${item.bg}`}><item.icon className={`h-5 w-5 ${item.color}`} /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{item.title}</p>
                  <p className="mt-0.5 truncate text-sm text-slate-600">{item.description}</p>
                  <p className="mt-1 truncate text-xs text-slate-400">{item.user} · {item.time}</p>
                </div>
              </div>
            ))}
            {activity.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No recent announcement activity.</p>}
          </div>
        </div>
      </section>

      {dialog && (
        <AnnouncementDialog
          key={`${dialog.type}-${dialog.announcement.id}`}
          state={dialog}
          onClose={() => setDialog(null)}
          onEdit={(announcement) => setDialog({ type: "edit", announcement })}
          onDelete={deleteAnnouncement}
          onSaveEdit={(announcement, values) => {
            updateAnnouncement(announcement, values, `Updated announcement “${values.title}”`);
            setDialog(null);
          }}
        />
      )}
    </div>
  );
};

function AnnouncementQueue({
  title,
  icon: Icon,
  announcements,
  emptyText,
  onEdit,
  onDelete,
  onPublish,
}: {
  title: string;
  icon: LucideIcon;
  announcements: Announcement[];
  emptyText: string;
  onEdit: (announcement: Announcement) => void;
  onDelete: (announcement: Announcement) => void;
  onPublish?: (announcement: Announcement) => void;
}) {
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const [menuPosition, setMenuPosition] = React.useState({ top: 0, left: 0 });
  const menuRef = React.useRef<HTMLDivElement>(null);
  const menuTriggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (openMenuId === null) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !menuTriggerRef.current?.contains(target)) {
        setOpenMenuId(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenuId]);

  const openMenu = (event: React.MouseEvent<HTMLButtonElement>, itemId: string) => {
    const rect = event.currentTarget.getBoundingClientRect();
    menuTriggerRef.current = event.currentTarget;
    setMenuPosition({
      top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 136)),
      left: Math.max(8, Math.min(rect.right - 176, window.innerWidth - 184)),
    });
    setOpenMenuId((current) => current === itemId ? null : itemId);
  };
  const closeMenu = () => setOpenMenuId(null);

  return (
    <div className="flex h-[406px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex shrink-0 items-center gap-3">
        <Icon className="h-6 w-6 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {!onPublish && <p className="text-xs font-medium text-slate-500">Saved announcements ready to continue</p>}
        </div>
      </div>
      <div role="region" aria-label={`${title} list`} tabIndex={0} className="announcement-list-scroll min-h-0 flex-1 space-y-3">
        {announcements.map((item) => (
          <div key={item.id} className="h-[100px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">{item.title}</h3>
              {onPublish && <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">{item.category}</span>}
              {onPublish ? (
                <button type="button" aria-label={`Options for ${item.title}`} aria-haspopup="menu" aria-expanded={openMenuId === item.id} onClick={(event) => openMenu(event, item.id)} className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><MoreVertical size={18} /></button>
              ) : (
                <button type="button" onClick={() => onEdit(item)} className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"><Eye size={13} />Review</button>
              )}
            </div>
            {onPublish ? (
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="flex items-center gap-1 whitespace-nowrap"><CalendarClock size={14} />{fmtDate(item.date)}</span>
                <span className="flex items-center gap-1 whitespace-nowrap"><Clock3 size={14} />{timeParts(item.time).hour}:{timeParts(item.time).minute} {timeParts(item.time).period}</span>
                <span className="flex items-center gap-1 whitespace-nowrap"><Users size={14} />{item.audience}</span>
              </div>
            ) : (
              <>
                <p className="mt-1 truncate text-xs text-slate-600">{item.body}</p>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-blue-50 px-2 py-1 font-medium text-blue-700">{item.category}</span>
                  <span className="flex shrink-0 items-center gap-1"><Clock3 size={13} />{fmtDate(item.date)}</span>
                </div>
              </>
            )}
          </div>
        ))}
        {announcements.length === 0 && <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">{emptyText}</p>}
      </div>
      {openMenuId !== null && onPublish && createPortal(
        <div ref={menuRef} role="menu" style={{ position: "fixed", top: menuPosition.top, left: menuPosition.left }} className="z-[80] w-48 rounded-xl border border-blue-200 bg-white p-2 shadow-[0_14px_36px_rgba(20,34,107,0.16)]">
          {(() => {
            const item = announcements.find((entry) => entry.id === openMenuId);
            if (!item) return null;
            return (
              <>
                <button type="button" role="menuitem" onClick={() => { onEdit(item); closeMenu(); }} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50"><Pencil size={16} className="text-blue-600" />Edit</button>
                <button type="button" role="menuitem" onClick={() => { onDelete(item); closeMenu(); }} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"><Trash2 size={16} />Delete</button>
                <div className="my-1 border-t border-slate-100" />
                <button type="button" role="menuitem" onClick={() => { onPublish(item); closeMenu(); }} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50"><Send size={16} className="text-indigo-600" />Publish Now</button>
              </>
            );
          })()}
        </div>,
        document.body,
      )}
    </div>
  );
}

function AnnouncementDialog({ state, onClose, onEdit, onDelete, onSaveEdit }: {
  state: Exclude<DialogState, null>;
  onClose: () => void;
  onEdit: (announcement: Announcement) => void;
  onDelete: (announcement: Announcement) => void;
  onSaveEdit: (announcement: Announcement, values: Pick<Announcement, "title" | "body" | "category" | "audience" | "date" | "status" | "expiresAt">) => void;
}) {
  const { announcement } = state;
  const isView = state.type === "view";
  const isEdit = state.type === "edit";
  const [editForm, setEditForm] = React.useState({
    title: announcement.title,
    body: announcement.body,
    category: announcement.category,
    audience: announcement.audience,
    date: announcement.date,
    status: announcement.status,
    ...expiryFormParts(announcement.expiresAt),
  });
  const [expiryError, setExpiryError] = React.useState("");
  const saveEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const expiresAt = new Date(`${editForm.expiresDate}T${editForm.expiresTime}:00`);
    if (!editForm.expiresDate || !editForm.expiresTime || Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
      setExpiryError("Choose a valid expiry date and time in the future.");
      return;
    }
    onSaveEdit(announcement, {
      title: editForm.title,
      body: editForm.body,
      category: editForm.category,
      audience: editForm.audience,
      date: editForm.date,
      status: editForm.status,
      expiresAt: expiresAt.toISOString(),
    });
  };

  return (
    <div
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
    >
      <section role="dialog" aria-modal="true" aria-labelledby="org-announcement-dialog-title" className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]">
        <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10"><Megaphone size={22} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">{isView ? "Announcement details" : isEdit ? "Edit announcement" : "Delete announcement"}</p>
              <h2 id="org-announcement-dialog-title" className="mt-1 truncate text-xl font-extrabold tracking-tight text-white sm:text-2xl">{isView ? announcement.title : isEdit ? "Update announcement" : "Are you sure?"}</h2>
              <p className="mt-1 text-sm font-medium text-blue-100">{announcement.category} · {announcement.audience}</p>
            </div>
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"><X size={18} /></button>
        </header>
        {isView ? (
          <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Category", announcement.category],
                ["Audience", announcement.audience],
                ["Date", fmtDate(announcement.date)],
                ["Expires", announcement.expiresAt ? fmtDate(announcement.expiresAt) : "Not set"],
                ["Status", announcement.status],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-1.5 break-words text-sm font-bold text-[#14226B]">{value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="text-sm font-bold text-[#14226B]">Message</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{announcement.body}</p>
              {announcement.attachmentName && <p className="mt-4 text-xs font-semibold text-blue-700">Attachment: {announcement.attachmentName}</p>}
            </div>
            <AnnouncementReactions announcement={announcement} mode="admin" />
            <div className="flex justify-end">
              <button type="button" onClick={() => onEdit(announcement)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"><Pencil size={15} />Edit announcement</button>
            </div>
          </div>
        ) : isEdit ? (
          <form onSubmit={saveEdit} className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Title</span>
              <input required value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Message</span>
              <textarea required rows={3} value={editForm.body} onChange={(event) => setEditForm({ ...editForm, body: event.target.value })} className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Category</span>
                <StyledSelect value={editForm.category} onChange={(category) => setEditForm({ ...editForm, category })} options={Array.from(new Set([...CATEGORIES, editForm.category])).map((category) => ({ value: category, label: category }))} ariaLabel="Announcement category" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Target Audience</span>
                <StyledSelect value={editForm.audience} onChange={(audience) => setEditForm({ ...editForm, audience })} options={Array.from(new Set(["All Employees", "HR Department", "Engineering", "Marketing", "Finance", "Managers", editForm.audience])).map((audience) => ({ value: audience, label: audience }))} ariaLabel="Target audience" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Publish Date</span>
                <LeaveDatePicker value={editForm.date} onChange={(date) => setEditForm({ ...editForm, date })} label="Publish date" triggerClassName="!border-slate-300" />
              </label>
              <div className="space-y-0 sm:col-span-2">
                <p className="mb-1.5 text-sm font-semibold text-slate-700">Announcement expires *</p>
                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                  <LeaveDatePicker value={editForm.expiresDate} min={todayIso()} onChange={(expiresDate) => { setEditForm({ ...editForm, expiresDate }); setExpiryError(""); }} label="Announcement expiry date" triggerClassName="!border-slate-300" />
                  <TimeSelectField
                    label="Time (12-hour)"
                    value={editForm.expiresTime}
                    onChange={(expiresTime) => { setEditForm({ ...editForm, expiresTime }); setExpiryError(""); }}
                    hideLabel
                  />
                </div>
                {expiryError && <p className="mt-2 text-sm text-red-600" role="alert">{expiryError}</p>}
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Status</span>
                <StyledSelect value={editForm.status} onChange={(status) => setEditForm({ ...editForm, status: status as AnnouncementStatus })} options={["Published", "Scheduled", "Draft", "Expired"].map((status) => ({ value: status, label: status }))} ariaLabel="Announcement status" triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none" />
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button type="button" onClick={onClose} className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="submit" className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">Save Changes</button>
            </div>
          </form>
        ) : (
          <div className="space-y-5 bg-[#F5F7FF] p-5 sm:p-7">
            <p className="text-sm leading-6 text-slate-600">This will permanently remove <strong className="text-slate-800">“{announcement.title}”</strong> from the organization announcements.</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={onClose} className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={() => onDelete(announcement)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700"><Trash2 size={15} />Delete</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Announcements;
