import React from "react";
import { Clock, Eye, FileText } from "lucide-react";
import type { AnnouncementDraft } from "./announcementData";

type DraftAnnouncementsProps = {
  drafts: AnnouncementDraft[];
  onReview: (draft: AnnouncementDraft) => void;
};

const DraftAnnouncements: React.FC<DraftAnnouncementsProps> = ({
  drafts,
  onReview,
}) => {
  return (
    <div className="flex h-[406px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex shrink-0 items-center gap-3">
        <FileText className="h-6 w-6 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Draft Announcements
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Saved announcements ready to continue
          </p>
        </div>
      </div>

      <div
        role="region"
        aria-label="Draft announcements list"
        tabIndex={0}
        className="announcement-list-scroll min-h-0 flex-1 space-y-3"
      >
        {drafts.map((item) => (
          <div
            key={item.id}
            className="h-[100px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                {item.title}
              </h3>
              <button
                type="button"
                onClick={() => onReview(item)}
                className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Eye size={13} />
                Review
              </button>
            </div>

            <p className="mt-1 truncate text-xs text-slate-600">
              {item.summary}
            </p>

            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-blue-50 px-2 py-1 font-medium text-blue-700">
                {item.category}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <Clock size={13} />
                {item.updated}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DraftAnnouncements;
