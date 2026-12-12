import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
};

type StyledSelectProps = {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disableMenuScroll?: boolean;
  menuBoundaryRef?: React.RefObject<HTMLElement | null>;
  leadingIcon?: React.ReactNode;
  triggerClassName?: string;
  disabled?: boolean;
  invalid?: boolean;
  iconOnly?: boolean;
  menuWidth?: number;
  maxMenuHeight?: number;
  ariaLabel: string;
};

type MenuPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

function getMenuPosition(
  rect: DOMRect,
  optionCount: number,
  boundary?: DOMRect,
  disableMenuScroll = false,
  menuWidth?: number,
  maxMenuHeight?: number,
): MenuPosition {
  const height = Math.min(optionCount * 42 + 16, maxMenuHeight ?? Number.POSITIVE_INFINITY);
  if (boundary) {
    const gap = 8;
    const inset = 8;
    const roomAbove = Math.max(0, rect.top - boundary.top - gap - inset);
    const roomBelow = Math.max(0, boundary.bottom - rect.bottom - gap - inset);
    const width = Math.min(menuWidth ?? rect.width, boundary.width - inset * 2);
    const preferredLeft = menuWidth ? rect.right - width : rect.left;
    const left = Math.max(
      boundary.left + inset,
      Math.min(preferredLeft, boundary.right - width - inset),
    );

    if (disableMenuScroll) {
      const maxHeight = Math.min(height, Math.max(0, boundary.height - inset * 2));
      const preferredTop = roomBelow >= height ? rect.bottom + gap : rect.top - gap - maxHeight;
      const top = Math.max(
        boundary.top + inset,
        Math.min(preferredTop, boundary.bottom - inset - maxHeight),
      );

      return { top, left, width, maxHeight };
    }

    const openBelow = roomBelow >= height || roomBelow >= roomAbove;
    const maxHeight = Math.max(0, openBelow ? roomBelow : roomAbove);
    const menuHeight = Math.min(height, maxHeight);

    return {
      top: openBelow ? rect.bottom + gap : rect.top - gap - menuHeight,
      left,
      width,
      maxHeight,
    };
  }

  const top =
    rect.bottom + height + 8 > window.innerHeight
      ? Math.max(8, rect.top - height - 8)
      : rect.bottom + 8;
  const width = Math.min(menuWidth ?? rect.width, window.innerWidth - 16);
  const preferredLeft = menuWidth ? rect.right - width : rect.left;
  const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - width - 8));
  return { top, left, width, maxHeight: height };
}

const StyledSelect: React.FC<StyledSelectProps> = ({
  value,
  options,
  onChange,
  placeholder,
  disableMenuScroll = false,
  menuBoundaryRef,
  leadingIcon,
  triggerClassName = "",
  disabled = false,
  invalid = false,
  iconOnly = false,
  menuWidth,
  maxMenuHeight = 226,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 0,
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);
  const normalizedTriggerClassName = triggerClassName
    .split(/\s+/)
    .filter((className) => {
      const normalized = className.replace(/^!/, "");
      return /^(?:w-|min-w-|max-w-|ml-|mr-|mt-|mb-|self-|shrink-0|flex-|grid-|col-span-|justify-|items-)/.test(normalized);
    })
    .map((className) => className.replace(/^!/, ""))
    .join(" ");

  useEffect(() => {
    if (!open || disabled) return;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      const boundary = menuBoundaryRef?.current?.getBoundingClientRect();
      if (rect) {
        setMenuPosition(
          getMenuPosition(
            rect,
            options.length,
            boundary,
            disableMenuScroll,
            menuWidth,
            maxMenuHeight,
          ),
        );
      }
    };
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target))
        setOpen(false);
    };
    const handleScroll = (event: Event) => {
      if (menuBoundaryRef?.current?.contains(event.target as Node)) {
        setOpen(false);
        return;
      }
      updatePosition();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick, true);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick, true);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [
    open,
    options.length,
    disableMenuScroll,
    menuBoundaryRef,
    disabled,
    menuWidth,
    maxMenuHeight,
  ]);

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open && !disabled}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          if (open) {
            setOpen(false);
            return;
          }
          const rect = triggerRef.current?.getBoundingClientRect();
          const boundary = menuBoundaryRef?.current?.getBoundingClientRect();
          if (rect) {
            setMenuPosition(
              getMenuPosition(
                rect,
                options.length,
                boundary,
                disableMenuScroll,
                menuWidth,
                maxMenuHeight,
              ),
            );
          }
          setOpen(true);
        }}
        className={`org-styled-select relative flex w-full items-center gap-3 rounded-xl border border-blue-100 bg-white py-3 pl-4 pr-11 text-left text-sm font-semibold text-[#14226B] shadow-sm outline-none transition hover:border-blue-200 focus-visible:border-[#1D5BFF] focus-visible:ring-4 focus-visible:ring-blue-100 ${open ? "ring-4 ring-blue-100" : ""} ${invalid ? "!border-rose-500" : ""} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-70 ${normalizedTriggerClassName}`}
      >
        {leadingIcon && <span className="shrink-0 text-[#1D4ED8]">{leadingIcon}</span>}
        {!iconOnly && (
          <span className="min-w-0 flex-1 truncate">
            {selectedOption?.label ?? placeholder ?? value}
          </span>
        )}
        {!iconOnly && (
          <ChevronDown
            size={16}
            className={`absolute right-4 top-1/2 -translate-y-1/2 text-[#14226B] transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {open &&
        !disabled &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
              maxHeight: menuPosition.maxHeight,
            }}
            className="org-styled-select-menu fixed z-[9999] overflow-y-auto rounded-xl border border-blue-200 bg-white p-2 shadow-[0_20px_50px_rgba(20,34,107,0.28)] ring-1 ring-blue-100"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`org-styled-select-option flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  value === option.value
                    ? "bg-blue-50 text-[#1D4ED8]"
                    : "text-[#14226B] hover:bg-slate-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default StyledSelect;
