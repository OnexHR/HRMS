import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import {
  AlertCircle, ArrowUpRight, BellRing, CalendarClock, CalendarDays, Clock3,
  Eye, FileText, Gift, ImagePlus, Megaphone, Pencil, Paperclip,
  MoreVertical, RotateCcw, Search, Send, Star, Trash2, Upload, Users, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Announcement } from "../systemAdminData";
import { MetricCard, PageHeading, SelectField, StatusBadge } from "../components/shared";
import type { PageProps } from "../types";
import { idFor, shortDate } from "../utils";
import {
  ANNOUNCEMENT_POSTS_CHANGED_EVENT,
  ANNOUNCEMENT_POSTS_STORAGE_KEY,
  readAnnouncementPosts,
  saveAnnouncementPosts,
  type SharedAnnouncementPost,
} from "../../../lib/announcementPosts";
import {
  EVENT_BANNERS_STORAGE_KEY,
  EVENT_BANNERS_UPDATED_EVENT,
  readEventBanners,
  writeEventBanners,
  type EventBanner,
} from "../../../lib/eventBannerStorage";
import { showGlobalToast } from "../../../components/toastEvents";
import ConfirmationModal from "../../../components/ConfirmationModal";

const AUDIENCES = ["All users", "HR Admins", "Org Admins", "Managers", "Employees"];
const CATEGORIES = ["General", "Policy", "HR", "Company", "Events", "Others"];
const PRIORITIES = ["High", "Medium", "Low"];
const MAX_IMAGE_SIZE = 1_500_000;
const BANNER_HISTORY_ROW_HEIGHT = 56;
const BANNER_HISTORY_VISIBLE_ROWS = 6;
const SYSTEM_ANNOUNCEMENT_DEMO_SEEDED_KEY = "hrms.system-admin.announcement-demo-seeded.v1";

type AnnouncementForm = {
  title: string;
  message: string;
  category: string;
  priority: string;
  audience: string;
  publishDate: string;
  publishHour: string;
  publishMinute: string;
  publishPeriod: "AM" | "PM" | "";
  expiresAt: string;
  attachmentName: string;
};

type BannerForm = {
  title: string;
  description: string;
  link: string;
  audience: string;
  expiresAt: string;
  imageDataUrl: string;
  fileName: string;
};

type AnnouncementFormErrors = Partial<Record<"title" | "message" | "publishDate" | "expiresAt" | "required", string>>;
type AnnouncementDialogState = { type: "view" | "edit" | "delete"; post: SharedAnnouncementPost } | null;

const emptyAnnouncementForm = (): AnnouncementForm => ({
  title: "",
  message: "",
  category: "General",
  priority: "Medium",
  audience: "All users",
  publishDate: localDateTimeValue(new Date()).slice(0, 10),
  publishHour: "",
  publishMinute: "",
  publishPeriod: "",
  expiresAt: defaultAnnouncementExpiry(),
  attachmentName: "",
});

function localDateTimeValue(value: Date) {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function defaultAnnouncementExpiry() {
  return localDateTimeValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
}

function effectiveAnnouncementStatus(post: SharedAnnouncementPost, now: number) {
  if (post.status !== "Published" || !post.expiresAt) return post.status;
  const expiry = Date.parse(post.expiresAt);
  return !Number.isFinite(expiry) || expiry <= now ? "Expired" : "Published";
}

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");
  return { value, label: value };
});
const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const value = String(index * 5).padStart(2, "0");
  return { value, label: value };
});
const EXPIRY_MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) => {
  const value = String(index).padStart(2, "0");
  return { value, label: value };
});
const CATEGORY_TILES: Array<{ name: string; icon: LucideIcon; tone: string }> = [
  { name: "General", icon: Megaphone, tone: "blue" },
  { name: "Policy", icon: CalendarDays, tone: "green" },
  { name: "HR", icon: Gift, tone: "orange" },
  { name: "Company", icon: AlertCircle, tone: "cyan" },
  { name: "Events", icon: Star, tone: "amber" },
  { name: "Others", icon: BellRing, tone: "rose" },
];

function timeParts(hour: string, minute: string, period: string) {
  if (!hour || !minute || !period) return "";
  const hour24 = Number(hour) % 12 + (period === "PM" ? 12 : 0);
  return `${String(hour24).padStart(2, "0")}:${minute}`;
}

function expiryTimeParts(value: string) {
  const [hourValue = "12", minute = "00"] = value.slice(11, 16).split(":");
  const hour24 = Number(hourValue);
  const validHour = Number.isFinite(hour24) && hour24 >= 0 && hour24 <= 23 ? hour24 : 12;
  return {
    hour: String(validHour % 12 || 12).padStart(2, "0"),
    minute: /^\d{2}$/.test(minute) ? minute : "00",
    period: validHour >= 12 ? "PM" : "AM",
  };
}

const emptyBannerForm = (): BannerForm => ({
  title: "",
  description: "",
  link: "",
  audience: "All users",
  expiresAt: localDateTimeValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  imageDataUrl: "",
  fileName: "",
});

