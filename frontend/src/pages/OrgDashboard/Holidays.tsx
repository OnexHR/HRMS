import React, { type FormEvent } from "react";
import { CalendarDays, Plus } from "lucide-react";
import AllHolidays from "../EmployeeDashboard/components/AllHolidays";
import HolidayNotice from "../EmployeeDashboard/components/HolidayNotice";
import UpcomingHoliday from "../EmployeeDashboard/components/UpComingHoliday";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import ConfirmationModal from "../../components/ConfirmationModal";
import { formatWithWeekday, type Holiday as CalendarHoliday } from "../../lib/holidayUtils";
import { Modal, ModalButtons } from "./Layout";
import type { Holiday } from "./data";
import { useOrg } from "./store";

type HolidayForm = {
  name: string;
  date: string;
  description: string;
};

const EMPTY_FORM: HolidayForm = { name: "", date: "", description: "" };
const holidayId = (holiday: Holiday) => holiday.id ?? `${holiday.date}-${holiday.name}`;

const OrgHolidays: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingHoliday, setEditingHoliday] = React.useState<CalendarHoliday | null>(null);
  const [holidayToConfirm, setHolidayToConfirm] = React.useState<CalendarHoliday | null>(null);
  const [form, setForm] = React.useState<HolidayForm>(EMPTY_FORM);
  const [error, setError] = React.useState<string | null>(null);
  const holidays: CalendarHoliday[] = data.holidays.map((holiday) => ({
    id: holidayId(holiday),
    name: holiday.name,
    date: holiday.date,
    description: holiday.description ?? "",
    cancelled: holiday.cancelled ?? false,
    added: holiday.added ?? false,
    note: holiday.note,
    noticeAt: holiday.noticeAt ?? null,
  }));

  const openAddForm = () => {
    setEditingHoliday(null);
    setForm(EMPTY_FORM);
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (holiday: CalendarHoliday) => {
    setEditingHoliday(holiday);
    setForm({
      name: holiday.name,
      date: holiday.date,
      description: holiday.description,
    });
    setError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingHoliday(null);
    setForm(EMPTY_FORM);
    setError(null);
  };

  const saveForm = () => {
    const name = form.name.trim();
    const description = form.description.trim();
    if (!name || !form.date) {
      setError("Holiday name and date are required.");
      return;
    }

    const updatedAt = new Date().toISOString();
    if (editingHoliday) {
      set("holidays", (current) => current.map((holiday) =>
        holidayId(holiday) === editingHoliday.id
          ? { ...holiday, name, date: form.date, description }
          : holiday,
      ));
      log(`Updated ${name} in the organization holiday calendar`, "blue");
      notify(`${name} updated in the holiday calendar.`);
    } else {
      set("holidays", (current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          name,
          date: form.date,
          description,
          type: "Company",
          cancelled: false,
          added: true,
          noticeAt: updatedAt,
        },
      ]);
      log(`Added ${name} to the organization holiday calendar`, "green");
      notify(`${name} added to the holiday calendar.`);
    }
    closeForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveForm();
  };

  const toggleCancellation = (holiday: CalendarHoliday) => {
    setHolidayToConfirm(holiday);
  };

  const confirmCancellation = () => {
    if (!holidayToConfirm) return;
    const holiday = holidayToConfirm;
    const updatedAt = new Date().toISOString();
    set("holidays", (current) => current.map((item) =>
      holidayId(item) === holiday.id
        ? {
            ...item,
            cancelled: !holiday.cancelled,
            note: holiday.cancelled ? undefined : "Cancelled by an organization administrator.",
            noticeAt: updatedAt,
          }
        : item,
    ));
    log(`${holiday.cancelled ? "Restored" : "Cancelled"} ${holiday.name} in the holiday calendar`, holiday.cancelled ? "green" : "red");
    notify(`${holiday.name} ${holiday.cancelled ? "restored" : "cancelled"}.`);
    setHolidayToConfirm(null);
  };

  return (
    <div className="space-y-6">
      {error && !formOpen && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <section className="relative flex min-h-[104px] flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
            <CalendarDays size={25} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">Holiday Calendar</h1>
            <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
              Add, edit, and manage holiday notices for your organization.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="employee-primary-action relative inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
        >
          <Plus size={18} />
          Add holiday
        </button>
      </section>

      <UpcomingHoliday holidays={holidays} />
      <HolidayNotice holidays={holidays} />
      <AllHolidays holidays={holidays} onEdit={openEditForm} onCancel={toggleCancellation} />

      {formOpen && (
        <Modal
          title={editingHoliday ? "Edit holiday" : "Add a holiday"}
          icon={CalendarDays}
          onClose={closeForm}
          footer={(
            <ModalButtons
              onCancel={closeForm}
              onSubmit={saveForm}
              submitLabel={editingHoliday ? "Save changes" : "Add holiday"}
            />
          )}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </p>
            )}
            <label className="block text-sm font-semibold text-[#14226B]">
              Holiday name
              <input
                autoFocus
                required
                maxLength={80}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-2 h-11 w-full rounded-xl border border-blue-200 bg-white px-3 text-sm font-normal text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                placeholder="e.g. Diwali"
              />
            </label>

            <label className="block text-sm font-semibold text-[#14226B]">
              Date
              <div className="mt-2">
                <LeaveDatePicker
                  value={form.date}
                  onChange={(date) => setForm((current) => ({ ...current, date }))}
                  label="Holiday date"
                />
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#14226B]">
              Description
              <textarea
                rows={3}
                maxLength={240}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                className="mt-2 w-full resize-none rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-normal text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                placeholder="Optional details for employees"
              />
            </label>
          </form>
        </Modal>
      )}

      {holidayToConfirm && (
        <ConfirmationModal
          eyebrow="Holiday confirmation"
          subtitle={`${holidayToConfirm.cancelled ? "Restore holiday" : "Cancel holiday"} · ${formatWithWeekday(holidayToConfirm.date)}`}
          message={holidayToConfirm.cancelled
            ? <>Restore “{holidayToConfirm.name}” to the organization holiday calendar?</>
            : <>Cancel “{holidayToConfirm.name}”? This will mark it as cancelled in the organization holiday calendar.</>}
          confirmLabel={holidayToConfirm.cancelled ? "Restore holiday" : "Cancel holiday"}
          icon={CalendarDays}
          danger={!holidayToConfirm.cancelled}
          onCancel={() => setHolidayToConfirm(null)}
          onConfirm={confirmCancellation}
        />
      )}
    </div>
  );
};

export default OrgHolidays;
