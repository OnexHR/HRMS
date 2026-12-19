import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const CALENDAR_WIDTH = 304;
const CALENDAR_HEIGHT = 340;

type CalendarPosition = {
  top: number;
  left: number;
  width: number;
};

const parseDate = (value: string) => {
  if (!value) return new Date();
  const [year, month, day] = value.split("-").map(Number);
  const parsedDate = new Date(year, month - 1, day);
  return Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
};

const toDateValue = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

type LeaveDatePickerProps = {
  id?: string;
  min?: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  triggerClassName?: string;
  placeholder?: string;
  clearable?: boolean;
  calendarAlign?: "start" | "center";
  theme?: "default" | "system-admin";
};

const LeaveDatePicker: React.FC<LeaveDatePickerProps> = ({
  id,
  min,
  value,
  onChange,
  label,
  triggerClassName = "",
  placeholder = "Select date",
  clearable = false,
  calendarAlign = "start",
  theme = "default",
}) => {
  const systemAdminTheme = theme === "system-admin";
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => parseDate(value));
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const [calendarPosition, setCalendarPosition] = useState<CalendarPosition>({
    top: 8,
    left: 8,
    width: CALENDAR_WIDTH,
  });
  const selectedDate = value ? parseDate(value) : null;
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => {
    const day = index - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const width = Math.min(CALENDAR_WIDTH, window.innerWidth - 16);
      const roomAbove = Math.max(0, rect.top - 16);
      const roomBelow = Math.max(0, window.innerHeight - rect.bottom - 16);
      const openBelow =
        roomBelow >= CALENDAR_HEIGHT || roomBelow >= roomAbove;
      const preferredTop = openBelow
        ? rect.bottom + 8
        : rect.top - CALENDAR_HEIGHT - 8;
      const maxTop = Math.max(8, window.innerHeight - CALENDAR_HEIGHT - 8);
      const top = Math.max(8, Math.min(preferredTop, maxTop));
      const preferredLeft =
        calendarAlign === "center" ? rect.left + (rect.width - width) / 2 : rect.left;
      const left = Math.max(
        8,
        Math.min(preferredLeft, window.innerWidth - width - 8),
      );

      setCalendarPosition({ top, left, width });
    };

    updatePosition();
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !calendarRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", closeOnOutsideClick, true);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", closeOnOutsideClick, true);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [calendarAlign, open]);

  const displayedValue = selectedDate
    ? selectedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : placeholder;

  return (
    <div ref={containerRef} className="relative flex w-full items-center gap-2">
      <button
        ref={triggerRef}
        type="button"
        id={id}
        aria-label={`${label}: ${displayedValue}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) setVisibleMonth(parseDate(value || min || ""));
          setOpen((current) => !current);
        }}
        className={`flex w-full items-center gap-3 rounded-xl border border-blue-100 bg-white px-4 py-3 text-left text-sm font-semibold text-[#14226B] shadow-sm outline-none transition ${systemAdminTheme ? "sa-admin-date-picker-trigger hover:border-[#ff8549] focus:border-[#ff8549]" : "hover:border-blue-200 focus:border-[#1D5BFF] focus:ring-4 focus:ring-blue-100"} ${clearable && value ? "!w-auto min-w-0 flex-1" : ""} ${triggerClassName}`}
      >
        <CalendarDays size={18} className={`shrink-0 ${systemAdminTheme ? "sa-admin-date-picker-icon" : "text-[#1D4ED8]"}`} />
        <span className="flex-1">{displayedValue}</span>
        <ChevronDown size={16} className={`shrink-0 ${systemAdminTheme ? "sa-admin-date-picker-icon" : "text-[#14226B]"}`} />
      </button>
      {clearable && value && (
        <button
          type="button"
          aria-label="Clear selected date"
          onClick={() => onChange("")}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-blue-100 bg-white text-slate-500 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#14226B] ${systemAdminTheme ? "sa-admin-date-picker-clear" : ""}`}
        >
          <X size={16} />
        </button>
      )}

      {open &&
        createPortal(
          <div
            ref={calendarRef}
            role="dialog"
            aria-label={`${label} calendar`}
            style={{
              position: "fixed",
              top: calendarPosition.top,
              left: calendarPosition.left,
              width: calendarPosition.width,
            }}
            className={`z-[9999] overflow-hidden rounded-xl border border-blue-200 bg-white p-3 shadow-[0_20px_50px_rgba(20,34,107,0.28)] ring-1 ring-blue-100 ${systemAdminTheme ? "sa-admin-date-picker-calendar" : ""}`}
          >
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-[#14226B] transition hover:bg-blue-50 ${systemAdminTheme ? "sa-admin-date-picker-nav" : ""}`}
            >
              <ChevronLeft size={18} />
            </button>
            <h4 className={`text-sm font-bold text-[#14226B] ${systemAdminTheme ? "sa-admin-date-picker-title" : ""}`}>
              {visibleMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </h4>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-[#14226B] transition hover:bg-blue-50 ${systemAdminTheme ? "sa-admin-date-picker-nav" : ""}`}
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className={`py-2 text-xs font-semibold text-slate-400 ${systemAdminTheme ? "sa-admin-date-picker-weekday" : ""}`}>
                {day}
              </span>
            ))}
            {calendarCells.map((day, index) => {
              const isSelected = selectedDate !== null &&
                day === selectedDate.getDate() &&
                month === selectedDate.getMonth() &&
                year === selectedDate.getFullYear();
              const dateValue = day ? toDateValue(new Date(year, month, day)) : "";
              const isBeforeMin = Boolean(day && min && dateValue < min);

              return (
                <span key={index} className="flex h-9 items-center justify-center">
                  {day ? (
                    <button
                      type="button"
                      disabled={isBeforeMin}
                      aria-label={new Date(year, month, day).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onChange(toDateValue(new Date(year, month, day)));
                        setOpen(false);
                      }}
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition ${
                        isBeforeMin
                          ? `cursor-not-allowed text-slate-300 ${systemAdminTheme ? "sa-admin-date-picker-disabled" : ""}`
                          : isSelected
                          ? (systemAdminTheme ? "sa-admin-date-picker-day-active" : "employee-primary-action")
                          : (systemAdminTheme ? "sa-admin-date-picker-day" : "text-[#14226B] hover:bg-blue-50")
                      }`}
                    >
                      {day}
                    </button>
                  ) : null}
                </span>
              );
            })}
          </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default LeaveDatePicker;