function SystemExpiryPicker({
  label,
  value,
  minDate,
  error,
  className = "",
  onChange,
}: {
  label: string;
  value: string;
  minDate?: string;
  error?: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  const date = value.slice(0, 10);
  const { hour, minute, period } = expiryTimeParts(value);
  const today = localDateTimeValue(new Date()).slice(0, 10);
  const updateTime = (nextHour: string, nextMinute: string, nextPeriod: string) => {
    onChange(`${date || today}T${timeParts(nextHour, nextMinute, nextPeriod) || "00:00"}`);
  };

  return (
    <div className={`sa-form-field sa-expiry-date-time ${className}${error ? " has-error" : ""}`}>
      <span>{label}</span>
      <div className="sa-expiry-date-time-controls">
        <LeaveDatePicker
          value={date}
          min={minDate}
          onChange={(nextDate) => onChange(`${nextDate}T${timeParts(hour, minute, period) || "00:00"}`)}
          label={`${label} date`}
          theme="system-admin"
          triggerClassName="!h-10 !px-3 !py-2 !text-sm !font-semibold !shadow-none"
        />
        <div className="sa-expiry-time">
          <div className="sa-expiry-time-controls">
            <StyledSelect
              theme="system-admin"
              value={hour}
              onChange={(nextHour) => updateTime(nextHour, minute, period)}
              options={HOUR_OPTIONS}
              ariaLabel={`${label} hour`}
              triggerClassName="!h-10 !min-w-0 !justify-center !px-2 !py-2 !pr-7 !text-sm !font-semibold !shadow-none"
              menuWidth={82}
            />
            <StyledSelect
              theme="system-admin"
              value={minute}
              onChange={(nextMinute) => updateTime(hour, nextMinute, period)}
              options={EXPIRY_MINUTE_OPTIONS}
              ariaLabel={`${label} minute`}
              triggerClassName="!h-10 !min-w-0 !justify-center !px-2 !py-2 !pr-7 !text-sm !font-semibold !shadow-none"
              menuWidth={82}
              maxMenuHeight={240}
            />
            <StyledSelect
              theme="system-admin"
              value={period}
              onChange={(nextPeriod) => updateTime(hour, minute, nextPeriod)}
              options={[{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }]}
              ariaLabel={`${label} AM or PM`}
              triggerClassName="!h-10 !min-w-0 !justify-center !px-2 !py-2 !pr-7 !text-sm !font-semibold !shadow-none"
              menuWidth={82}
            />
          </div>
        </div>
      </div>
      {error && <small className="sa-announcement-error">{error}</small>}
    </div>
  );
}

function toAdminAnnouncement(post: SharedAnnouncementPost): Announcement {
  return {
    id: String(post.id),
    title: post.title,
    message: post.message,
    audience: post.audience,
    status: post.status,
    createdAt: post.date,
  };
}

function isSystemAnnouncement(post: SharedAnnouncementPost) {
  return post.source === "system-admin";
}

function readSystemAnnouncements() {
  return (readAnnouncementPosts() ?? []).filter(isSystemAnnouncement);
}

function readSystemBanners() {
  return readEventBanners().filter((banner) => banner.source === "system-admin");
}

function dateOffsetFromToday(offset: number, time = "00:00") {
  const date = new Date();
  const [hours, minutes] = time.split(":").map(Number);
  date.setDate(date.getDate() + offset);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function createSystemAnnouncementDemoPosts(existingPosts: SharedAnnouncementPost[]) {
  const firstId = Math.max(Date.now(), ...existingPosts.map((post) => post.id + 1));
  const samples: Array<{
    title: string;
    message: string;
    category: string;
    audience: string;
    status: SharedAnnouncementPost["status"];
    dayOffset: number;
    priority?: string;
    time?: string;
    attachmentName?: string;
  }> = [
    { title: "Year-end appraisal timeline", message: "Self reviews close on 15 December. Managers submit ratings by 22 December; calibration runs the week after.", category: "Policy", audience: "All users", status: "Published", dayOffset: -17, priority: "High" },
    { title: "Annual company offsite — Coorg", message: "Our annual offsite is on 16–17 January. Travel and stay are covered; RSVP on the form shared by HR.", category: "Events", audience: "All users", status: "Published", dayOffset: -22, priority: "Medium" },
    { title: "January company town hall", message: "Join the leadership team for the quarterly company update and Q&A.", category: "Events", audience: "All users", status: "Published", dayOffset: -16, priority: "Medium" },
    { title: "Wellness afternoon", message: "Take part in a guided wellness session and team activities at the Bengaluru office.", category: "Events", audience: "All users", status: "Published", dayOffset: -16, priority: "Low" },
    { title: "Engineering hackathon", message: "Teams will build and demo small improvements to our internal tools.", category: "Events", audience: "Employees", status: "Published", dayOffset: -16, priority: "Medium" },
    { title: "December payroll schedule", message: "December salaries will be credited on 31 December. Submit reimbursements by 24 December.", category: "HR", audience: "HR Admins", status: "Published", dayOffset: -24, priority: "High" },
    { title: "New hybrid work policy", message: "From January, teams work from office Tuesday to Thursday. Details in the policy document.", category: "Policy", audience: "All users", status: "Scheduled", dayOffset: 1, time: "09:00", priority: "High" },
    { title: "Holiday calendar 2027", message: "Draft of next year's holiday calendar for review.", category: "Company", audience: "Managers", status: "Draft", dayOffset: 1, priority: "Low" },
    { title: "Year-end finance close", message: "Complete outstanding reconciliations and submit final expense reports before the year-end close.", category: "HR", audience: "HR Admins", status: "Scheduled", dayOffset: 1, time: "10:00", priority: "High" },
    { title: "January HR onboarding briefing", message: "HR and managers will review the January onboarding plan and new-joiner schedule.", category: "Company", audience: "Managers", status: "Scheduled", dayOffset: 2, time: "09:30", priority: "Medium" },
    { title: "New-year policies overview", message: "A summary of policy updates taking effect in January will be shared with all teams.", category: "Policy", audience: "All users", status: "Scheduled", dayOffset: 3, time: "10:00", priority: "High" },
    { title: "Quarterly planning kickoff", message: "Department leads will align on priorities and delivery plans for the first quarter.", category: "Company", audience: "Managers", status: "Scheduled", dayOffset: 7, time: "11:00", priority: "Medium" },
    { title: "Remote work FAQ", message: "Draft answers to common questions about the updated hybrid work policy.", category: "Policy", audience: "All users", status: "Draft", dayOffset: 2, priority: "High" },
    { title: "Learning and development week", message: "A draft schedule of workshops and learning sessions for the new year.", category: "Events", audience: "All users", status: "Draft", dayOffset: 3, priority: "Low" },
    { title: "Benefits enrollment reminder", message: "Draft reminder with the enrollment window, provider information, and support contacts.", category: "HR", audience: "HR Admins", status: "Draft", dayOffset: 4, priority: "Medium" },
  ];

  return samples.map((sample, index) => {
    const sampleDate = dateOffsetFromToday(sample.dayOffset, sample.time);
    const localDate = `${sampleDate.getFullYear()}-${String(sampleDate.getMonth() + 1).padStart(2, "0")}-${String(sampleDate.getDate()).padStart(2, "0")}`;
    const scheduledAt = sampleDate.toISOString();
    return {
      id: firstId + index,
      title: sample.title,
      message: sample.message,
      category: sample.category,
      priority: sample.priority,
      date: sample.status === "Scheduled" ? scheduledAt : localDate,
      audience: sample.audience,
      views: 0,
      status: sample.status,
      scheduledAt: sample.status === "Scheduled" ? scheduledAt : undefined,
      source: "system-admin" as const,
      demo: true,
    };
  });
}

function createSystemAnnouncementDemoBanner(): EventBanner {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420"><defs><linearGradient id="bg" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f0a36d"/><stop offset="1" stop-color="#582d1c"/></linearGradient></defs><rect width="1200" height="420" rx="32" fill="url(#bg)"/><circle cx="1020" cy="80" r="220" fill="#ffffff" opacity=".08"/><text x="72" y="185" fill="#fff7ef" font-family="Arial,sans-serif" font-size="54" font-weight="700">People First. Better Together.</text><text x="76" y="250" fill="#ffddc3" font-family="Arial,sans-serif" font-size="28">Sample announcement banner</text></svg>`;
  const createdAt = new Date().toISOString();
  return {
    id: "system-admin-demo-event-banner",
    title: "People First. Better Together.",
    description: "Sample banner preview for platform event overlays.",
    imageDataUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    audience: "HR Admins",
    expiresAt: dateOffsetFromToday(14).toISOString(),
    createdAt,
    createdBy: "Platform Administrator",
    createdByUserKey: "system-admin",
    source: "system-admin",
    demo: true,
  };
}

function ensureSystemAnnouncementDemoData() {
  try {
    if (window.localStorage.getItem(SYSTEM_ANNOUNCEMENT_DEMO_SEEDED_KEY) === "1") return;
    const storedPosts = readAnnouncementPosts();
    if (storedPosts === null && window.localStorage.getItem(ANNOUNCEMENT_POSTS_STORAGE_KEY) !== null) return;
    const allPosts = storedPosts ?? [];
    const realPosts = allPosts.filter((post) => !(post.source === "system-admin" && post.demo));
    if (!saveAnnouncementPosts([...createSystemAnnouncementDemoPosts(realPosts), ...realPosts])) return;

    const allBanners = readEventBanners();
    if (!allBanners.some((banner) => banner.source === "system-admin" && banner.demo)) {
      writeEventBanners([createSystemAnnouncementDemoBanner(), ...allBanners]);
    }
    window.localStorage.setItem(SYSTEM_ANNOUNCEMENT_DEMO_SEEDED_KEY, "1");
  } catch (error) {
    console.error("Could not initialize System Admin announcement demo data.", error);
  }
}

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => typeof reader.result === "string"
      ? resolve(reader.result)
      : reject(new Error("The selected file is not a valid image."));
    reader.readAsDataURL(file);
  });
}

function safeLink(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function audienceForBanner(banner: EventBanner) {
  return banner.audience || "All users";
}

export default function SystemAnnouncements({ setData }: PageProps) {
  const [activeTab, setActiveTab] = useState<"announcements" | "banners">("announcements");
  const [announcements, setAnnouncements] = useState(readSystemAnnouncements);
  const [banners, setBanners] = useState(readSystemBanners);
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncementForm);
  const [formErrors, setFormErrors] = useState<AnnouncementFormErrors>({});
  const [bannerForm, setBannerForm] = useState(emptyBannerForm);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<number | null>(null);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [viewingBanner, setViewingBanner] = useState<EventBanner | null>(null);
  const [bannerModal, setBannerModal] = useState<"view" | null>(null);
  const [bannerDetailsOpen, setBannerDetailsOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState<EventBanner | null>(null);
  const [dialog, setDialog] = useState<AnnouncementDialogState>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [bannerHistorySearch, setBannerHistorySearch] = useState("");
  const [bannerAudienceFilter, setBannerAudienceFilter] = useState("All audiences");
  const imageInput = useRef<HTMLInputElement>(null);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const announcementFormRef = useRef<HTMLElement>(null);

  function resetAnnouncementFilters() {
    setSearch("");
    setStatusFilter("All");
    setDateFilter("");
    setCategoryFilter(null);
  }

  function resetBannerHistoryFilters() {
    setBannerHistorySearch("");
    setBannerAudienceFilter("All audiences");
  }

  useEffect(() => {
    const refreshAnnouncements = () => {
      const posts = readSystemAnnouncements();
      setAnnouncements(posts);
      setData((current) => ({ ...current, announcements: posts.map(toAdminAnnouncement) }));
    };
    const refreshBanners = () => setBanners(readSystemBanners());
    const refreshForStorage = (event: StorageEvent) => {
      if (event.key === ANNOUNCEMENT_POSTS_STORAGE_KEY || event.key === null) refreshAnnouncements();
      if (event.key === EVENT_BANNERS_STORAGE_KEY || event.key === null) refreshBanners();
    };
    window.addEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refreshAnnouncements);
    window.addEventListener(EVENT_BANNERS_UPDATED_EVENT, refreshBanners);
    window.addEventListener("storage", refreshForStorage);
    const refreshTimer = window.setTimeout(() => {
      ensureSystemAnnouncementDemoData();
      refreshAnnouncements();
      refreshBanners();
      setClock(Date.now());
    }, 0);
    const clockTimer = window.setInterval(() => setClock(Date.now()), 1_000);
    return () => {
      window.clearTimeout(refreshTimer);
      window.clearInterval(clockTimer);
      window.removeEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refreshAnnouncements);
      window.removeEventListener(EVENT_BANNERS_UPDATED_EVENT, refreshBanners);
      window.removeEventListener("storage", refreshForStorage);
    };
  }, [setData]);

  function updateAnnouncementForm<K extends keyof AnnouncementForm>(key: K, value: AnnouncementForm[K]) {
    setAnnouncementForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => ({
      ...current,
      required: undefined,
      ...(key === "title" ? { title: undefined } : {}),
      ...(key === "message" ? { message: undefined } : {}),
      ...(key === "publishDate" ? { publishDate: undefined } : {}),
      ...(key === "expiresAt" ? { expiresAt: undefined } : {}),
    }));
  }

  function persistAnnouncements(allPosts: SharedAnnouncementPost[]) {
    if (!saveAnnouncementPosts(allPosts)) {
      showGlobalToast("Announcement changes could not be saved in this browser.", "error");
      return false;
    }
    const systemPosts = allPosts.filter(isSystemAnnouncement);
    setAnnouncements(systemPosts);
    setData((current) => ({ ...current, announcements: systemPosts.map(toAdminAnnouncement) }));
    return true;
  }

  function saveAnnouncement(status: "Draft" | "Published" | "Scheduled") {
    const errors: AnnouncementFormErrors = {};
    const title = announcementForm.title.trim();
    const message = announcementForm.message.trim();
    if (!title) errors.title = "Enter an announcement title.";
    else if (title.length > 90) errors.title = "Keep the title under 90 characters.";
    if (!message) errors.message = "Write the message employees will read.";
    if (status !== "Draft" && (!announcementForm.category || !announcementForm.priority || !announcementForm.audience)) {
      errors.required = "Complete the announcement type, priority, and audience first.";
    }
    const publishTime = timeParts(announcementForm.publishHour, announcementForm.publishMinute, announcementForm.publishPeriod);
    if (status === "Scheduled") {
      if (!publishTime) errors.publishDate = "Select a valid publish date and time.";
      const scheduledDate = publishTime
        ? new Date(`${announcementForm.publishDate}T${publishTime}:00`)
        : null;
      if (!errors.publishDate && (!scheduledDate || !Number.isFinite(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now())) {
        errors.publishDate = "Choose a future date and time.";
      }
    }
    const expiresDate = announcementForm.expiresAt
      ? new Date(announcementForm.expiresAt)
      : null;
    if (!expiresDate || !Number.isFinite(expiresDate.getTime()) || expiresDate.getTime() <= Date.now()) {
      errors.expiresAt = "Choose an expiry date and time in the future.";
    } else if (status === "Scheduled" && publishTime) {
      const scheduledDate = new Date(`${announcementForm.publishDate}T${publishTime}:00`);
      if (expiresDate.getTime() <= scheduledDate.getTime()) {
        errors.expiresAt = "Expiry must be after the scheduled publish time.";
      }
    }
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    const scheduledDate = status === "Scheduled" ? new Date(`${announcementForm.publishDate}T${publishTime}:00`) : null;
    const scheduledAt = scheduledDate?.toISOString() ?? "";

    const existingPosts = readAnnouncementPosts() ?? [];
    const currentPost = editingAnnouncementId === null
      ? undefined
      : existingPosts.find((post) => post.id === editingAnnouncementId);
    const id = editingAnnouncementId ?? Math.max(Date.now(), ...existingPosts.map((post) => post.id + 1));
    const now = new Date().toISOString();
    const post: SharedAnnouncementPost = {
      id,
      title,
      message,
      category: announcementForm.category,
      priority: announcementForm.priority,
      attachmentName: announcementForm.attachmentName || undefined,
      date: status === "Published" ? now : status === "Scheduled" ? scheduledAt : `${announcementForm.publishDate}T00:00:00`,
      audience: announcementForm.audience,
      views: 0,
      status,
      source: "system-admin",
      scheduledAt: status === "Scheduled" ? scheduledAt : undefined,
      expiresAt:
        expiresDate && Number.isFinite(expiresDate.getTime())
          ? expiresDate.toISOString()
          : undefined,
    };
    const nextPosts = currentPost
      ? existingPosts.map((item) => item.id === id ? post : item)
      : [post, ...existingPosts];
    if (!persistAnnouncements(nextPosts)) return;
    setAnnouncementForm(emptyAnnouncementForm());
    setFormErrors({});
    setEditingAnnouncementId(null);
    if (attachmentInput.current) attachmentInput.current.value = "";
    showGlobalToast(status === "Published" ? "Announcement published for its selected audience." : status === "Scheduled" ? "Announcement scheduled." : "Announcement saved as a draft.");
  }

  function editAnnouncement(post: SharedAnnouncementPost) {
    const scheduledDate = post.scheduledAt ? new Date(post.scheduledAt) : null;
    const postDate = scheduledDate ? localDateTimeValue(scheduledDate) : post.date;
    const hour24 = scheduledDate ? scheduledDate.getHours() : 0;
    const expiresDate = post.expiresAt ? new Date(post.expiresAt) : null;
    setAnnouncementForm({
      title: post.title,
      message: post.message,
      category: post.category,
      priority: post.priority ?? "Medium",
      audience: post.audience,
      publishDate: postDate.slice(0, 10),
      publishHour: post.scheduledAt ? String(hour24 % 12 || 12).padStart(2, "0") : "",
      publishMinute: scheduledDate ? String(scheduledDate.getMinutes()).padStart(2, "0") : "",
      publishPeriod: post.scheduledAt ? (hour24 >= 12 ? "PM" : "AM") : "",
      expiresAt:
        expiresDate && Number.isFinite(expiresDate.getTime())
          ? localDateTimeValue(expiresDate)
          : defaultAnnouncementExpiry(),
      attachmentName: post.attachmentName ?? "",
    });
    setFormErrors({});
    setEditingAnnouncementId(post.id);
    setDialog(null);
    announcementFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function changeAnnouncementStatus(post: SharedAnnouncementPost) {
    const allPosts = readAnnouncementPosts() ?? [];
    const status: SharedAnnouncementPost["status"] = post.status === "Published" ? "Draft" : "Published";
    const now = new Date();
    const currentExpiry = post.expiresAt ? Date.parse(post.expiresAt) : NaN;
    if (
      status === "Published" &&
      post.expiresAt &&
      (!Number.isFinite(currentExpiry) || currentExpiry <= now.getTime())
    ) {
      showGlobalToast("Set a future expiry date before publishing this announcement.", "error");
      editAnnouncement(post);
      return;
    }
    const updated = allPosts.map((item) => item.id === post.id
      ? {
          ...item,
          status,
          date: status === "Published" ? now.toISOString() : item.date,
          scheduledAt: undefined,
          expiresAt:
            status === "Published" && !item.expiresAt
              ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
              : item.expiresAt,
        }
      : item);
    if (persistAnnouncements(updated)) {
      showGlobalToast(status === "Published" ? "Announcement published." : "Announcement moved to drafts.");
    }
  }

  function deleteAnnouncement(post: SharedAnnouncementPost) {
    const allPosts = readAnnouncementPosts() ?? [];
    if (persistAnnouncements(allPosts.filter((item) => item.id !== post.id))) {
      setDialog(null);
      showGlobalToast("Announcement deleted.");
    }
  }

  function updateAnnouncementFromDialog(
    post: SharedAnnouncementPost,
    values: Pick<SharedAnnouncementPost, "title" | "message" | "category" | "audience" | "date" | "status" | "priority" | "expiresAt">,
  ) {
    const allPosts = readAnnouncementPosts() ?? [];
    const previousScheduledDate = post.scheduledAt ? new Date(post.scheduledAt) : null;
    const scheduledTime = previousScheduledDate
      ? localDateTimeValue(previousScheduledDate).slice(11, 16)
      : "09:00";
    const scheduledDate = values.status === "Scheduled"
      ? new Date(`${values.date.slice(0, 10)}T${scheduledTime}:00`)
      : null;
    if (scheduledDate && (!Number.isFinite(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now())) {
      showGlobalToast("Choose a future date for a scheduled announcement.", "error");
      return;
    }
    const expiry = values.expiresAt ? Date.parse(values.expiresAt) : NaN;
    if (
      values.status !== "Draft" &&
      (!Number.isFinite(expiry) ||
        expiry <= Date.now() ||
        (scheduledDate && expiry <= scheduledDate.getTime()))
    ) {
      showGlobalToast("Choose an expiry time after the announcement is published.", "error");
      return;
    }
    const scheduledAt = scheduledDate?.toISOString();
    const updated = allPosts.map((item) => item.id === post.id
      ? {
          ...item,
          ...values,
          expiresAt: values.expiresAt
            ? new Date(values.expiresAt).toISOString()
            : undefined,
          date: scheduledAt ?? values.date,
          scheduledAt,
        }
      : item);
    if (persistAnnouncements(updated)) {
      setDialog(null);
      showGlobalToast(`Announcement “${values.title}” updated.`);
    }
  }

  async function selectBannerImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showGlobalToast("Choose a JPG, PNG, or WEBP image.", "error");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      showGlobalToast("The banner image must be 1.5 MB or smaller.", "error");
      event.target.value = "";
      return;
    }
    try {
      const imageDataUrl = await readImage(file);
      setBannerForm((current) => ({ ...current, imageDataUrl, fileName: file.name }));
    } catch (error) {
      showGlobalToast(error instanceof Error ? error.message : "Could not read the selected image.", "error");
    }
  }

  function saveBanner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = bannerForm.title.trim();
    const expiresAt = new Date(bannerForm.expiresAt);
    if (!title || !bannerForm.imageDataUrl) {
      showGlobalToast("Add a banner title and upload an image.", "error");
      return;
    }
    if (!Number.isFinite(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      showGlobalToast("Choose an expiry time in the future.", "error");
      return;
    }
    if (!safeLink(bannerForm.link.trim())) {
      showGlobalToast("Use a valid http:// or https:// event link.", "error");
      return;
    }

    const allBanners = readEventBanners();
    const previousBanner = editingBannerId
      ? allBanners.find((banner) => banner.id === editingBannerId)
      : undefined;
    const createdAt = new Date().toISOString();
    const nextBanner: EventBanner = {
      id: editingBannerId ?? idFor("SA-BN"),
      title,
      description: bannerForm.description.trim(),
      imageDataUrl: bannerForm.imageDataUrl,
      link: bannerForm.link.trim() || undefined,
      audience: bannerForm.audience,
      expiresAt: expiresAt.toISOString(),
      createdAt: previousBanner?.createdAt ?? createdAt,
      createdBy: "Platform Administrator",
      createdByUserKey: "system-admin",
      source: "system-admin",
      demo: previousBanner?.demo,
    };
    const nextBanners = editingBannerId
      ? allBanners.map((banner) => banner.id === editingBannerId ? nextBanner : banner)
      : [nextBanner, ...allBanners];
    try {
      writeEventBanners(nextBanners);
      setBanners(nextBanners.filter((banner) => banner.source === "system-admin"));
      setBannerForm(emptyBannerForm());
      setEditingBannerId(null);
      setBannerModal(null);
      setViewingBanner(null);
      if (imageInput.current) imageInput.current.value = "";
      showGlobalToast(editingBannerId ? "Announcement banner updated." : "Announcement banner is live for its selected audience.");
    } catch (error) {
      console.error("Could not save the platform announcement banner.", error);
      showGlobalToast("Announcement banner could not be saved. Try a smaller image or free up browser storage.", "error");
    }
  }

  function editBanner(banner: EventBanner) {
    setBannerForm({
      title: banner.title,
      description: banner.description,
      link: banner.link ?? "",
      audience: audienceForBanner(banner),
      expiresAt: localDateTimeValue(new Date(banner.expiresAt)),
      imageDataUrl: banner.imageDataUrl,
      fileName: "Current image — upload to replace",
    });
    setEditingBannerId(banner.id);
    setBannerDetailsOpen(false);
    setBannerModal(null);
    window.setTimeout(() => {
      document.getElementById("sa-banner-compose")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function deleteBanner(banner: EventBanner) {
    setBannerToDelete(banner);
  }

  function confirmDeleteBanner() {
    if (!bannerToDelete) return;
    try {
      const removedAt = new Date().toISOString();
      const updated = readEventBanners().map((item) => item.id === bannerToDelete.id ? { ...item, deletedAt: removedAt } : item);
      writeEventBanners(updated);
      setBanners(updated.filter((item) => item.source === "system-admin"));
      setBannerToDelete(null);
      showGlobalToast("Announcement banner removed.");
    } catch (error) {
      console.error("Could not remove the platform announcement banner.", error);
      showGlobalToast("Announcement banner could not be removed. Please try again.", "error");
    }
  }

  const publishedAnnouncements = announcements.filter((post) => effectiveAnnouncementStatus(post, clock) === "Published");
  const scheduledAnnouncements = announcements.filter((post) => post.status === "Scheduled");
  const draftAnnouncements = announcements.filter((post) => post.status === "Draft");
  const expiredAnnouncements = announcements.filter((post) => effectiveAnnouncementStatus(post, clock) === "Expired");
  const activeAudienceCount = new Set(publishedAnnouncements.map((post) => post.audience)).size;
  const audienceLabels = ["All users", "Organization Admins", "HR Admins", "Managers", "Employees"];
  const audienceAliases: Record<string, string> = {
    "all users": "All users",
    "organization admin": "Organization Admins",
    "organization admins": "Organization Admins",
    "org admin": "Organization Admins",
    "org admins": "Organization Admins",
    "hr admin": "HR Admins",
    "hr admins": "HR Admins",
    manager: "Managers",
    managers: "Managers",
    "all employees": "Employees",
    employee: "Employees",
    employees: "Employees",
  };
  const audienceCounts = new Map<string, number>();
  audienceLabels.forEach((audience) => audienceCounts.set(audience, 0));
  const otherAudienceCounts = new Map<string, number>();
  publishedAnnouncements.forEach((post) => {
    const rawAudience = post.audience.trim();
    const audience = audienceAliases[rawAudience.toLowerCase()];
    const counts = audience ? audienceCounts : otherAudienceCounts;
    const key = audience ?? rawAudience;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  const audienceBreakdown = [...audienceCounts]
    .map(([audience, count]) => ({ audience, count }))
  const otherAudienceCount = [...otherAudienceCounts.values()].reduce((total, count) => total + count, 0);
  if (otherAudienceCount) audienceBreakdown.push({ audience: "Other audiences", count: otherAudienceCount });
  const categories = CATEGORY_TILES.map(({ name }) => ({
    name,
    count: announcements.filter((post) => {
      const category = post.category.toLowerCase();
      if (name === "Events") return category === "event" || category === "events";
      if (name === "Others") return !["general", "policy", "hr", "company", "event", "events"].includes(category);
      return category === name.toLowerCase();
    }).length,
  }));
  const recentActivities = [...announcements]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, 7)
    .map((post) => {
      const status = effectiveAnnouncementStatus(post, clock);
      return {
        id: `announcement-activity-${post.id}`,
        title: status === "Published" ? "Announcement published" : status === "Scheduled" ? "Announcement scheduled" : status === "Expired" ? "Announcement expired" : "Announcement saved",
        description: post.title,
        user: "Platform Administrator",
        time: shortDate(post.date),
        icon: status === "Scheduled" ? CalendarClock : status === "Draft" ? Pencil : Send,
        tone: status === "Draft" ? "orange" : status === "Scheduled" ? "blue" : "green",
      };
    });
  const categoryOptions = announcementForm.category && !CATEGORIES.includes(announcementForm.category)
    ? [...CATEGORIES, announcementForm.category]
    : CATEGORIES;
  const canPublish = Boolean(
    announcementForm.title.trim() && announcementForm.message.trim() &&
    announcementForm.category && announcementForm.priority && announcementForm.audience &&
    announcementForm.expiresAt,
  );
  const editingAnnouncement = announcements.find((post) => post.id === editingAnnouncementId);
  const filteredAnnouncements = announcements
    .filter((post) => statusFilter === "All" || effectiveAnnouncementStatus(post, clock) === statusFilter)
    .filter((post) => {
      if (!categoryFilter) return true;
      const category = post.category.toLowerCase();
      if (categoryFilter === "Events") return category === "event" || category === "events";
      if (categoryFilter === "Others") return !["general", "policy", "hr", "company", "event", "events"].includes(category);
      return category === categoryFilter.toLowerCase();
    })
    .filter((post) => !dateFilter || post.date.slice(0, 10) === dateFilter)
    .filter((post) => {
      const query = search.trim().toLowerCase();
      return !query || `${post.title} ${post.message} ${post.category} ${post.audience}`.toLowerCase().includes(query);
    })
    .sort((first, second) => second.date.localeCompare(first.date));
  const liveBanners = banners.filter((banner) =>
    !banner.deletedAt && !banner.supersededAt && Date.parse(banner.expiresAt) > clock,
  ).length;
  const bannerHistoryQuery = bannerHistorySearch.trim().toLowerCase();
  const filteredBanners = [...banners]
    .filter((banner) => {
      const matchesSearch = !bannerHistoryQuery || `${banner.title} ${banner.description ?? ""}`.toLowerCase().includes(bannerHistoryQuery);
      const matchesAudience = bannerAudienceFilter === "All audiences" || audienceForBanner(banner) === bannerAudienceFilter;
      return matchesSearch && matchesAudience;
    })
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));

  return (
    <>
      <PageHeading eyebrow="PLATFORM COMMUNICATIONS" title="System Announcements" description="Create, manage, and share important platform updates with selected users." icon={Megaphone} iconTone="orange" />

      <div className="sa-announcement-tabs" role="tablist" aria-label="Platform communications">
        <button type="button" role="tab" aria-selected={activeTab === "announcements"} onClick={() => setActiveTab("announcements")} className={activeTab === "announcements" ? "active" : ""}>
          <Megaphone size={16} />Announcements
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "banners"} onClick={() => setActiveTab("banners")} className={activeTab === "banners" ? "active" : ""}>
          <ImagePlus size={16} />Announcement banners{liveBanners > 0 && <span>{liveBanners}</span>}
        </button>
      </div>

      {activeTab === "announcements" ? (
        <div className="sa-system-announcements sa-org-announcements-copy">
          <section className="sa-org-announcement-overview">
            <div className="sa-org-announcement-overview-left">
              <div className="sa-org-announcement-primary-stats" aria-label="Announcement overview">
                <MetricCard label="Total Announcements" value={announcements.length} helper="All notices" icon={Megaphone} tone="blue" />
                <MetricCard label="Active Audiences" value={activeAudienceCount} helper="Groups receiving notices" icon={Users} tone="green" />
                <MetricCard label="Active Announcements" value={publishedAnnouncements.length} helper="Currently published" icon={Users} tone="purple" />
              </div>
              <section className="sa-org-announcement-status-stats" aria-label="Announcement status counts">
                <div className="sa-org-announcement-status-grid">
                  <MetricCard label="Published" value={publishedAnnouncements.length} icon={Send} tone="blue" />
                  <MetricCard label="Scheduled" value={scheduledAnnouncements.length} icon={CalendarClock} tone="purple" />
                  <MetricCard label="Drafts" value={draftAnnouncements.length} icon={FileText} tone="orange" />
                  <MetricCard label="Expired" value={expiredAnnouncements.length} icon={Clock3} tone="amber" />
                </div>
              </section>
            </div>
            <section className="sa-panel sa-org-announcement-categories" aria-label="Announcement categories">
              <h2>Announcement Categories</h2>
              <div className="sa-org-announcement-category-grid">
                {categories.map(({ name, count }) => {
                  const tile = CATEGORY_TILES.find((category) => category.name === name);
                  const Icon = tile?.icon ?? Megaphone;
                  const selected = categoryFilter === name;
                  return (
                    <button type="button" key={name} aria-pressed={selected} onClick={() => setCategoryFilter(selected ? null : name)} className={`sa-org-announcement-category-tile tone-${tile?.tone ?? "blue"}${selected ? " selected" : ""}`}>
                      <span><Icon size={20} /></span><strong>{name}</strong><small>({count})</small>
                    </button>
                  );
                })}
              </div>
            </section>
          </section>

          <section ref={announcementFormRef} className="sa-panel sa-org-announcement-form">
            <header className="sa-org-announcement-form-heading">
              <Megaphone size={24} />
              <div>
                <h2>{editingAnnouncement ? editingAnnouncement.status === "Scheduled" ? "Review Scheduled Announcement" : "Review Announcement" : "Create Announcement"}</h2>
                {editingAnnouncement && <p>Reviewing announcement: {editingAnnouncement.title}</p>}
              </div>
              {editingAnnouncement && <button type="button" className="sa-secondary-button" onClick={() => { setEditingAnnouncementId(null); setAnnouncementForm(emptyAnnouncementForm()); setFormErrors({}); }}>Cancel Review</button>}
            </header>
            <form onSubmit={(event) => { event.preventDefault(); saveAnnouncement("Published"); }}>
              <div className="sa-org-announcement-main-fields">
                <label className="sa-form-field"><span>Title *</span><input type="text" required value={announcementForm.title} maxLength={90} onChange={(event) => updateAnnouncementForm("title", event.target.value)} placeholder="Enter announcement title..." aria-invalid={Boolean(formErrors.title)} />{formErrors.title && <small className="sa-announcement-error">{formErrors.title}</small>}</label>
                <label className="sa-form-field"><span>Message *</span><textarea required rows={3} value={announcementForm.message} onChange={(event) => updateAnnouncementForm("message", event.target.value)} placeholder="Write your announcement message..." aria-invalid={Boolean(formErrors.message)} />{formErrors.message && <small className="sa-announcement-error">{formErrors.message}</small>}</label>
              </div>
              <div className="sa-org-announcement-fields">
                <SelectField label="Announcement Type" name="category" value={announcementForm.category} onChange={(category) => updateAnnouncementForm("category", category)} options={categoryOptions.map((item) => ({ value: item, label: item }))} />
                <SelectField label="Priority" name="priority" value={announcementForm.priority} onChange={(priority) => updateAnnouncementForm("priority", priority)} options={PRIORITIES.map((item) => ({ value: item, label: item }))} />
                <SelectField label="Target Audience" name="audience" value={announcementForm.audience} onChange={(audience) => updateAnnouncementForm("audience", audience)} options={AUDIENCES.map((item) => ({ value: item, label: item }))} />
                <div className="sa-form-field"><span>Attach File (Optional)</span><div className="sa-announcement-attachment"><input ref={attachmentInput} type="file" aria-label="Choose an optional attachment" id="system-announcement-attachment" onChange={(event) => updateAnnouncementForm("attachmentName", event.target.files?.[0]?.name ?? "")} /><label htmlFor="system-announcement-attachment"><Paperclip size={14} />Browse</label><span>{announcementForm.attachmentName || "No file chosen"}</span></div></div>
              </div>
              <SystemExpiryPicker label="Announcement expires *" value={announcementForm.expiresAt} minDate={clock ? localDateTimeValue(new Date(clock + 60_000)).slice(0, 10) : undefined} error={formErrors.expiresAt} onChange={(expiresAt) => updateAnnouncementForm("expiresAt", expiresAt)} />
              {formErrors.required && <p role="alert" className="sa-announcement-error">{formErrors.required}</p>}
              <div className="sa-org-announcement-form-actions">
                <button type="button" onClick={editingAnnouncement ? () => { setEditingAnnouncementId(null); setAnnouncementForm(emptyAnnouncementForm()); setFormErrors({}); } : () => saveAnnouncement("Draft")} className="sa-org-announcement-draft-button">{editingAnnouncement ? "Back to List" : "Draft Announcement"}</button>
                <button type="submit" disabled={!canPublish} className="sa-org-announcement-publish-button"><Send size={17} />{editingAnnouncement ? "Publish Reviewed Announcement" : "Publish Announcement"}</button>
              </div>
              <section className="sa-org-announcement-schedule">
                <div className="sa-org-announcement-schedule-heading">
                  <div><span><CalendarDays size={20} /></span><div><h3>{editingAnnouncement?.status === "Scheduled" ? "Update Schedule" : "Schedule Announcement"}</h3><p>Choose when this announcement should be published.</p></div></div>
                  <button type="button" onClick={() => saveAnnouncement("Scheduled")} className="sa-org-announcement-schedule-button"><CalendarDays size={16} />Schedule Announcement</button>
                </div>
                <div className="sa-org-announcement-schedule-fields">
                  <div className="sa-form-field"><span><CalendarDays size={16} />Publish Date</span><LeaveDatePicker value={announcementForm.publishDate} onChange={(date) => updateAnnouncementForm("publishDate", date)} label="Publish date" theme="system-admin" /></div>
                  <div className="sa-form-field"><span><Clock3 size={16} />Publish Time</span><div className="sa-org-announcement-time-fields">
                    <StyledSelect theme="system-admin" value={announcementForm.publishHour} onChange={(publishHour) => updateAnnouncementForm("publishHour", publishHour)} options={HOUR_OPTIONS} ariaLabel="Publish hour" placeholder="Hour" />
                    <StyledSelect theme="system-admin" value={announcementForm.publishMinute} onChange={(publishMinute) => updateAnnouncementForm("publishMinute", publishMinute)} options={MINUTE_OPTIONS} ariaLabel="Publish minute" placeholder="Minute" />
                    <StyledSelect theme="system-admin" value={announcementForm.publishPeriod} onChange={(publishPeriod) => updateAnnouncementForm("publishPeriod", publishPeriod === "AM" || publishPeriod === "PM" ? publishPeriod : "")} options={[{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }]} ariaLabel="AM or PM" placeholder="AM/PM" />
                  </div></div>
                </div>
                {formErrors.publishDate && <p role="alert" className="sa-announcement-error">{formErrors.publishDate}</p>}
              </section>
            </form>
          </section>

          <section className="sa-org-announcement-queues">
            <AnnouncementQueue title="Scheduled Announcements" icon={CalendarClock} announcements={scheduledAnnouncements} emptyText="No announcements are scheduled." onEdit={editAnnouncement} onDelete={(post) => setDialog({ type: "delete", post })} onPublish={(post) => changeAnnouncementStatus(post)} />
            <AnnouncementQueue title="Draft Announcements" icon={FileText} announcements={draftAnnouncements} emptyText="No saved drafts." onEdit={editAnnouncement} onDelete={(post) => setDialog({ type: "delete", post })} />
          </section>

          <section className="sa-panel sa-org-announcement-list">
            <div className="sa-org-announcement-list-heading">
              <div><span><Megaphone size={20} /></span><div><h2>All Announcements</h2><p>Browse and manage platform announcements</p></div></div>
              <div className="sa-org-announcement-filters">
                <div className="sa-form-field"><span>Status</span><StyledSelect theme="system-admin" value={statusFilter} onChange={setStatusFilter} options={["All", "Published", "Expired", "Scheduled", "Draft"].map((status) => ({ value: status, label: status === "All" ? "All statuses" : status }))} ariaLabel="Filter announcements by status" /></div>
                <div className="sa-form-field"><span>Date</span><LeaveDatePicker value={dateFilter} onChange={setDateFilter} label="Filter announcements by date" placeholder="All dates" theme="system-admin" /></div>
                <label className="sa-form-field"><span>Search</span><span className="sa-org-announcement-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search announcements..." /></span></label>
                <div className="sa-form-field"><span>Actions</span><button type="button" className="sa-request-reset sa-announcement-filter-reset" aria-label="Reset filters" onClick={resetAnnouncementFilters} disabled={!search && statusFilter === "All" && !dateFilter && categoryFilter === null}><RotateCcw size={14} />Reset Filter</button></div>
              </div>
            </div>
            <div className="sa-org-announcement-table-frame">
              <div className="sa-org-announcement-table">
                <div className="sa-org-announcement-table-head" role="row">
                  {["Title", "Category", "Date", "Audience", "Status", "Actions"].map((heading) => <span key={heading} role="columnheader">{heading}</span>)}
                </div>
                <div className="sa-org-announcement-table-body" role="rowgroup">
                  {filteredAnnouncements.map((post) => (
                    <div className="sa-org-announcement-table-row" role="row" key={post.id}>
                      <span role="cell" title={post.title}>{post.title}</span><span role="cell">{post.category}</span><span role="cell">{shortDate(post.date)}</span><span role="cell">{post.audience}</span><span role="cell"><StatusBadge status={effectiveAnnouncementStatus(post, clock)} /></span>
                      <span role="cell" className="sa-org-announcement-row-actions sa-org-management-actions">
                        <button type="button" className="sa-icon-button sa-org-view-action" aria-label={`View ${post.title}`} title="View announcement" onClick={() => setDialog({ type: "view", post })}><Eye size={16} /></button>
                        <button type="button" className="sa-icon-button sa-org-edit-action" aria-label={`Edit ${post.title}`} title="Edit announcement" onClick={() => setDialog({ type: "edit", post })}><Pencil size={16} /></button>
                        <button type="button" className="sa-icon-button sa-org-suspend-action" aria-label={`Delete ${post.title}`} title="Delete announcement" onClick={() => setDialog({ type: "delete", post })}><Trash2 size={16} /></button>
                      </span>
                    </div>
                  ))}
                  {!filteredAnnouncements.length && <div className="sa-org-announcement-empty-row">No announcements found.</div>}
                </div>
              </div>
            </div>
          </section>

          <section className="sa-org-announcement-bottom">
            <section className="sa-panel sa-org-announcement-recent">
              <header><Clock3 size={23} /><h2>Recent Activity</h2></header>
              <div className="sa-org-announcement-recent-list">
                {recentActivities.map((activity) => {
                  const Icon = activity.icon;
                  return <article key={activity.id}><span className={`tone-${activity.tone}`}><Icon size={19} /></span><div><strong>{activity.title}</strong><p>{activity.description}</p><small>{activity.user} · {activity.time}</small></div></article>;
                })}
                {!recentActivities.length && <p>No recent announcement activity.</p>}
              </div>
            </section>
            <section className="sa-panel sa-org-announcement-audience">
              <header>
                <Users size={23} />
                <div>
                  <h2>Audience Breakdown</h2>
                  <p>Published announcements by target group</p>
                </div>
              </header>
              <div className="sa-org-announcement-audience-list">
                {audienceBreakdown.map((item) => {
                  const share = publishedAnnouncements.length
                    ? Math.round((item.count / publishedAnnouncements.length) * 100)
                    : 0;
                  return (
                    <article key={item.audience}>
                      <div className="sa-org-announcement-audience-label">
                        <strong>{item.audience}</strong>
                        <span>{item.count}</span>
                      </div>
                      <div className="sa-org-announcement-audience-track">
                        <span style={{ width: `${share}%` }} />
                      </div>
                      <small>{share}% of published announcements</small>
                    </article>
                  );
                })}
              </div>
            </section>
          </section>
          {dialog && <SystemAnnouncementDialog state={dialog} now={clock} onClose={() => setDialog(null)} onEdit={(post) => { setDialog(null); editAnnouncement(post); }} onDelete={deleteAnnouncement} onSaveEdit={updateAnnouncementFromDialog} />}
        </div>
      ) : (
        <div className="sa-system-banners">
          <section id="sa-banner-compose" className="sa-panel sa-system-banner-compose">
            <div className="sa-panel-heading">
              <div className="sa-heading-title"><ImagePlus className="sa-panel-heading-icon sa-insight-icon-orange" size={20} /><div><h2 style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif', fontSize: "20px", fontWeight: 700, lineHeight: "30px", letterSpacing: "normal" }}>{editingBannerId ? "Edit announcement banner" : "Create announcement banner"}</h2><p>Upload a banner and target a user group.</p></div></div>
            </div>
            <form onSubmit={saveBanner}>
              <div className="sa-form-grid">
                <label className="sa-form-field"><span>Banner title</span><input name="bannerTitle" value={bannerForm.title} onChange={(event) => setBannerForm((current) => ({ ...current, title: event.target.value }))} maxLength={90} required /></label>
                <SelectField label="Target audience" name="bannerAudience" value={bannerForm.audience} onChange={(audience) => setBannerForm((current) => ({ ...current, audience }))} options={AUDIENCES.map((item) => ({ value: item, label: item }))} />
                <label className="sa-form-field sa-field-wide"><span>Banner description (optional)</span><textarea name="bannerDescription" rows={3} value={bannerForm.description} onChange={(event) => setBannerForm((current) => ({ ...current, description: event.target.value }))} maxLength={2000} /></label>
                <label className="sa-form-field"><span>Related link (optional)</span><input type="url" value={bannerForm.link} onChange={(event) => setBannerForm((current) => ({ ...current, link: event.target.value }))} placeholder="https://..." /></label>
                <SystemExpiryPicker label="Banner expires *" value={bannerForm.expiresAt} minDate={clock ? localDateTimeValue(new Date(clock + 60_000)).slice(0, 10) : undefined} className="sa-field-wide" onChange={(expiresAt) => setBannerForm((current) => ({ ...current, expiresAt }))} />
                <div className="sa-form-field sa-field-wide"><span>Banner image (JPG, PNG, WEBP · max 1.5 MB)</span><span className="sa-system-banner-file"><input id="system-announcement-banner-image" ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void selectBannerImage(event)} /><label htmlFor="system-announcement-banner-image"><Upload size={15} />{bannerForm.fileName || "Choose banner image"}</label></span></div>
              </div>
              {bannerForm.imageDataUrl && <div className="sa-system-banner-preview"><img src={bannerForm.imageDataUrl} alt="Announcement banner preview" /></div>}
              <div className="sa-form-actions">
                {editingBannerId && <button type="button" className="sa-secondary-button" onClick={() => { setEditingBannerId(null); setBannerForm(emptyBannerForm()); if (imageInput.current) imageInput.current.value = ""; }}>Cancel edit</button>}
                <button type="submit" className="sa-primary-button"><ImagePlus size={15} />{editingBannerId ? "Save banner" : "Publish banner"}</button>
              </div>
            </form>
          </section>

          <section className="sa-panel sa-system-banner-history sa-system-banner-history-org">
            <div className="sa-banner-history-heading-row">
              <div className="sa-system-banner-history-title"><CalendarClock size={20} /><h2>Banner History</h2></div>
              <div className="sa-banner-history-toolbar">
                <label className="sa-banner-history-search"><Search size={15} /><input value={bannerHistorySearch} onChange={(event) => setBannerHistorySearch(event.target.value)} placeholder="Search banner history..." /></label>
                  <StyledSelect
                    ariaLabel="Filter banner target audience"
                    theme="system-admin"
                    value={bannerAudienceFilter}
                    options={[{ value: "All audiences", label: "All Audiences" }, ...AUDIENCES.map((audience) => ({ value: audience, label: audience }))]}
                    onChange={setBannerAudienceFilter}
                    triggerClassName="sa-banner-audience-filter-trigger"
                    menuWidth={168}
                    maxMenuHeight={300}
                  />
                  <button type="button" className="sa-request-reset sa-banner-history-reset" aria-label="Reset banner filters" onClick={resetBannerHistoryFilters} disabled={!bannerHistorySearch && bannerAudienceFilter === "All audiences"}><RotateCcw size={14} />Reset Filter</button>
              </div>
            </div>
            <div className="sa-system-banner-history-table">
              <div className="sa-system-banner-history-table-head">
                <table>
                  <colgroup><col className="sa-banner-col-banner" /><col className="sa-banner-col-title" /><col className="sa-banner-col-audience" /><col className="sa-banner-col-expires" /><col className="sa-banner-col-status" /><col className="sa-banner-col-actions" /></colgroup>
                  <thead><tr><th>Banner</th><th>Title</th><th>Target Audience</th><th>Expires</th><th>Status</th><th className="sa-system-banner-history-center">Actions</th></tr></thead>
                </table>
              </div>
              <div
                className="sa-system-banner-history-table-body"
                style={{
                  height: "auto",
                  minHeight: 0,
                  maxHeight: BANNER_HISTORY_ROW_HEIGHT * BANNER_HISTORY_VISIBLE_ROWS,
                  overflowY: "auto",
                }}
              >
                <table>
                  <colgroup><col className="sa-banner-col-banner" /><col className="sa-banner-col-title" /><col className="sa-banner-col-audience" /><col className="sa-banner-col-expires" /><col className="sa-banner-col-status" /><col className="sa-banner-col-actions" /></colgroup>
                  <tbody>
                    {filteredBanners.length > 0 ? filteredBanners.map((banner) => {
                      const isLive = !banner.deletedAt && !banner.supersededAt && Date.parse(banner.expiresAt) > clock;
                      const status = banner.deletedAt ? "Removed" : banner.supersededAt ? "Replaced" : isLive ? "Live" : "Expired";
                      return (
                        <tr key={banner.id}>
                          <td><div className="sa-system-banner-history-banner"><img src={banner.imageDataUrl} alt="" /></div></td>
                          <td className="sa-system-banner-history-title-cell" title={banner.title}>{banner.title}</td>
                          <td>{audienceForBanner(banner)}</td>
                          <td>{new Date(banner.expiresAt).toLocaleString()}</td>
                          <td><span className={`sa-system-banner-history-status sa-system-banner-history-status-${status.toLowerCase()}`}>{status}</span></td>
                          <td><div className="sa-system-banner-history-actions sa-org-management-actions"><button type="button" className="sa-icon-button sa-org-view-action" aria-label={`View ${banner.title}`} title="View banner" onClick={() => { setViewingBanner(banner); setBannerDetailsOpen(false); setBannerModal("view"); }}><Eye size={16} /></button><button type="button" className="sa-icon-button sa-org-edit-action" aria-label={`Edit ${banner.title}`} title={isLive ? "Edit banner" : "Only live banners can be edited"} disabled={!isLive} onClick={() => editBanner(banner)}><Pencil size={16} /></button><button type="button" className="sa-icon-button sa-org-suspend-action" aria-label={`Remove ${banner.title}`} title={isLive ? "Remove banner" : "Only live banners can be removed"} disabled={!isLive} onClick={() => deleteBanner(banner)}><Trash2 size={16} /></button></div></td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan={6} className="sa-system-banner-history-empty">Uploaded banners will appear here.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
      {bannerModal === "view" && viewingBanner && createPortal(
        <>
          <div className="sa-banner-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setBannerModal(null); setBannerDetailsOpen(false); } }}>
            <section role="dialog" aria-modal="true" aria-label="Announcement banner preview" className="sa-banner-preview-modal" onMouseDown={(event) => event.stopPropagation()}>
              <header><p>Posted by {viewingBanner.createdBy || "Platform Administrator"}</p><button type="button" aria-label="Close banner preview" onClick={() => { setBannerModal(null); setBannerDetailsOpen(false); }}><X size={19} /></button></header>
              <div className="sa-banner-preview-image-wrap">
                <img src={viewingBanner.imageDataUrl} alt={viewingBanner.title} />
                <div className="sa-banner-preview-actions"><button type="button" className="sa-banner-view-details-button" onClick={() => setBannerDetailsOpen(true)}>View details <ArrowUpRight size={14} /></button></div>
              </div>
            </section>
          </div>
          {bannerDetailsOpen && createPortal(
            <div className="sa-banner-details-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setBannerDetailsOpen(false); }}>
              <section role="dialog" aria-modal="true" aria-labelledby="sa-banner-details-title" className="sa-banner-details-modal" onMouseDown={(event) => event.stopPropagation()}>
                <header><div><span>EVENT DETAILS</span><h2 id="sa-banner-details-title">{viewingBanner.title}</h2></div><button type="button" aria-label="Close banner details" onClick={() => setBannerDetailsOpen(false)}><X size={18} /></button></header>
                <div className="sa-banner-details-body"><p className="sa-banner-details-description">{viewingBanner.description || "No details provided."}</p>{viewingBanner.link && <a href={viewingBanner.link} target="_blank" rel="noopener noreferrer">Open event link <ArrowUpRight size={15} /></a>}<p className="sa-banner-details-meta"><CalendarClock size={14} />Expires {new Date(viewingBanner.expiresAt).toLocaleString()}</p></div>
              </section>
            </div>,
            document.body,
          )}
        </>,
        document.body,
      )}
      {bannerToDelete && (
        <ConfirmationModal
          eyebrow="ANNOUNCEMENT BANNER"
          title="Remove this banner?"
          message={`“${bannerToDelete.title}” will be removed from active announcements.`}
          confirmLabel="Remove banner"
          danger
          onCancel={() => setBannerToDelete(null)}
          onConfirm={confirmDeleteBanner}
        />
      )}
    </>
  );
}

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
  announcements: SharedAnnouncementPost[];
  emptyText: string;
  onEdit: (post: SharedAnnouncementPost) => void;
  onDelete: (post: SharedAnnouncementPost) => void;
  onPublish?: (post: SharedAnnouncementPost) => void;
}) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (openMenuId === null) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !menuTriggerRef.current?.contains(target)) setOpenMenuId(null);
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

  const openMenu = (event: ReactMouseEvent<HTMLButtonElement>, postId: number) => {
    const rect = event.currentTarget.getBoundingClientRect();
    menuTriggerRef.current = event.currentTarget;
    setMenuPosition({
      top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 136)),
      left: Math.max(8, Math.min(rect.right - 176, window.innerWidth - 184)),
    });
    setOpenMenuId((current) => current === postId ? null : postId);
  };
  const closeMenu = () => setOpenMenuId(null);

  return (
    <section className="sa-panel sa-org-announcement-queue">
      <header><Icon size={23} /><div><h2>{title}</h2>{!onPublish && <p>Saved announcements ready to continue</p>}</div></header>
      <div role="region" aria-label={`${title} list`} tabIndex={0} className="sa-org-announcement-queue-list">
        {announcements.map((post) => {
          const date = post.scheduledAt ? new Date(post.scheduledAt) : new Date(post.date);
          const time = post.scheduledAt
            ? localDateTimeValue(date).slice(11, 16)
            : "09:00";
          const [hour, minute] = time.split(":").map(Number);
          const timeLabel = `${String(hour % 12 || 12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
          return (
            <article key={post.id}>
              <div className="sa-org-announcement-queue-title">
                <h3>{post.title}</h3>
                {onPublish && <span>{post.category}</span>}
                {onPublish
                  ? <button type="button" className="sa-org-announcement-options-button" aria-label={`Options for ${post.title}`} aria-haspopup="menu" aria-expanded={openMenuId === post.id} onClick={(event) => openMenu(event, post.id)}><MoreVertical size={18} /></button>
                  : <button type="button" className="sa-secondary-button sa-small-button sa-request-review-button" onClick={() => onEdit(post)}>Review</button>}
              </div>
              {onPublish ? (
                <div className="sa-org-announcement-queue-meta"><span><CalendarClock size={14} />{shortDate(post.date)}</span><span><Clock3 size={14} />{timeLabel}</span><span><Users size={14} />{post.audience}</span></div>
              ) : (
                <>
                  <p>{post.message}</p>
                  <div className="sa-org-announcement-queue-meta sa-draft-meta"><span>{post.category}</span><span><Clock3 size={13} />{shortDate(post.date)}</span></div>
                </>
              )}
            </article>
          );
        })}
        {!announcements.length && <p className="sa-org-announcement-queue-empty">{emptyText}</p>}
      </div>
      {openMenuId !== null && onPublish && createPortal(
        <div ref={menuRef} role="menu" style={{ position: "fixed", top: menuPosition.top, left: menuPosition.left }} className="sa-org-announcement-menu">
          {(() => {
            const post = announcements.find((item) => item.id === openMenuId);
            if (!post) return null;
            return <>
              <button type="button" role="menuitem" onClick={() => { onEdit(post); closeMenu(); }}><Pencil size={16} />Edit</button>
              <button type="button" role="menuitem" onClick={() => { onDelete(post); closeMenu(); }}><Trash2 size={16} />Delete</button>
              <hr />
              <button type="button" role="menuitem" onClick={() => { onPublish(post); closeMenu(); }}><Send size={16} />Publish Now</button>
            </>;
          })()}
        </div>,
        document.body,
      )}
    </section>
  );
}

