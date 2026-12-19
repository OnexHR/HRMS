import type { ReactNode } from "react";
import { Search, type LucideIcon } from "lucide-react";
import UnifiedStatCard from "../../../components/UnifiedStatCard";
import StyledSelect, { type SelectOption } from "../../EmployeeDashboard/components/StyledSelect";

type IconTone = "orange" | "green" | "blue" | "amber";

export function PageHeading({ eyebrow, title, description, icon: Icon, iconTone = "orange", children, className }: {
  eyebrow: string; title: string; description: string; icon: LucideIcon; iconTone?: IconTone; children?: ReactNode; className?: string;
}) {
  const headingStyle = {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif',
    fontSize: "24px",
    fontWeight: 700,
    lineHeight: "32px",
    letterSpacing: "normal",
  } as const;
  return (
    <div className={`sa-page-heading sa-heading-row${className ? ` ${className}` : ""}`}>
      <div><span className="sa-eyebrow">{eyebrow}</span><h1 style={headingStyle}><Icon className={`sa-page-heading-icon sa-insight-icon-${iconTone}`} aria-hidden="true" size={23} />{title}</h1><p>{description}</p></div>
      {children && <div className="sa-heading-actions">{children}</div>}
    </div>
  );
}

export function StatusBadge({ status, label = status }: { status: string; label?: string }) {
  const tone = ["Active", "Published", "Approved", "Sent"].includes(status) ? "green"
    : ["Suspended", "Rejected"].includes(status) ? "red"
      : status === "Awaiting Applicant Response" ? "orange"
        : ["Scheduled", "Under Review"].includes(status) ? "blue" : "amber";
  return <span className={`sa-status sa-status-${tone}`} aria-label={status} title={status}><span aria-hidden="true" /><span className="sa-status-label">{label}</span></span>;
}

export function MetricCard({ label, value, helper, icon: Icon, tone, className }: {
  label: string; value: ReactNode; helper?: ReactNode; icon: LucideIcon; tone: string; className?: string;
}) {
  const unifiedTone = tone === "green" ? "system-emerald" : tone === "red" ? "system-rose" : `system-${tone}`;
  const cardClassName = ["sa-metric-card", `sa-metric-tone-${tone}`, className].filter(Boolean).join(" ");

  return (
    <UnifiedStatCard
      label={label}
      value={value}
      icon={<Icon size={18} />}
      tone={unifiedTone}
      detail={helper}
      className={cardClassName}
    />
  );
}

export function SearchBox({ value, onChange, placeholder }: {
  value: string; onChange: (value: string) => void; placeholder: string;
}) {
  return <label className="sa-search-box"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}

export function AdminSelect({ name, value, options, onChange, ariaLabel }: {
  name?: string; value: string; options: SelectOption[]; onChange: (value: string) => void; ariaLabel: string;
}) {
  return <StyledSelect name={name} theme="system-admin" value={value} options={options} onChange={onChange} ariaLabel={ariaLabel} />;
}

export function SelectField({ label, name, value, options, onChange }: {
  label: string; name: string; value: string; options: SelectOption[]; onChange: (value: string) => void;
}) {
  return <div className="sa-form-field"><span>{label}</span><AdminSelect name={name} value={value} options={options} onChange={onChange} ariaLabel={label} /></div>;
}

export function Field({ label, name, type = "text", required = false, defaultValue }: {
  label: string; name: string; type?: string; required?: boolean; defaultValue?: string;
}) {
  return <label className="sa-form-field"><span>{label}</span><input name={name} type={type} required={required} defaultValue={defaultValue} /></label>;
}

export function Toggle({ name, label, description, checked }: {
  name: string; label: string; description: string; checked: boolean;
}) {
  return <label className="sa-toggle-row"><span><strong>{label}</strong><small>{description}</small></span><input name={name} type="checkbox" defaultChecked={checked} /></label>;
}

