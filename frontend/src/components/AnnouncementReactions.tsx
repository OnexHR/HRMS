import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useEmployeeAuth } from "../contexts/EmployeeAuthContext";
import {
  ANNOUNCEMENT_REACTIONS,
  getAnnouncementReactionKey,
  useAnnouncementReactionStore,
  type AnnouncementReactionType,
} from "../lib/announcementReactions";

type AnnouncementReactionsProps = {
  announcement: {
    title: string;
  };
  mode: "employee" | "admin";
};

const AnnouncementReactions: React.FC<AnnouncementReactionsProps> = ({
  announcement,
  mode,
}) => {
  const { employee } = useEmployeeAuth();
  const { reactions, error, recordReaction } = useAnnouncementReactionStore();
  const [selectedReaction, setSelectedReaction] =
    useState<AnnouncementReactionType | null>(null);
  const announcementKey = getAnnouncementReactionKey(announcement.title);
  const announcementReactions = reactions.filter(
    (reaction) => reaction.announcementKey === announcementKey,
  );
  const employeeName =
    [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") ||
    employee?.email ||
    employee?.employeeCode ||
    "Employee";
  const actor = {
    id:
      employee?._id ??
      employee?.employeeCode ??
      employee?.email ??
      `employee-${employeeName.toLowerCase().replace(/\s+/g, "-")}`,
    name: employeeName,
    department: employee?.department,
  };
  const myReaction = announcementReactions.find(
    (reaction) => reaction.employeeId === actor.id,
  );
  const reactionCounts = ANNOUNCEMENT_REACTIONS.map((reaction) => ({
    ...reaction,
    count: announcementReactions.filter(
      (item) => item.type === reaction.type,
    ).length,
  }));
  const selectedReactionInfo = ANNOUNCEMENT_REACTIONS.find(
    (reaction) => reaction.type === selectedReaction,
  );
  const selectedReactors = selectedReaction
    ? announcementReactions.filter(
        (reaction) => reaction.type === selectedReaction,
      )
    : [];

  return (
    <>
      <section
        aria-label={
          mode === "employee"
            ? "React to this announcement"
            : "Announcement reaction counts"
        }
        onClick={(event) => {
          if (mode === "admin") event.stopPropagation();
        }}
        className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm"
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#14226B]">
            {mode === "employee" ? "React to this announcement" : "Employee reactions"}
          </h3>
          {mode === "employee" && myReaction && (
            <span className="text-[11px] font-medium text-slate-500">
              Your reaction: {myReaction.type}
            </span>
          )}
        </div>

        {mode === "employee" ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {reactionCounts.map((reaction) => {
              const isSelected = myReaction?.type === reaction.type;
              return (
                <button
                  key={reaction.type}
                  type="button"
                  aria-label={`React ${reaction.label}, ${reaction.count} reactions`}
                  aria-pressed={isSelected}
                  onClick={() =>
                    recordReaction(announcement.title, actor, reaction.type)
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? "border-blue-300 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/60"
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {reaction.emoji}
                  </span>
                  <span>{reaction.label}</span>
                  <span className="text-[10px] text-slate-500">
                    {reaction.count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {reactionCounts.map((reaction) => (
              <button
                key={reaction.type}
                type="button"
                aria-label={`View ${reaction.label} reactions, ${reaction.count} total`}
                disabled={reaction.count === 0}
                onClick={() => setSelectedReaction(reaction.type)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-default disabled:opacity-70"
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  {reaction.emoji}
                </span>
                <span>{reaction.count}</span>
              </button>
            ))}
            {announcementReactions.length === 0 && (
              <span className="text-xs text-slate-500">No reactions yet.</span>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}
      </section>

      {mode === "admin" &&
        selectedReaction &&
        selectedReactionInfo &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onClick={(event) => event.stopPropagation()}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedReaction(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="announcement-reaction-title"
              className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.28)]"
            >
              <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-blue-50/70 px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl" aria-hidden="true">
                    {selectedReactionInfo.emoji}
                  </span>
                  <div>
                    <h2
                      id="announcement-reaction-title"
                      className="text-sm font-bold text-[#14226B]"
                    >
                      {selectedReactionInfo.label} reactions
                    </h2>
                    <p className="text-xs text-slate-500">
                      {selectedReactors.length} employee
                      {selectedReactors.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close reaction details"
                  onClick={() => setSelectedReaction(null)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
                >
                  <X size={16} />
                </button>
              </header>

              <ul className="max-h-72 space-y-1 overflow-y-auto p-3">
                {selectedReactors.map((reaction) => (
                  <li
                    key={reaction.employeeId}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-slate-50"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-lg">
                      {reaction.employeeName
                        .split(/\s+/)
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800">
                        {reaction.employeeName}
                      </span>
                      {reaction.department && (
                        <span className="block truncate text-xs text-slate-500">
                          {reaction.department}
                        </span>
                      )}
                    </span>
                    <span className="text-lg" aria-label={selectedReactionInfo.label}>
                      {selectedReactionInfo.emoji}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
};

export default AnnouncementReactions;
