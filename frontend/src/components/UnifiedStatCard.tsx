import React, { useEffect, useRef } from "react";

type UnifiedStatCardProps = {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  tone: string;
  detail?: React.ReactNode;
  detailClassName?: string;
  footer?: React.ReactNode;
  valueColor?: string;
  compact?: boolean;
  dense?: boolean;
  wrapCompact?: boolean;
  className?: string;
  onClick?: () => void;
};

const UnifiedStatCard: React.FC<UnifiedStatCardProps> = ({
  label,
  value,
  icon,
  tone,
  detail,
  detailClassName = "",
  footer,
  valueColor,
  compact = false,
  dense = false,
  wrapCompact = false,
  className: additionalClassName = "",
  onClick,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;
    const updateNarrowClass = () => {
      element.classList.toggle("hms-stat-narrow", element.getBoundingClientRect().width <= 170);
    };
    updateNarrowClass();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateNarrowClass);
      return () => window.removeEventListener("resize", updateNarrowClass);
    }
    const observer = new ResizeObserver(updateNarrowClass);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toneKey =
    tone.includes("purple") ? "purple"
      : tone.includes("emerald") ? "green"
        : tone.includes("orange") ? "orange"
          : tone.includes("rose") ? "red"
            : "blue";
  const compactTextClass = wrapCompact
    ? "whitespace-normal break-words"
    : "truncate whitespace-nowrap";
  const content = compact ? (
    <>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <span
          className="hms-stat-label block min-w-0 text-left font-extrabold uppercase leading-tight tracking-[0.12em] text-[#617492]"
          title={label}
        >
          {label}
        </span>
        {icon && <span className="hms-stat-icon">{icon}</span>}
      </div>
      <span
        className={`mt-2 block min-w-0 text-left font-black leading-tight text-[#10284A] ${compactTextClass}`}
        style={{ fontSize: "clamp(20px, 7cqw, 28px)", color: valueColor }}
      >
        {value}
      </span>
      {detail != null && (
        <span className={`mt-0.5 block min-w-0 text-left text-[11px] font-medium text-[#8795AA] ${compactTextClass} ${detailClassName}`}>
          {detail}
        </span>
      )}
      {footer}
    </>
  ) : (
    <>
      <div className="flex min-w-0 items-start justify-between gap-4">
        <span
          className="hms-stat-label min-w-0 text-left font-extrabold uppercase leading-tight tracking-[0.12em] text-[#617492]"
          title={label}
        >
          {label}
        </span>
        {icon && <span className="hms-stat-icon">{icon}</span>}
      </div>
      <div className="mt-3 flex min-w-0 items-baseline justify-start">
        <span
          className="max-w-full truncate whitespace-nowrap text-left font-black leading-tight text-[#10284A]"
          style={{ fontSize: "clamp(28px, 11cqw, 38px)", color: valueColor }}
        >
          {value}
        </span>
      </div>
      {detail != null && (
        <div className={`mt-1 truncate whitespace-nowrap text-left text-[12px] font-medium text-[#52658F] ${detailClassName}`}>
          {detail}
        </div>
      )}
      {footer}
    </>
  );
  const className = `hms-stat-card admin-stat-card hms-stat-${toneKey} min-w-0 border ${compact ? `rounded-xl ${dense ? "p-3" : "p-4"}` : "rounded-2xl p-5"} ${tone} ${additionalClassName}`;
  const setCardRef = (element: HTMLElement | null) => {
    cardRef.current = element;
  };

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={`${className} w-full text-left transition hover:brightness-[0.98]`}
      ref={setCardRef}
    >
      <div className="hms-stat-content">{content}</div>
    </button>
  ) : (
    <div className={className} ref={setCardRef}>
      <div className="hms-stat-content">{content}</div>
    </div>
  );
};

export default UnifiedStatCard;
