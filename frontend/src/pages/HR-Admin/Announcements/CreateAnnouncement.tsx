
import React, { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Megaphone,
  Paperclip,
  Send,
} from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import ConfirmationModal from "../../../components/ConfirmationModal";
import type {
  AnnouncementDraft,
  AnnouncementReviewSource,
} from "./announcementData";

export type AnnouncementReviewPayload = Pick<
  AnnouncementDraft,
  | "title"
  | "message"
  | "category"
  | "priority"
  | "audience"
  | "publishDate"
  | "publishHour"
  | "publishMinute"
  | "publishPeriod"
>;

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const hourOptions = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");
  return { value, label: value };
});

const minuteOptions = Array.from({ length: 12 }, (_, index) => {
  const value = String(index * 5).padStart(2, "0");
  return { value, label: value };
});

type CreateAnnouncementProps = {
  reviewDraft: AnnouncementDraft | null;
  reviewSource: AnnouncementReviewSource | null;
  onCancelReview: () => void;
  onPublishReview: (
    announcementId: number,
    source: AnnouncementReviewSource,
    announcement: AnnouncementReviewPayload,
  ) => void;
  onScheduleReview: (
    announcementId: number,
    source: AnnouncementReviewSource,
    announcement: AnnouncementReviewPayload,
  ) => void;
};

