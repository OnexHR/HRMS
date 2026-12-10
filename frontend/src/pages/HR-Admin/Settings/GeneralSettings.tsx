
import React, { useState } from "react";
import { CalendarDays, Clock, Settings } from "lucide-react";
import ConfirmationModal from "../../../components/ConfirmationModal";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

const defaultSettings = {
  timezone: "Asia/Kolkata",
  dateFormat: "DD-MM-YYYY",
  timeFormat: "12 Hours (AM/PM)",
};

const GeneralSettings: React.FC = () => {
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [timezone, setTimezone] = useState(defaultSettings.timezone);
  const [dateFormat, setDateFormat] = useState(defaultSettings.dateFormat);
  const [timeFormat, setTimeFormat] = useState(defaultSettings.timeFormat);
  const [savedSettings, setSavedSettings] = useState(defaultSettings);

  const hasChanges =
    timezone !== savedSettings.timezone ||
    dateFormat !== savedSettings.dateFormat ||
    timeFormat !== savedSettings.timeFormat;
  const now = new Date();
  const dateValues: Record<string, string> = {};

  new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .formatToParts(now)
    .forEach((part) => {
      if (part.type !== "literal") dateValues[part.type] = part.value;
    });

  const previewDate =
    dateFormat === "DD-MM-YYYY"
      ? `${dateValues.day}-${dateValues.month}-${dateValues.year}`
      : dateFormat === "MM-DD-YYYY"
        ? `${dateValues.month}-${dateValues.day}-${dateValues.year}`
        : `${dateValues.year}-${dateValues.month}-${dateValues.day}`;
  const previewTime = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: timeFormat === "12 Hours (AM/PM)",
  }).format(now);

  const handleSave = () => {
    setSavedSettings({ timezone, dateFormat, timeFormat });
    setNoticeOpen(true);
  };

  return (
    <>
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Settings className="h-7 w-7 text-blue-600" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            General Settings
          </h2>
          <p className="text-xs text-slate-500">
            Basic organization settings.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Timezone *
          </label>
          <StyledSelect
            value={timezone}
            onChange={setTimezone}
            options={[
              { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
              { value: "UTC", label: "UTC" },
              { value: "America/New_York", label: "America/New_York" },
              { value: "Europe/London", label: "Europe/London" },
            ]}
            ariaLabel="Timezone"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Date Format
          </label>
          <StyledSelect
            value={dateFormat}
            onChange={setDateFormat}
            options={[
              { value: "DD-MM-YYYY", label: "DD-MM-YYYY" },
              { value: "MM-DD-YYYY", label: "MM-DD-YYYY" },
              { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
            ]}
            ariaLabel="Date format"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Time Format
          </label>
          <StyledSelect
            value={timeFormat}
            onChange={setTimeFormat}
            options={[
              { value: "12 Hours (AM/PM)", label: "12 Hours (AM/PM)" },
              { value: "24 Hours", label: "24 Hours" },
            ]}
            ariaLabel="Time format"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>
      </div>

      <section className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays className="text-blue-600" size={17} />
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Date & time preview
            </h3>
            <p className="text-xs text-slate-500">
              Updates with your selected preferences.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-blue-200 bg-white px-3 py-2">
            <p className="text-[11px] font-medium text-slate-500">Date</p>
            <p className="mt-0.5 text-sm font-semibold text-[#14226B]">
              {previewDate}
            </p>
          </div>
          <div className="rounded-lg border border-blue-200 bg-white px-3 py-2">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Clock size={12} />
              Time
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#14226B]">
              {previewTime}
            </p>
          </div>
        </div>
      </section>

      <div className="mt-auto flex justify-end pt-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!hasChanges}
          className={`rounded-lg px-5 py-1.5 text-sm font-semibold transition ${
            hasChanges
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "cursor-not-allowed bg-slate-200 text-slate-400"
          }`}
        >
          Save Changes
        </button>
      </div>
    </div>
    {noticeOpen && (
      <ConfirmationModal
        eyebrow="General settings"
        title="Information"
        message="Settings saved locally. Backend integration is pending."
        confirmLabel="OK"
        icon={Settings}
        danger={false}
        showCancel={false}
        onCancel={() => setNoticeOpen(false)}
        onConfirm={() => setNoticeOpen(false)}
      />
    )}
    </>
  );
};

export default GeneralSettings;
