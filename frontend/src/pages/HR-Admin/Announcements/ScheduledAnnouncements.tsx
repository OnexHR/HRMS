import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarClock,
  Clock,
  MoreVertical,
  Pencil,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import type { ScheduledAnnouncement } from "./announcementData";

type ScheduledAnnouncementsProps = {
  items: ScheduledAnnouncement[];
  onEdit: (item: ScheduledAnnouncement) => void;
  onDelete: (itemId: number) => void;
  onPublishNow: (item: ScheduledAnnouncement) => void;
};

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

const ScheduledAnnouncements: React.FC<ScheduledAnnouncementsProps> = ({
  items,
  onEdit,
  onDelete,
  onPublishNow,
}) => {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (openMenuId === null) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !menuTriggerRef.current?.contains(target)
      ) {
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

  const openMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    itemId: number,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    menuTriggerRef.current = event.currentTarget;
    setMenuPosition({
      top: Math.max(
        8,
        Math.min(rect.bottom + 6, window.innerHeight - 136),
      ),
      left: Math.max(8, Math.min(rect.right - 176, window.innerWidth - 184)),
    });
    setOpenMenuId((current) => (current === itemId ? null : itemId));
  };

  const closeMenu = () => setOpenMenuId(null);

  return (
    <div className="flex h-[406px] min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex shrink-0 items-center gap-3">
        <CalendarClock className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Scheduled Announcements
        </h2>
      </div>

      <div
        role="region"
        aria-label="Scheduled announcements list"
        tabIndex={0}
        className="announcement-list-scroll min-h-0 flex-1 space-y-3"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="h-[100px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                {item.title}
              </h3>
              <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">
                {item.category}
              </span>
              <button
                type="button"
                aria-label={`Options for ${item.title}`}
                aria-haspopup="menu"
                aria-expanded={openMenuId === item.id}
                onClick={(event) => openMenu(event, item.id)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <MoreVertical size={18} />
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <CalendarClock size={14} />
                {formatDate(item.date)}
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Clock size={14} />
                {formatTime(item.time)}
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Users size={14} />
                {item.audience}
              </span>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">
            No scheduled announcements.
          </p>
        )}
      </div>

      {openMenuId !== null &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
            }}
            className="z-[80] w-48 rounded-xl border border-blue-200 bg-white p-2 shadow-[0_14px_36px_rgba(20,34,107,0.16)]"
          >
            {(() => {
              const item = items.find((entry) => entry.id === openMenuId);
              if (!item) return null;

              return (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onEdit(item);
                      closeMenu();
                    }}
                    className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50"
                  >
                    <Pencil size={16} className="text-blue-600" />
                    Edit
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onDelete(item.id);
                      closeMenu();
                    }}
                    className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onPublishNow(item);
                      closeMenu();
                    }}
                    className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50"
                  >
                    <Send size={16} className="text-indigo-600" />
                    Publish Now
                  </button>
                </>
              );
            })()}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default ScheduledAnnouncements;
