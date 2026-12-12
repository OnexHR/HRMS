import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ChevronRight, Home, Search, X } from "lucide-react";
import StyledSelect, { type SelectOption } from "../EmployeeDashboard/components/StyledSelect";
import UnifiedStatCard from "../../components/UnifiedStatCard";

/* ---------- small helpers ---------- */
export const initials = (name: string) =>
  name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";

export function field(value: unknown, key: string): string {
  if (typeof value !== "object" || value === null) return "";
  const found = (value as Record<string, unknown>)[key];
  return typeof found === "string" ? found : "";
}

export function downloadCsv(filename: string, rows: Array<Array<string | number>>) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function lastMonths(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (count - 1 - i));
    return date;
  });
}
export const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
export const monthLabel = (date: Date) => date.toLocaleDateString("en-US", { month: "short" });

/* ---------- pills ---------- */
export type Tone = "blue" | "green" | "orange" | "purple" | "red" | "grey";
const pillTones: Record<Tone, { cls: string; dot: string }> = {
  green: { cls: "bg-[#E7F7EE] text-[#169A5F]", dot: "bg-[#22B573]" },
  orange: { cls: "bg-[#FFF1E3] text-[#E57F1F]", dot: "bg-[#F59E42]" },
  red: { cls: "bg-[#FFE9EA] text-[#D2444F]", dot: "bg-[#EF5B67]" },
  blue: { cls: "bg-[#E6EFFF] text-[#2F6BEA]", dot: "bg-[#2F6BEA]" },
  purple: { cls: "bg-[#EEE9FF] text-[#6B4EE0]", dot: "bg-[#7C5CF0]" },
  grey: { cls: "bg-[#F1F4F8] text-[#687990]", dot: "bg-[#A3AFC2]" },
};
export function toneFor(text: string): Tone {
  const key = text.toLowerCase();
  if (key.includes("leave")) return "orange";
  if (key.includes("reject") || key.includes("absent") || key.includes("inactive") || key.includes("review")) return "red";
  if (key.includes("pending") || key.includes("late")) return "orange";
  if (key.includes("progress")) return "blue";
  if (key.includes("not started")) return "purple";
  if (key.includes("approved") || key.includes("present") || key.includes("active") || key.includes("completed") || key.includes("excellent") || key.includes("good")) return "green";
  return "grey";
}
export function Pill({ text, tone }: { text: string; tone?: Tone }) {
  const style = pillTones[tone ?? toneFor(text)];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />{text}
    </span>
  );
}

/* ---------- cards ---------- */
const statTones = {
  blue: { background: "bg-[#E4ECFF]", icon: "text-[#1D4ED8]" },
  green: { background: "bg-[#DDF6E6]", icon: "text-green-600" },
  orange: { background: "bg-[#FFE9D6]", icon: "text-orange-600" },
  purple: { background: "bg-[#F0E4FF]", icon: "text-violet-600" },
  red: { background: "bg-[#FFE1E3]", icon: "text-rose-600" },
};
export function StatCard({ label, value, sub, icon: Icon, tone }: { label: string; value: React.ReactNode; sub: string; icon: React.ElementType; tone: keyof typeof statTones }) {
  const style = statTones[tone];
  return (
    <UnifiedStatCard
      label={label}
      value={value}
      detail={sub}
      icon={<Icon size={18} className={style.icon} />}
      tone={`${style.background} border-white/80`}
    />
  );
}