function SystemAnnouncementDialog({
  state,
  onClose,
  onEdit,
  onDelete,
  onSaveEdit,
  now,
}: {
  state: Exclude<AnnouncementDialogState, null>;
  onClose: () => void;
  onEdit: (post: SharedAnnouncementPost) => void;
  onDelete: (post: SharedAnnouncementPost) => void;
  now: number;
  onSaveEdit: (
    post: SharedAnnouncementPost,
    values: Pick<SharedAnnouncementPost, "title" | "message" | "category" | "audience" | "date" | "status" | "priority" | "expiresAt">,
  ) => void;
}) {
  const { post } = state;
  const isView = state.type === "view";
  const isEdit = state.type === "edit";
  const initialDate = post.scheduledAt
    ? localDateTimeValue(new Date(post.scheduledAt)).slice(0, 10)
    : post.date.slice(0, 10);
  const initialExpiry = post.expiresAt ? new Date(post.expiresAt) : null;
  const [editForm, setEditForm] = useState({
    title: post.title,
    message: post.message,
    category: post.category,
    audience: post.audience,
    date: initialDate,
    status: post.status,
    priority: post.priority ?? "Medium",
    expiresAt:
      initialExpiry && Number.isFinite(initialExpiry.getTime())
        ? localDateTimeValue(initialExpiry)
        : defaultAnnouncementExpiry(),
  });

  return (
    <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} className="sa-org-announcement-dialog-backdrop">
      <section role="dialog" aria-modal="true" aria-labelledby="sa-org-announcement-dialog-title" className="sa-org-announcement-dialog">
        <header>
          <div><span>{isView ? "Announcement details" : isEdit ? "Edit announcement" : "Delete announcement"}</span><h2 id="sa-org-announcement-dialog-title">{isView ? post.title : isEdit ? "Update announcement" : "Are you sure?"}</h2><p>{post.category} · {post.audience}</p></div>
          <button type="button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </header>
        {isView ? (
          <div className="sa-org-announcement-dialog-body">
            <div className="sa-org-announcement-view-grid">
              {[["Category", post.category], ["Audience", post.audience], ["Date", shortDate(post.date)], ["Status", effectiveAnnouncementStatus(post, now)], ["Priority", post.priority ?? "Medium"]].map(([label, value]) => <article key={label}><small>{label}</small><strong>{value}</strong></article>)}
              <article><small>Expires</small><strong>{post.expiresAt && Number.isFinite(Date.parse(post.expiresAt)) ? new Date(post.expiresAt).toLocaleString() : "Not set"}</strong></article>
            </div>
            <article className="sa-org-announcement-view-message"><h3>Message</h3><p>{post.message}</p>{post.attachmentName && <span><Paperclip size={14} />Attachment: {post.attachmentName}</span>}</article>
            <footer><button type="button" className="sa-secondary-button" onClick={onClose}>Close</button><button type="button" className="sa-primary-button" onClick={() => onEdit(post)}><Pencil size={15} />Edit announcement</button></footer>
          </div>
        ) : isEdit ? (
          <form className="sa-org-announcement-dialog-body" onSubmit={(event) => { event.preventDefault(); onSaveEdit(post, editForm); }}>
            <label className="sa-form-field"><span>Title</span><input required value={editForm.title} onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))} /></label>
            <label className="sa-form-field"><span>Message</span><textarea required rows={3} value={editForm.message} onChange={(event) => setEditForm((current) => ({ ...current, message: event.target.value }))} /></label>
            <div className="sa-org-announcement-dialog-fields">
              <SelectField label="Category" name="dialog-category" value={editForm.category} onChange={(category) => setEditForm((current) => ({ ...current, category }))} options={Array.from(new Set([...CATEGORIES, editForm.category])).map((category) => ({ value: category, label: category }))} />
              <SelectField label="Target Audience" name="dialog-audience" value={editForm.audience} onChange={(audience) => setEditForm((current) => ({ ...current, audience }))} options={AUDIENCES.map((audience) => ({ value: audience, label: audience }))} />
              <div className="sa-form-field"><span>Publish Date</span><LeaveDatePicker value={editForm.date} onChange={(date) => setEditForm((current) => ({ ...current, date }))} label="Publish date" theme="system-admin" /></div>
              <SelectField label="Priority" name="dialog-priority" value={editForm.priority} onChange={(priority) => setEditForm((current) => ({ ...current, priority }))} options={PRIORITIES.map((priority) => ({ value: priority, label: priority }))} />
              <SelectField label="Status" name="dialog-status" value={editForm.status} onChange={(status) => setEditForm((current) => ({ ...current, status: status as SharedAnnouncementPost["status"] }))} options={["Published", "Scheduled", "Draft", "Expired"].map((status) => ({ value: status, label: status }))} />
              <SystemExpiryPicker label="Expires *" value={editForm.expiresAt} minDate={localDateTimeValue(new Date(now + 60_000)).slice(0, 10)} className="sa-field-wide" onChange={(expiresAt) => setEditForm((current) => ({ ...current, expiresAt }))} />
            </div>
            <footer><button type="button" className="sa-secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="sa-primary-button">Save Changes</button></footer>
          </form>
        ) : (
          <div className="sa-org-announcement-dialog-body">
            <p>This will permanently remove <strong>“{post.title}”</strong> from platform announcements.</p>
            <footer><button type="button" className="sa-secondary-button" onClick={onClose}>Cancel</button><button type="button" className="sa-danger-button" onClick={() => onDelete(post)}><Trash2 size={15} />Delete</button></footer>
          </div>
        )}
      </section>
    </div>
  );
}