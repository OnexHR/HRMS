import React from "react";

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
  const compactTextClass = wrapCompact
    ? "whitespace-normal break-words"
    : "truncate whitespace-nowrap";
  const content = compact ? (
    <>
      <span
        className={`block min-w-0 text-left font-semibold leading-tight text-[#6B7C99] ${compactTextClass}`}
        style={{ fontSize: "clamp(12px, 4cqw, 14px)" }}
        title={label}
      >
        {label}
      </span>
      <span
        className={`mt-1 block min-w-0 text-left font-extrabold leading-tight text-[#10284A] ${compactTextClass}`}
        style={{ fontSize: "clamp(17px, 6cqw, 20px)", color: valueColor }}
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
      <div className="flex min-h-9 min-w-0 items-center justify-center gap-2">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
            {icon}
          </span>
        )}
        <span
          className="min-w-0 truncate whitespace-nowrap text-center font-semibold leading-tight text-[#14226B]"
          style={{ fontSize: "clamp(14px, 5cqw, 16px)" }}
          title={label}
        >
          {label}
        </span>
      </div>
      <div className="mt-2.5 flex min-w-0 items-baseline justify-center">
        <span
          className="max-w-full truncate whitespace-nowrap text-center font-extrabold leading-tight text-[#14226B]"
          style={{ fontSize: "clamp(20px, 10.5cqw, 28px)" }}
        >
          {value}
        </span>
      </div>
      {detail != null && (
        <div className={`mt-1 truncate whitespace-nowrap text-center text-[11px] font-medium text-[#52658F] ${detailClassName}`}>
          {detail}
        </div>
      )}
      {footer}
    </>
  );
  const className = `admin-stat-card min-w-0 border ${compact ? `rounded-xl ${dense ? "p-2.5" : "p-3"}` : "rounded-2xl p-3"} ${tone} ${additionalClassName}`;
  const style = { containerType: "inline-size" as const };

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={`${className} w-full text-left transition hover:brightness-[0.98]`}
      style={style}
    >
      {content}
    </button>
  ) : (
    <div className={className} style={style}>
      {content}
    </div>
  );
};

export default UnifiedStatCard;