const CreateAnnouncement: React.FC<CreateAnnouncementProps> = ({
  reviewDraft,
  reviewSource,
  onCancelReview,
  onPublishReview,
  onScheduleReview,
}) => {
  const [title, setTitle] = useState(reviewDraft?.title ?? "");
  const [message, setMessage] = useState(reviewDraft?.message ?? "");
  const [type, setType] = useState(reviewDraft?.category ?? "");
  const [priority, setPriority] = useState<
    AnnouncementDraft["priority"] | ""
  >(reviewDraft?.priority ?? "");
  const [audience, setAudience] = useState(reviewDraft?.audience ?? "");
  const [publishDate, setPublishDate] = useState(
    () => reviewDraft?.publishDate ?? getTodayDate(),
  );
  const [publishHour, setPublishHour] = useState(
    reviewDraft?.publishHour ?? "",
  );
  const [publishMinute, setPublishMinute] = useState(
    reviewDraft?.publishMinute ?? "",
  );
  const [publishPeriod, setPublishPeriod] = useState<"AM" | "PM" | "">(
    reviewDraft?.publishPeriod ?? "",
  );
  const [scheduleError, setScheduleError] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const canPublish = Boolean(
    title.trim() &&
      message.trim() &&
      type &&
      priority &&
      audience,
  );
  const isPriority = (
    value: string,
  ): value is AnnouncementDraft["priority"] =>
    value === "High" || value === "Medium" || value === "Low";

  useEffect(() => {
    if (!reviewDraft) return;

    const frame = window.requestAnimationFrame(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [reviewDraft]);

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setType("");
    setPriority("");
    setAudience("");
    setPublishDate(getTodayDate());
    setPublishHour("");
    setPublishMinute("");
    setPublishPeriod("");
    setScheduleError("");
    setAttachmentName("");
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
  };

  const handleCancelReview = () => {
    resetForm();
    onCancelReview();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (reviewDraft) {
      if (!canPublish || !reviewSource || !isPriority(priority)) return;
      onPublishReview(reviewDraft.id, reviewSource, {
        title: title.trim(),
        message: message.trim(),
        category: type,
        priority,
        audience,
        publishDate,
        publishHour,
        publishMinute,
        publishPeriod: publishPeriod || "AM",
      });
      resetForm();
      onCancelReview();
      return;
    }
    setNotice("Announcement form submitted. Backend integration is pending.");
  };

  const handleSaveDraft = () => {
    setNotice("Draft saved locally. Backend integration is pending.");
  };

  const handleSchedule = () => {
    if (!title.trim() || !message.trim() || !type || !priority || !audience) {
      setScheduleError("Complete all required announcement fields first.");
      return;
    }

    if (!publishDate || !publishHour || !publishMinute || !publishPeriod) {
      setScheduleError("Select both a publish date and time.");
      return;
    }

    const hour = Number(publishHour) % 12 + (publishPeriod === "PM" ? 12 : 0);
    const time = `${String(hour).padStart(2, "0")}:${publishMinute}`;
    const scheduledFor = new Date(`${publishDate}T${time}`);
    if (scheduledFor <= new Date()) {
      setScheduleError("Choose a future date and time.");
      return;
    }

    setScheduleError("");
    if (reviewDraft && reviewSource && isPriority(priority)) {
      onScheduleReview(reviewDraft.id, reviewSource, {
        title: title.trim(),
        message: message.trim(),
        category: type,
        priority,
        audience,
        publishDate,
        publishHour,
        publishMinute,
        publishPeriod: publishPeriod || "AM",
      });
      resetForm();
      onCancelReview();
      return;
    }
    setNotice("Announcement schedule saved locally. Backend integration is pending.");
  };

  return (
    <>
    <div
      ref={formSectionRef}
      className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex items-center gap-3">
        <Megaphone className="h-6 w-6 text-blue-600" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900">
            {reviewDraft
              ? reviewSource === "scheduled"
                ? "Review Scheduled Announcement"
                : "Review Announcement"
              : "Create Announcement"}
          </h2>
          {reviewDraft && (
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {reviewSource === "scheduled"
                ? "Reviewing scheduled announcement: "
                : "Reviewing saved draft: "}
              {reviewDraft.title}
            </p>
          )}
        </div>
        {reviewDraft && (
          <button
            type="button"
            onClick={handleCancelReview}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel Review
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter announcement title..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Message *
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write your announcement message..."
              className="w-full resize-none rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Announcement Type
            </label>
            <StyledSelect
              value={type}
              onChange={setType}
              options={[
                { value: "General", label: "General" },
                { value: "Policy", label: "Policy" },
                { value: "HR", label: "HR" },
                { value: "Company", label: "Company" },
                { value: "Events", label: "Events" },
                { value: "Others", label: "Others" },
              ]}
              ariaLabel="Announcement type"
              placeholder="Select type"
              triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Priority
            </label>
            <StyledSelect
              value={priority}
              onChange={(value) => {
                if (isPriority(value)) setPriority(value);
              }}
              options={[
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
              ]}
              ariaLabel="Announcement priority"
              placeholder="Select priority"
              triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Target Audience
            </label>
            <StyledSelect
              value={audience}
              onChange={setAudience}
              options={[
                { value: "All Employees", label: "All Employees" },
                { value: "HR Department", label: "HR Department" },
                { value: "Engineering", label: "Engineering" },
                { value: "Marketing", label: "Marketing" },
                { value: "Finance", label: "Finance" },
                { value: "Managers", label: "Managers" },
              ]}
              ariaLabel="Target audience"
              placeholder="Select audience"
              triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Attach File (Optional)
            </label>
            <div className="flex h-[46px] min-w-0 items-center gap-2 rounded-lg border-2 border-blue-300 bg-white px-2">
              <input
                ref={attachmentInputRef}
                type="file"
                aria-label="Choose an optional attachment"
                onChange={(event) =>
                  setAttachmentName(event.target.files?.[0]?.name ?? "")
                }
                className="hidden"
              />
              <button
                type="button"
                onClick={() => attachmentInputRef.current?.click()}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Paperclip size={14} />
                Browse
              </button>
              <span className="min-w-0 flex-1 truncate text-xs text-slate-500">
                {attachmentName || "No file chosen"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={reviewDraft ? handleCancelReview : handleSaveDraft}
            className="h-12 w-full rounded-lg border border-blue-200 bg-white px-5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            {reviewDraft ? "Back to List" : "Draft Announcement"}
          </button>
          <button
            type="submit"
            disabled={!canPublish}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition ${
              canPublish
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "cursor-not-allowed bg-slate-200 text-slate-400"
            }`}
          >
            <Send size={17} />
            {reviewDraft
              ? "Publish Reviewed Announcement"
              : "Publish Announcement"}
          </button>
        </div>

        <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-blue-600 shadow-sm">
                <CalendarDays size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {reviewSource === "scheduled"
                    ? "Update Schedule"
                    : "Schedule Announcement"}
                </h3>
                <p className="text-xs text-slate-500">
                  Choose when this announcement should be published.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSchedule}
              className="flex h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110"
            >
              <CalendarDays size={16} />
              Schedule Announcement
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarDays size={16} className="text-blue-600" />
                Publish Date
              </label>
              <LeaveDatePicker
                value={publishDate}
                onChange={(date) => {
                  setPublishDate(date);
                  setScheduleError("");
                }}
                label="Publish date"
                triggerClassName="!border-blue-300"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Clock3 size={16} className="text-blue-600" />
                Publish Time
              </label>
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.35fr)] gap-2">
                <div className="min-w-0">
                  <StyledSelect
                    value={publishHour}
                    onChange={(hour) => {
                      setPublishHour(hour);
                      setScheduleError("");
                    }}
                    options={hourOptions}
                    ariaLabel="Publish hour"
                    placeholder="Hour"
                    triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm"
                  />
                </div>
                <div className="min-w-0">
                  <StyledSelect
                    value={publishMinute}
                    onChange={(minute) => {
                      setPublishMinute(minute);
                      setScheduleError("");
                    }}
                    options={minuteOptions}
                    ariaLabel="Publish minute"
                    placeholder="Minute"
                    triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm"
                  />
                </div>
                <div className="min-w-0">
                  <StyledSelect
                    value={publishPeriod}
                    onChange={(period) => {
                      if (period === "AM" || period === "PM") {
                        setPublishPeriod(period);
                      }
                      setScheduleError("");
                    }}
                    options={[
                      { value: "AM", label: "AM" },
                      { value: "PM", label: "PM" },
                    ]}
                    ariaLabel="AM or PM"
                    placeholder="AM/PM"
                    triggerClassName="!min-w-0 !rounded-xl !border-blue-200 !bg-white !py-3 !pl-2 !pr-7 !text-sm !font-semibold !text-[#14226B] !shadow-sm"
                  />
                </div>
              </div>
            </div>
          </div>
          {scheduleError && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {scheduleError}
            </p>
          )}
        </section>
      </form>
    </div>
    {notice && (
      <ConfirmationModal
        eyebrow="Announcements"
        title="Information"
        message={notice}
        confirmLabel="OK"
        icon={Megaphone}
        danger={false}
        showCancel={false}
        onCancel={() => setNotice(null)}
        onConfirm={() => setNotice(null)}
      />
    )}
    </>
  );
};

export default CreateAnnouncement;
