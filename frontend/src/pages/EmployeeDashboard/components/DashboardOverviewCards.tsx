import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock3, MapPin, Megaphone } from "lucide-react";
import {
  ANNOUNCEMENT_POSTS_CHANGED_EVENT,
  ANNOUNCEMENT_POSTS_STORAGE_KEY,
  readAnnouncementPosts,
  isAnnouncementForRole,
  type SharedAnnouncementPost,
} from "../../../lib/announcementPosts";
import { ORG_DEMO_STORAGE_KEY, readOrgDashboardEvents } from "../../../lib/orgTaskDemo";
import type { OrgEvent } from "../../OrgDashboard/data";
import MeetingSummary from "./MeetingSummary";
import RecentActivity from "./RecentActivity";

const CARD =
  "flex h-[396px] min-h-0 flex-col rounded-2xl border border-white/80 bg-white/85 p-5 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";

function localDateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatEventDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function formatTime(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return value;
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
}

function formatEventTime(event: OrgEvent) {
  return `${formatTime(event.startTime)} - ${formatTime(event.endTime)}`;
}

function formatAnnouncementDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

const UpcomingEventsCard: React.FC = () => {
  const [events, setEvents] = React.useState(readOrgDashboardEvents);

  React.useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === ORG_DEMO_STORAGE_KEY || event.key === null) {
        setEvents(readOrgDashboardEvents());
      }
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const upcoming = events
    .filter(
      (event) =>
        (event.status === "Scheduled" || event.status === "Published") &&
        event.date >= localDateKey(new Date()),
    )
    .sort((first, second) => first.date.localeCompare(second.date))
    .slice(0, 5);

  return (
    <section className={CARD}>
      <div className="flex shrink-0 items-center gap-3">
        <CalendarDays size={23} className="text-[#1D4ED8]" />
        <h2 className="text-[20px] font-extrabold text-[#14226B]">Upcoming Events</h2>
      </div>
      <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {upcoming.length ? (
          upcoming.map((event) => (
            <article key={event.id} className="rounded-xl border border-[#EDF1F8] p-3.5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E4ECFF] text-[#1D4ED8]">
                  <CalendarDays size={20} />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-bold text-[#14226B]">{event.title}</h3>
                  <p className="mt-1 flex items-center gap-2 text-[12px] text-[#617492]">
                    <CalendarDays size={14} className="shrink-0" />
                    {formatEventDate(event.date)}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-[12px] text-[#617492]">
                    <Clock3 size={14} className="shrink-0" />
                    {formatEventTime(event)}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-[12px] text-[#617492]">
                    <MapPin size={14} className="shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </p>
                </div>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
            No upcoming events scheduled.
          </p>
        )}
      </div>
    </section>
  );
};

const LatestAnnouncementsCard: React.FC<{ announcementsPath: string; audienceRole: string }> = ({ announcementsPath, audienceRole }) => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = React.useState<SharedAnnouncementPost[]>(
    () => readAnnouncementPosts() ?? [],
  );

  React.useEffect(() => {
    const refresh = () => setAnnouncements(readAnnouncementPosts() ?? []);
    const refreshForStorage = (event: StorageEvent) => {
      if (event.key === ANNOUNCEMENT_POSTS_STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refreshForStorage);
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      window.removeEventListener(ANNOUNCEMENT_POSTS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refreshForStorage);
      window.clearInterval(timer);
    };
  }, []);

  const latest = [...announcements]
    .filter((announcement) =>
      (announcement.status === "Published" ||
        (announcement.status === "Scheduled" && Date.parse(announcement.scheduledAt ?? announcement.date) <= Date.now())) &&
      isAnnouncementForRole(announcement.audience, audienceRole, announcement.demo),
    )
    .sort((first, second) => second.date.localeCompare(first.date));

  return (
    <section className={CARD}>
      <div className="flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Megaphone size={23} className="text-[#1D4ED8]" />
          <h2 className="text-[20px] font-extrabold text-[#14226B]">Latest Announcements</h2>
        </div>
        <button
          type="button"
          onClick={() => navigate(announcementsPath)}
          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#173DA8]"
        >
          View All <ArrowRight size={15} />
        </button>
      </div>
      <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {latest.length ? (
          latest.map((announcement) => (
            <article key={announcement.id} className="rounded-xl border border-[#EDF1F8] p-3.5">
              <h3 className="truncate text-[15px] font-bold text-[#14226B]">{announcement.title}</h3>
              <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[#617492]">
                {announcement.message}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
                  {announcement.category}
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-[#8795AA]">
                  <CalendarDays size={13} />
                  {formatAnnouncementDate(announcement.date)}
                </span>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
            No announcements yet.
          </p>
        )}
      </div>
    </section>
  );
};

type DashboardOverviewCardsProps = {
  activities?: React.ComponentProps<typeof RecentActivity>["activities"];
  meetings?: React.ComponentProps<typeof MeetingSummary>["meetings"];
  loading?: boolean;
  announcementsPath: string;
  audienceRole?: string;
  recentActivityCard?: React.ReactNode;
};

const DashboardOverviewCards: React.FC<DashboardOverviewCardsProps> = ({
  activities,
  meetings,
  loading,
  announcementsPath,
  audienceRole = "employee",
  recentActivityCard,
}) => (
  <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
    <UpcomingEventsCard />
    <LatestAnnouncementsCard announcementsPath={announcementsPath} audienceRole={audienceRole} />
    {recentActivityCard ?? <RecentActivity activities={activities} loading={loading} />}
    <MeetingSummary meetings={meetings} loading={loading} />
  </div>
);

export default DashboardOverviewCards;