export const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <section className={`rounded-xl border border-[#E6ECF6] bg-white p-5 shadow-[0_2px_10px_rgba(30,64,120,.05)] ${className}`}>{children}</section>
);
export const CardTitle: React.FC<{ icon: React.ElementType; title: string; action?: React.ReactNode; size?: "default" | "large" }> = ({ icon: Icon, title, action }) => (
  <div className="flex items-center justify-between gap-3">
    <div className="flex items-center gap-2.5"><Icon size={20} className="text-[#2459A6]" /><h2 className="text-[20px] font-extrabold text-[#14226B]">{title}</h2></div>
    {action}
  </div>
);
export const LinkButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="flex items-center gap-1 text-[11px] font-bold text-[#2459A6] hover:underline">{children} <ArrowRight size={13} /></button>
);
export const SearchField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  className?: string;
}> = ({ value, onChange, placeholder, ariaLabel, className = "" }) => (
  <div
    role="search"
    className={`manager-search-field flex h-10 min-w-[200px] items-center gap-2 rounded-lg border border-[#DCE6F7] bg-white px-3 text-[#2459A6] transition focus-within:border-[#1D5BFF] focus-within:ring-4 focus-within:ring-blue-100 ${className}`}
  >
    <Search size={15} className="shrink-0" />
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="manager-search-input !border-0 !rounded-none !bg-transparent !shadow-none !outline-none focus:!border-0 focus:!shadow-none focus:!outline-none focus:!ring-0 min-w-0 flex-1 text-[13px] text-[#10284A] placeholder:text-[#7C8CA6]"
    />
    {value && (
      <button
        type="button"
        aria-label={`Clear ${ariaLabel.toLowerCase()}`}
        onClick={() => onChange("")}
        className="shrink-0 text-[#617492] transition hover:text-[#1D4ED8]"
      >
        <X size={14} />
      </button>
    )}
  </div>
);
export function QuickActions({ items }: { items: Array<[string, React.ElementType, () => void]> }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3">
      {items.map(([label, Icon, onClick]) => (
        <button key={label} type="button" onClick={onClick} className="flex h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-[#DCE6F7] bg-gradient-to-b from-[#F3F8FF] to-[#E6F0FF] px-2 text-center text-[12px] font-bold text-[#10284A] transition hover:border-[#1F63E8] hover:shadow-sm">
          <Icon size={23} className="text-[#1F63E8]" />{label}
        </button>
      ))}
    </div>
  );
}
export const Th: React.FC<{ children?: React.ReactNode; first?: boolean; last?: boolean }> = ({ children, first, last }) => (
  <th className={`py-2.5 ${first ? "rounded-l-md pl-3" : ""} ${last ? "rounded-r-md pr-3" : ""}`}>{children}</th>
);
export const Avatar: React.FC<{ name: string; size?: number }> = ({ name, size = 32 }) => (
  <div style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#DCE9FB] to-[#C4D9F8] text-[11px] font-bold text-[#2459A6]">{initials(name)}</div>
);
export const Pager: React.FC<{ page: number; pages: number; setPage: (page: number) => void; label: string }> = ({ page, pages, setPage, label }) => (
  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#52688A]">
    <p>{label}</p>
    <div className="flex items-center gap-1">
      <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded border border-[#E1E8F2] disabled:opacity-40">‹</button>
      {Array.from({ length: Math.min(pages, 4) }, (_, i) => i + 1).map((n) => (
        <button type="button" key={n} onClick={() => setPage(n)} className={`grid h-8 w-8 place-items-center rounded ${n === page ? "bg-[#1F63E8] text-white" : "border border-[#E1E8F2]"}`}>{n}</button>
      ))}
      <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded border border-[#E1E8F2] disabled:opacity-40">›</button>
    </div>
  </div>
);
export function SelectBox({ value, onChange, allLabel, options }: { value: string; onChange: (value: string) => void; allLabel: string; options: string[] }) {
  const selectOptions: SelectOption[] = [
    { value: "", label: allLabel },
    ...options.map((item) => ({ value: item, label: item })),
  ];
  return (
    <div className="min-w-[160px] max-w-full">
      <StyledSelect
        value={value}
        onChange={onChange}
        options={selectOptions}
        ariaLabel={allLabel}
        triggerClassName="h-10 min-w-0 py-2.5 pl-3 pr-10 text-[13px] shadow-[0_4px_14px_rgba(37,70,170,0.08)]"
      />
    </div>
  );
}
export const PrimaryButton: React.FC<{ onClick: () => void; children: React.ReactNode; outline?: boolean; gradient?: boolean }> = ({ onClick, children, outline, gradient }) => (
  <button type="button" onClick={onClick} className={`flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold transition ${gradient ? (outline ? "border border-[#C7D8FF] bg-gradient-to-r from-[#F8FBFF] to-[#E6EEFF] text-[#2459A6] hover:brightness-105" : "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-sm hover:brightness-110") : outline ? "border border-[#1F63E8] bg-white text-[#1F63E8] hover:bg-[#EEF4FF]" : "bg-[#1F63E8] text-white shadow-[0_4px_12px_rgba(31,99,232,.3)] hover:bg-[#1850C0]"}`}>{children}</button>
);

/* ---------- modal ---------- */
function useModalBehavior(onClose: () => void) {
  const closeRef = React.useRef(onClose);

  React.useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
}

export function InfoModal({ title, message, onClose }: { title: string; message: string; onClose: () => void }) {
  useModalBehavior(onClose);
  return (
    <div className="manager-modal-backdrop fixed inset-0 grid place-items-center overflow-y-auto p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" className="manager-modal-card my-auto w-full max-w-sm bg-white p-5" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-sm font-extrabold">{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X size={17} /></button></div>
        <p className="mt-3 text-xs leading-5 text-[#52688A]">{message}</p>
        <button type="button" onClick={onClose} className="mt-4 rounded-lg bg-[#1F63E8] px-4 py-2 text-xs font-bold text-white">Okay</button>
      </section>
    </div>
  );
}
export function DetailModal({ title, subtitle, rows, onClose }: { title: string; subtitle?: string; rows: Array<[string, React.ReactNode]>; onClose: () => void }) {
  useModalBehavior(onClose);
  return (
    <div className="manager-modal-backdrop fixed inset-0 grid place-items-center overflow-y-auto p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-label={title} className="manager-modal-card my-auto w-full max-w-sm bg-white p-5" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3"><Avatar name={title} size={44} /><div><h2 className="text-sm font-extrabold">{title}</h2>{subtitle && <p className="mt-0.5 text-[11px] text-[#617492]">{subtitle}</p>}</div></div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
          {rows.map(([label, value]) => <div key={label} className="rounded-lg bg-[#F8FAFD] p-3"><dt className="text-[#8795AA]">{label}</dt><dd className="mt-1 break-words font-bold">{value}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}

/* ---------- donut ---------- */
export function Donut({ segments, max, size = 150, thickness = 22, children }: { segments: Array<{ value: number; color: string }>; max?: number; size?: number; thickness?: number; children?: React.ReactNode }) {
  const total = max ?? segments.reduce((sum, s) => sum + s.value, 0);
  let acc = 0;
  const stops = total > 0
    ? segments.map((s) => { const from = (acc / total) * 100; acc += s.value; return `${s.color} ${from}% ${(acc / total) * 100}%`; }).concat(acc < total ? [`#E8EEF8 ${(acc / total) * 100}% 100%`] : []).join(", ")
    : "#E8EEF8 0% 100%";
  return (
    <div className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: `conic-gradient(${stops})` }}>
      <div className="grid place-items-center rounded-full bg-white text-center" style={{ width: size - thickness * 2, height: size - thickness * 2 }}>{children}</div>
    </div>
  );
}

/* ---------- line chart (SVG) ---------- */
export type Series = { name: string; color: string; values: Array<number | null>; fill?: boolean };
export function LineChart({ labels, series, yMax, yMin = 0, ticks = 4, suffix = "", showValues = true, emptyMessage, dashed, chartHeight = 230, showTooltip = false, tooltipLabels }: {
  labels: string[]; series: Series[]; yMax: number; yMin?: number; ticks?: number; suffix?: string; showValues?: boolean; emptyMessage?: string; dashed?: number; chartHeight?: number; showTooltip?: boolean; tooltipLabels?: string[];
}) {
  const gid = React.useId().replace(/:/g, "");
  const [activePoint, setActivePoint] = React.useState<{ x: number; y: number; label: string; value: number; seriesName: string } | null>(null);
  const W = 640, H = chartHeight, L = 46, R = 14, T = 20, B = 36;
  const iw = W - L - R, ih = H - T - B;
  const x = (i: number) => L + 22 + ((iw - 44) * i) / Math.max(1, labels.length - 1);
  const y = (v: number) => T + ih - ((v - yMin) / (yMax - yMin || 1)) * ih;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => yMin + ((yMax - yMin) * i) / ticks);
  const tooltipX = activePoint ? Math.max(130, Math.min(W - 130, activePoint.x)) : 0;
  const tooltipY = activePoint ? Math.max(T + 42, activePoint.y - 6) : 0;
  const handleChartPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !labels.length) {
      setActivePoint(null);
      return;
    }
    const pointerX = ((event.clientX - bounds.left) / bounds.width) * W;
    const pointerY = ((event.clientY - bounds.top) / bounds.height) * H;
    const nearestIndex = labels.reduce((nearest, _, index) =>
      Math.abs(x(index) - pointerX) < Math.abs(x(nearest) - pointerX) ? index : nearest, 0);
    let nearestSeries: { name: string; value: number; pointY: number } | null = null;
    for (const item of series) {
      const value = item.values[nearestIndex];
      if (value === null || value === undefined) continue;
      const pointY = y(value);
      if (!nearestSeries || Math.abs(pointY - pointerY) < Math.abs(nearestSeries.pointY - pointerY)) {
        nearestSeries = { name: item.name, value, pointY };
      }
    }

    if (!nearestSeries) {
      setActivePoint(null);
      return;
    }
    setActivePoint({
      x: x(nearestIndex),
      y: nearestSeries.pointY,
      label: tooltipLabels?.[nearestIndex] ?? labels[nearestIndex] ?? "",
      value: nearestSeries.value,
      seriesName: nearestSeries.name,
    });
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      data-tooltip-chart={showTooltip ? "true" : undefined}
      onPointerMove={showTooltip ? handleChartPointerMove : undefined}
      onPointerLeave={showTooltip ? () => setActivePoint(null) : undefined}
    >
      <defs>
        {series.map((s, i) => <linearGradient key={i} id={`${gid}${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.color} stopOpacity=".22" /><stop offset="100%" stopColor={s.color} stopOpacity=".02" /></linearGradient>)}
        <filter id={`${gid}-tooltip-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#14226B" floodOpacity=".18" />
        </filter>
      </defs>
      {tickValues.map((t) => (
        <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#EDF1F7" /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7C8CA6">{Math.round(t * 10) / 10}{suffix}</text></g>
      ))}
      {dashed !== undefined && <line x1={L} x2={W - R} y1={y(dashed)} y2={y(dashed)} stroke="#90A9CF" strokeDasharray="5 5" />}
      {labels.map((label, i) => (
        <text key={i} x={x(i)} y={H - 16} textAnchor="middle" fontSize="11" fill="#617492">
          {label.split("\n").map((line, j) => <tspan key={j} x={x(i)} dy={j === 0 ? 0 : 13}>{line}</tspan>)}
        </text>
      ))}
      {emptyMessage ? (
        <text x={W / 2} y={T + ih / 2} textAnchor="middle" fontSize="13" fill="#8795AA">{emptyMessage}</text>
      ) : series.map((s, si) => {
        const pts = s.values.map((v, i) => (v === null ? null : { x: x(i), y: y(v), v, index: i }));
        const valid = pts.filter((p): p is { x: number; y: number; v: number; index: number } => p !== null);
        if (!valid.length) return null;
        const path = valid.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
        return (
          <g key={s.name}>
            {s.fill && <path d={`${path} L ${valid[valid.length - 1].x} ${y(yMin)} L ${valid[0].x} ${y(yMin)} Z`} fill={`url(#${gid}${si})`} />}
            <path d={path} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {valid.map((p) => {
              const label = labels[p.index] ?? "";
              const tooltipLabel = tooltipLabels?.[p.index] ?? label;
              const setPoint = () => setActivePoint({ x: p.x, y: p.y, label: tooltipLabel, value: p.v, seriesName: s.name });
              return (
                <g
                  key={p.index}
                  tabIndex={showTooltip ? 0 : undefined}
                  aria-label={showTooltip ? `${s.name}, ${tooltipLabel}: ${p.v}${suffix}` : undefined}
                  data-chart-point={showTooltip ? `${label}-${p.index}` : undefined}
                  onFocus={showTooltip ? setPoint : undefined}
                  onBlur={showTooltip ? () => setActivePoint(null) : undefined}
                  className={showTooltip ? "focus:outline-none" : undefined}
                >
                  {showTooltip && <circle cx={p.x} cy={p.y} r="12" fill="transparent" />}
                  <circle cx={p.x} cy={p.y} r="4" fill={s.color} />
                  {showValues && <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#10284A">{p.v}{suffix}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      {showTooltip && activePoint && (
        <g pointerEvents="none">
          <rect x={tooltipX - 130} y={tooltipY - 54} width="260" height="42" rx="10" fill="#fff" stroke="#C9D8F7" filter={`url(#${gid}-tooltip-shadow)`} />
          <path d={`M ${tooltipX - 6} ${tooltipY - 13} L ${tooltipX} ${tooltipY - 4} L ${tooltipX + 6} ${tooltipY - 13}`} fill="#fff" stroke="#C9D8F7" />
          <text x={tooltipX} y={tooltipY - 35} textAnchor="middle" fontSize="12" fontWeight="700" fill="#14226B">
            {activePoint.label}: {activePoint.value}{suffix}
          </text>
          <text x={tooltipX} y={tooltipY - 19} textAnchor="middle" fontSize="10" fill="#617492">{activePoint.seriesName}</text>
        </g>
      )}
    </svg>
  );
}
export const Legend: React.FC<{ items: Array<[string, string]> }> = ({ items }) => (
  <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#4B5F7D]">
    {items.map(([name, color]) => <span key={name} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{name}</span>)}
  </div>
);

/* ---------- page shell ---------- */
export function PageShell({ crumb, title, subtitle, icon: Icon, actions, children }: { crumb: string; title: string; subtitle: string; icon: React.ElementType; actions?: React.ReactNode; children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#DCE8FA] bg-gradient-to-r from-[#E6F0FF] via-[#EEF4FF] to-[#D9E8FF] px-4 py-5 sm:px-6 lg:px-6">
        <div className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full bg-white/55" />
        <div className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 text-[#2F6BEA]/20 md:block"><Icon size={120} strokeWidth={1.3} /></div>
        <nav aria-label="Breadcrumb" className="relative flex items-center gap-1.5 text-[12px] text-[#4B5F7D]">
          <Home size={14} className="text-[#2459A6]" />
          <button type="button" onClick={() => navigate("/manager")} className="hover:underline">Dashboard</button>
          <ChevronRight size={12} /><span>{crumb}</span>
        </nav>
        <div className="relative mt-2 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
              <Icon size={25} strokeWidth={2} />
            </span>
            <div><h1 className="text-[24px] font-extrabold leading-tight tracking-tight text-[#10284A]">{title}</h1><p className="mt-1.5 text-[13px] text-[#4B5F7D]">{subtitle}</p></div>
          </div>
          {actions && <div className="relative z-[1] flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </section>
<div className="space-y-6 p-4 sm:p-6">{children}</div>
    </div>
  );
}
