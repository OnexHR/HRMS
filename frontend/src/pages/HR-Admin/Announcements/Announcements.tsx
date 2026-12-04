
import React, { useEffect, useState } from "react";
import {
  CalendarClock,
  Clock3,
  FileText,
  Send,
} from "lucide-react";
import AnnouncementStats from "./AnnouncementStats";
import CreateAnnouncement from "./CreateAnnouncement";
import AnnouncementCategories from "./AnnouncementCategories";
import AnnouncementQuickStats from "./AnnouncementQuickStats";
import AllAnnouncements from "./AllAnnouncements";
import ScheduledAnnouncements from "./ScheduledAnnouncements";
import AnnouncementRecentActivity from "./AnnouncementRecentActivity";
import DraftAnnouncements from "./DraftAnnouncements";
import {
  initialAnnouncements,
  initialDraftAnnouncements,
  initialScheduledAnnouncements,
  type Announcement,
  type AnnouncementDraft,
  type AnnouncementReviewSource,
  type ScheduledAnnouncement,
} from "./announcementData";
import type { AnnouncementReviewPayload } from "./CreateAnnouncement";
import {
  readAnnouncementPosts,
  saveAnnouncementPosts,
} from "../../../lib/announcementPosts";

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const Announcements: React.FC = () => {
  const [announcements, setAnnouncements] = useState(
    () => readAnnouncementPosts() ?? initialAnnouncements,
  );
  const [drafts, setDrafts] = useState(initialDraftAnnouncements);
  const [scheduledItems, setScheduledItems] = useState(
    initialScheduledAnnouncements,
  );
  const [reviewDraft, setReviewDraft] = useState<AnnouncementDraft | null>(
    null,
  );
  const [reviewSource, setReviewSource] =
    useState<AnnouncementReviewSource | null>(null);

  useEffect(() => {
    saveAnnouncementPosts(announcements);
  }, [announcements]);

  const upsertAnnouncement = (announcement: Announcement) => {
    setAnnouncements((current) =>
      current.some((item) => item.id === announcement.id)
        ? current.map((item) =>
            item.id === announcement.id ? announcement : item,
          )
        : [announcement, ...current],
    );
  };

  const clearReview = () => {
    setReviewDraft(null);
    setReviewSource(null);
  };

  const handleReviewDraft = (draft: AnnouncementDraft) => {
    setReviewDraft(draft);
    setReviewSource("draft");
  };

  const handleReviewScheduled = (item: ScheduledAnnouncement) => {
    const [hours, minutes] = item.time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hour = String(hours % 12 || 12).padStart(2, "0");

    setReviewDraft({
      id: item.id,
      title: item.title,
      message: item.message,
      category: item.category,
      priority: item.priority,
      audience: item.audience,
      publishDate: item.date,
      publishHour: hour,
      publishMinute: String(minutes).padStart(2, "0"),
      publishPeriod: period,
      updated: "",
      summary: item.message,
    });
    setReviewSource("scheduled");
  };

  const handlePublishReview = (
    announcementId: number,
    source: AnnouncementReviewSource,
    announcement: AnnouncementReviewPayload,
  ) => {
    upsertAnnouncement({
      id: announcementId,
      title: announcement.title,
      message: announcement.message,
      category: announcement.category,
      date: getTodayDate(),
      audience: announcement.audience,
      views: 0,
      status: "Published",
    });
    if (source === "draft") {
      setDrafts((current) =>
        current.filter((draft) => draft.id !== announcementId),
      );
    } else {
      setScheduledItems((current) =>
        current.filter((item) => item.id !== announcementId),
      );
    }
    clearReview();
  };

  const handleScheduleReview = (
    announcementId: number,
    source: AnnouncementReviewSource,
    announcement: AnnouncementReviewPayload,
  ) => {
    const hour =
      Number(announcement.publishHour) % 12 +
      (announcement.publishPeriod === "PM" ? 12 : 0);
    const scheduledItem: ScheduledAnnouncement = {
      id: announcementId,
      title: announcement.title,
      message: announcement.message,
      category: announcement.category,
      priority: announcement.priority,
      audience: announcement.audience,
      date: announcement.publishDate,
      time: `${String(hour).padStart(2, "0")}:${announcement.publishMinute}`,
    };

    if (source === "draft") {
      setDrafts((current) =>
        current.filter((draft) => draft.id !== announcementId),
      );
      setScheduledItems((current) => [scheduledItem, ...current]);
    } else {
      setScheduledItems((current) =>
        current.map((item) =>
          item.id === announcementId ? scheduledItem : item,
        ),
      );
    }

    upsertAnnouncement({
      id: announcementId,
      title: announcement.title,
      message: announcement.message,
      category: announcement.category,
      date: announcement.publishDate,
      audience: announcement.audience,
      views: 0,
      status: "Scheduled",
    });
    clearReview();
  };

  const handleDeleteScheduled = (itemId: number) => {
    setScheduledItems((current) =>
      current.filter((item) => item.id !== itemId),
    );
    setAnnouncements((current) =>
      current.filter((item) => item.id !== itemId),
    );
  };

  const handlePublishScheduled = (item: ScheduledAnnouncement) => {
    upsertAnnouncement({
      id: item.id,
      title: item.title,
      message: item.message,
      category: item.category,
      date: getTodayDate(),
      audience: item.audience,
      views: 0,
      status: "Published",
    });
    setScheduledItems((current) =>
      current.filter((scheduled) => scheduled.id !== item.id),
    );
  };

  const pipelineStats = [
    {
      label: "Published",
      value: announcements.filter((item) => item.status === "Published").length,
      icon: Send,
      cardStyle: "border-blue-100 bg-blue-50/80",
      iconStyle: "bg-blue-50 text-blue-600",
      countStyle: "text-blue-600",
    },
    {
      label: "Scheduled",
      value: scheduledItems.length,
      icon: CalendarClock,
      cardStyle: "border-violet-100 bg-violet-50/80",
      iconStyle: "bg-violet-50 text-violet-600",
      countStyle: "text-violet-600",
    },
    {
      label: "Drafts",
      value: drafts.length,
      icon: FileText,
      cardStyle: "border-amber-100 bg-amber-50/90",
      iconStyle: "bg-amber-50 text-amber-600",
      countStyle: "text-amber-600",
    },
    {
      label: "Expired",
      value: announcements.filter((item) => item.status === "Expired").length,
      icon: Clock3,
      cardStyle: "border-slate-200 bg-slate-50",
      iconStyle: "bg-slate-100 text-slate-700",
      countStyle: "text-slate-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-900">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, manage, and share important company updates with employees.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
        <div className="flex h-full flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <AnnouncementStats />
          </div>
          <section
            aria-label="Announcement status counts"
            className="mt-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {pipelineStats.map(
                ({
                  label,
                  value,
                  icon: Icon,
                  cardStyle,
                  iconStyle,
                  countStyle,
                }) => (
                  <div
                    key={label}
                    className={`group flex min-h-[80px] min-w-0 items-center justify-center rounded-xl border px-3 py-2.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardStyle}`}
                  >
                    <div className="flex min-w-0 flex-col items-center justify-center">
                      <div className="flex min-w-0 items-center justify-center gap-2">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconStyle}`}
                        aria-hidden="true"
                      >
                        <Icon size={16} strokeWidth={2} />
                      </span>
                      <p className="min-w-0 whitespace-nowrap text-sm font-semibold text-slate-600">
                        {label}
                      </p>
                      </div>
                      <p
                      className={`mt-1 text-2xl font-extrabold leading-none ${countStyle}`}
                      >
                        {value}
                      </p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>
        </div>
        <AnnouncementCategories />
      </div>

      <CreateAnnouncement
        key={
          reviewDraft
            ? `${reviewSource}-${reviewDraft.id}`
            : "new-announcement"
        }
        reviewDraft={reviewDraft}
        reviewSource={reviewSource}
        onCancelReview={clearReview}
        onPublishReview={handlePublishReview}
        onScheduleReview={handleScheduleReview}
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <ScheduledAnnouncements
          items={scheduledItems}
          onEdit={handleReviewScheduled}
          onDelete={handleDeleteScheduled}
          onPublishNow={handlePublishScheduled}
        />
        <DraftAnnouncements drafts={drafts} onReview={handleReviewDraft} />
      </div>

      <AllAnnouncements
        announcements={announcements}
        onAnnouncementsChange={setAnnouncements}
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <AnnouncementQuickStats />
        <AnnouncementRecentActivity />
      </div>
    </div>
  );
};

export default Announcements;
