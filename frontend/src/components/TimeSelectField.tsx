import React from "react";
import StyledSelect from "../pages/EmployeeDashboard/components/StyledSelect";

const HOURS = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");
  return { value, label: value };
});
const MINUTES = Array.from({ length: 60 }, (_, minute) => {
  const value = String(minute).padStart(2, "0");
  return { value, label: value };
});
const PERIODS = [
  { value: "AM", label: "AM" },
  { value: "PM", label: "PM" },
];

const parseTime = (value: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return { hour: "", minute: "", period: "" };

  const hour24 = Number(match[1]);
  if (hour24 < 0 || hour24 > 23) return { hour: "", minute: "", period: "" };
  return {
    hour: String(hour24 % 12 || 12).padStart(2, "0"),
    minute: match[2],
    period: hour24 < 12 ? "AM" : "PM",
  };
};

const to24HourTime = (hour12: string, minute: string, period: string) => {
  const hour = Number(hour12) % 12;
  const hour24 = period === "PM" ? hour + 12 : hour;
  return `${String(hour24).padStart(2, "0")}:${minute}`;
};

type TimeSelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hideLabel?: boolean;
};

const TimeSelectField: React.FC<TimeSelectFieldProps> = ({ label, value, onChange, hideLabel = false }) => {
  const { hour, minute, period } = parseTime(value);
  const triggerClassName =
    "!h-10 !min-w-0 !justify-center !rounded-lg !border-slate-200 !px-2 !py-2 !pr-7 !text-xs !font-semibold !shadow-none";

  return (
    <fieldset className="min-w-0">
      {!hideLabel && <legend className="text-[12px] font-semibold text-[#4B5F7D]">{label}</legend>}
      <div className={`${hideLabel ? "" : "mt-1.5 "}grid grid-cols-3 gap-1.5`}>
        <StyledSelect
          value={hour}
          placeholder="HH"
          options={HOURS}
          onChange={(nextHour) => onChange(to24HourTime(nextHour, minute || "00", period || "AM"))}
          ariaLabel={`${label} hour`}
          triggerClassName={triggerClassName}
          menuWidth={112}
          maxMenuHeight={240}
        />
        <StyledSelect
          value={minute}
          placeholder="MM"
          options={MINUTES}
          onChange={(nextMinute) => onChange(to24HourTime(hour || "12", nextMinute, period || "AM"))}
          ariaLabel={`${label} minute`}
          triggerClassName={triggerClassName}
          menuWidth={112}
          maxMenuHeight={240}
        />
        <StyledSelect
          value={period}
          placeholder="AM/PM"
          options={PERIODS}
          onChange={(nextPeriod) => onChange(to24HourTime(hour || "12", minute || "00", nextPeriod))}
          ariaLabel={`${label} AM or PM`}
          triggerClassName={triggerClassName}
          menuWidth={112}
          maxMenuHeight={120}
        />
      </div>
    </fieldset>
  );
};

export default TimeSelectField;
