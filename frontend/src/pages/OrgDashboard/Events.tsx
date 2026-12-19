import React from "react";
import { createPortal } from "react-dom";
import {
  Cake,
  CalendarDays,
  Clock3,
  Eye,
  MoreVertical,
  PartyPopper,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardTitle, Pill, PrimaryButton } from "../ManagerDashboard/ui";
import LeaveDatePicker from "../EmployeeDashboard/components/LeaveDatePicker";
import ConfirmationModal from "../../components/ConfirmationModal";
import {
  Modal,
  ModalButtons,
  PageShell,
  TextAreaField,
  TextField,
} from "./Layout";
import { fmtDate, newId, nextBirthdayDate } from "./data";
import type { OrgEvent, OrgEventStatus } from "./data";
import { useOrg } from "./store";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import EventBannerManager from "./EventBannerManager";
import TimeSelectField from "../../components/TimeSelectField";

type EventForm = {
  title: string;
  description: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  location: string;
  audience: string;
  link: string;
};

const EMPTY_FORM: EventForm = {
  title: "",
  description: "",
  date: "",
  endDate: "",
  startTime: "",
  endTime: "",
  location: "",
  audience: "All employees",
  link: "",
};

const todayValue = (today = new Date()) => {
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const statusTone = (status: OrgEventStatus) => {
  if (status === "Completed" || status === "In Progress") return "green";
  if (status === "Cancelled") return "red";
  if (status === "Scheduled") return "orange";
  return "blue";
};

const formatEventTime = (value: string) => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return value;
  const hour24 = Number(match[1]);
  return `${hour24 % 12 || 12}:${match[2]} ${hour24 < 12 ? "AM" : "PM"}`;
};

const isSafeEventLink = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const eventStatusAt = (event: OrgEvent, now: number): OrgEventStatus => {
  if (event.status === "Cancelled" || event.status === "Completed") return event.status;
  const startsAt = new Date(`${event.date}T${event.startTime}:00`).getTime();
  const endsAt = new Date(`${event.date}T${event.endTime}:00`).getTime();
  if (Number.isNaN(startsAt) || Number.isNaN(endsAt)) return event.status;
  if (now < startsAt) return event.status === "Published" ? "Published" : "Scheduled";
  return now < endsAt ? "In Progress" : "Completed";
};

function EventHistoryTable({
  rows,
  onView,
  onEdit,
  onDelete,
}: {
  rows: OrgEvent[];
  onView: (event: OrgEvent) => void;
  onEdit: (event: OrgEvent) => void;
  onDelete: (event: OrgEvent) => void;
}) {
  const columns = (
    <>
      <col className="w-[26%]" />
      <col className="w-[15%]" />
      <col className="w-[17%]" />
      <col className="w-[17%]" />
      <col className="w-[11%]" />
      <col className="w-[14%]" />
    </>
  );

  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-[#DCE6F7] bg-white">
      <div className="min-w-[820px]">
        <div className="bg-gradient-to-r from-[#E6EEFF] via-[#F1F5FF] to-[#E6EEFF] pr-2">
          <table className="w-full table-fixed text-left">
            <colgroup>{columns}</colgroup>
            <thead>
              <tr className="text-[11px] font-extrabold uppercase tracking-wide text-[#14226B] sm:text-[12px]">
                {["Event", "Date", "Time", "Audience", "Status", "Actions"].map((label) => (
                  <th key={label} className="border-b border-[#C9D8F7] px-3 py-3">{label}</th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
        <div className="org-table-scroll max-h-[280px] overflow-y-auto">
          <table className="w-full table-fixed text-left text-[11px] sm:text-[13px]">
            <colgroup>{columns}</colgroup>
            <tbody>
              {rows.map((event) => {
                const canManage = event.status === "Scheduled" || event.status === "Published" || event.status === "In Progress";
                const disabledReason = event.status === "Cancelled"
                  ? "Cancelled events cannot be edited or deleted."
                  : "Completed events cannot be edited or deleted.";
                return (
                  <tr key={event.id} className="h-14 border-b border-[#EAF0F8] transition-colors last:border-0 hover:bg-[#F7FAFF]">
                    <td className="max-w-0 px-3 py-2">
                      <span className="block truncate font-semibold text-[#10284A]" title={event.title}>{event.title}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{fmtDate(event.date)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{formatEventTime(event.startTime)} – {formatEventTime(event.endTime)}</td>
                    <td className="truncate px-3 py-2 text-slate-600" title={event.audience}>{event.audience}</td>
                    <td className="px-3 py-2"><Pill text={event.status} tone={statusTone(event.status)} /></td>
                    <td className="px-2 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          aria-label={`View ${event.title} details`}
                          title="View details"
                          onClick={() => onView(event)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-white text-[#2459A6] transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit ${event.title}`}
                          title={canManage ? "Edit event" : disabledReason}
                          disabled={!canManage}
                          onClick={() => onEdit(event)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-white text-blue-700 transition hover:enabled:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${event.title}`}
                          title={canManage ? "Delete event" : disabledReason}
                          disabled={!canManage}
                          onClick={() => onDelete(event)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-rose-100 bg-white text-rose-600 transition hover:enabled:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="h-20 text-center text-xs text-[#8795AA]">No past events in history yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EventActionsMenu({ event, onEdit, onDelete }: {
  event: OrgEvent;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [menuPosition, setMenuPosition] = React.useState({ top: 0, left: 0 });
  const menuRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (pointerEvent: PointerEvent) => {
      if (
        pointerEvent.target instanceof Node &&
        !menuRef.current?.contains(pointerEvent.target) &&
        !triggerRef.current?.contains(pointerEvent.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") setOpen(false);
    };
    const closeOnViewportChange = () => setOpen(false);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnViewportChange);
    window.addEventListener("scroll", closeOnViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnViewportChange);
      window.removeEventListener("scroll", closeOnViewportChange, true);
    };
  }, [open]);

  const toggleMenu = (pointerEvent: React.MouseEvent<HTMLButtonElement>) => {
    if (open) {
      setOpen(false);
      return;
    }

    const rect = pointerEvent.currentTarget.getBoundingClientRect();
    setMenuPosition({
      top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 108)),
      left: Math.max(8, Math.min(rect.right - 192, window.innerWidth - 200)),
    });
    setOpen(true);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ${event.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#617492] transition hover:bg-[#EEF4FF] hover:text-[#2459A6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        <MoreVertical size={17} />
      </button>
      {open && createPortal(
        <div
          ref={menuRef}
          role="menu"
          aria-label={`${event.title} actions`}
          style={{ position: "fixed", top: menuPosition.top, left: menuPosition.left }}
          className="z-[80] w-48 rounded-xl border border-blue-200 bg-white p-2 shadow-[0_14px_36px_rgba(20,34,107,0.16)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => { setOpen(false); onEdit(); }}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#14226B] transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <Pencil size={16} className="text-blue-600" />
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => { setOpen(false); onDelete(); }}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}

const EventDetailsModal = ({ event, onClose }: { event: OrgEvent; onClose: () => void }) => (
  <Modal title={event.title} icon={PartyPopper} onClose={onClose} wide>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#F7FAFF] p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#14226B]">
          <CalendarDays size={17} /> {fmtDate(event.date)}
        </div>
        <Pill text={event.status} tone={statusTone(event.status)} />
      </div>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#4B5F7D]">
        {event.description || "No description provided."}
      </p>
      <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6ECF6] bg-white p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold text-[#8795AA]">Time</dt>
          <dd className="mt-1 font-semibold text-[#10284A]">{formatEventTime(event.startTime)} – {formatEventTime(event.endTime)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#8795AA]">Audience</dt>
          <dd className="mt-1 font-semibold text-[#10284A]">{event.audience}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-[#8795AA]">Scheduled by</dt>
          <dd className="mt-1 font-semibold text-[#10284A]">{fmtDate(event.createdAt.slice(0, 10))}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold text-[#8795AA]">Event link</dt>
          <dd className="mt-1 break-all font-semibold text-[#10284A]">
            {event.link && isSafeEventLink(event.link) ? (
              <a href={event.link} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline decoration-blue-200 underline-offset-4 hover:text-blue-900">
                Open event link
              </a>
            ) : (
              <span className="text-[#8795AA]">Not provided</span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  </Modal>
);

const Events: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [clock, setClock] = React.useState(Date.now);
  const today = todayValue(new Date(clock));
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<OrgEvent | null>(null);
  const [eventToDelete, setEventToDelete] = React.useState<OrgEvent | null>(null);
  const [viewingEvent, setViewingEvent] = React.useState<OrgEvent | null>(null);
  React.useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const eventsWithStatus = data.events.map((event) => ({
    ...event,
    status: eventStatusAt(event, clock),
  }));
  const upcomingEvents = eventsWithStatus
    .filter((event) => event.date >= today && event.status !== "Cancelled" && event.status !== "Completed")
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const historyEvents = eventsWithStatus
    .filter((event) => event.status === "Completed" || event.status === "Cancelled")
    .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
  const birthdays = data.employees.flatMap((employee) => {
    if (employee.status === "Inactive" || !employee.dateOfBirth) return [];
    const date = nextBirthdayDate(employee.dateOfBirth);
    return date ? [{ id: employee.id, name: employee.name, date }] : [];
  }).sort((a, b) => a.date.localeCompare(b.date));

  const openAddForm = () => {
    setEditingEvent(null);
    setFormOpen(true);
  };
  const openEditForm = (event: OrgEvent) => {
    setEditingEvent(event);
    setFormOpen(true);
  };
  const saveEvent = (form: EventForm) => {
    const now = new Date().toISOString();
    const status: OrgEventStatus = form.date > today ? "Scheduled" : form.date < today ? "Completed" : "Published";
    if (editingEvent) {
      const updated: OrgEvent = { ...editingEvent, ...form, status, updatedAt: now };
      set("events", (events) => events.map((item) => item.id === editingEvent.id ? updated : item));
      log(`Updated event “${updated.title}”`, "blue");
      notify(`“${updated.title}” updated.`);
    } else {
      const created: OrgEvent = { id: newId("EV"), ...form, status, createdAt: now };
      set("events", (events) => [created, ...events]);
      log(`Scheduled event “${created.title}”`, "purple");
      notify(status === "Scheduled" ? `“${created.title}” scheduled for ${fmtDate(created.date)}.` : `“${created.title}” published.`);
    }
    setFormOpen(false);
    setEditingEvent(null);
  };
  const deleteEvent = () => {
    if (!eventToDelete) return;
    const event = eventToDelete;
    set("events", (events) => events.filter((item) => item.id !== event.id));
    log(`Deleted event “${event.title}”`, "red");
    notify(`“${event.title}” deleted.`);
    setEventToDelete(null);
  };

  return (
    <PageShell
      crumb="Events"
      title="Events"
      subtitle="Plan organization events and view birthdays from employee profiles."
      icon={PartyPopper}
      actions={<PrimaryButton onClick={openAddForm}><Plus size={16} /> Schedule Event</PrimaryButton>}
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="flex h-[396px] flex-col">
          <CardTitle icon={Cake} title="Upcoming Birthdays" />
          <ul className="mt-3 min-h-0 max-h-[320px] flex-1 space-y-2 overflow-y-auto pr-1">
            {birthdays.length > 0 ? birthdays.map((birthday) => {
              const date = new Date(`${birthday.date}T00:00:00`);
              return (
                <li key={birthday.id} className="flex h-[56px] min-w-0 items-center gap-3 rounded-xl border border-[#EDF1F8] px-3">
                  <div className="flex h-10 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-pink-50 text-pink-700">
                    <span className="text-[9px] font-bold uppercase leading-none">{date.toLocaleDateString("en-US", { month: "short" })}</span>
                    <span className="mt-0.5 text-[15px] font-extrabold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-[#10284A]">{birthday.name}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#8795AA]">Birthday · {fmtDate(birthday.date)}</p>
                  </div>
                  <Cake className="shrink-0 text-pink-500" size={16} />
                </li>
              );
            }) : (
              <li className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
                Add dates of birth to employee profiles to see upcoming birthdays.
              </li>
            )}
          </ul>
        </Card>

        <Card className="flex h-[396px] flex-col">
          <CardTitle icon={CalendarDays} title="Upcoming Events" />
          <ul className="mt-3 min-h-0 max-h-[320px] flex-1 space-y-2 overflow-y-auto pr-1">
            {upcomingEvents.length > 0 ? upcomingEvents.map((event) => {
              const date = new Date(`${event.date}T00:00:00`);
              return (
                <li key={event.id} className="relative flex h-[56px] min-w-0 items-center gap-3 rounded-xl border border-[#EDF1F8] px-3">
                  <div className="flex h-10 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EEF4FF] text-[#2459A6]">
                    <span className="text-[9px] font-bold uppercase leading-none">{date.toLocaleDateString("en-US", { month: "short" })}</span>
                    <span className="mt-0.5 text-[15px] font-extrabold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-[#10284A]">{event.title}</p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#8795AA]">
                      {formatEventTime(event.startTime)}–{formatEventTime(event.endTime)} · {event.audience}
                    </p>
                  </div>
                  <EventActionsMenu
                    event={event}
                    onEdit={() => openEditForm(event)}
                    onDelete={() => setEventToDelete(event)}
                  />
                </li>
              );
            }) : (
              <li className="rounded-xl border border-dashed border-[#DCE5F2] px-3 py-6 text-center text-[12px] text-[#8795AA]">
                No upcoming events. Schedule one to get started.
              </li>
            )}
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitle icon={Clock3} title="Event History" />
        <p className="mt-1 text-[11px] text-slate-500">The latest five events are shown first. Completed and cancelled events are read-only.</p>
        <EventHistoryTable
          rows={historyEvents}
          onView={setViewingEvent}
          onEdit={openEditForm}
          onDelete={setEventToDelete}
        />
      </Card>

      <EventBannerManager createdBy={data.admin.name} />

      {formOpen && (
        <EventFormModal
          event={editingEvent}
          today={today}
          departments={data.departments.map((department) => department.name)}
          onClose={() => { setFormOpen(false); setEditingEvent(null); }}
          onSave={saveEvent}
        />
      )}
      {viewingEvent && <EventDetailsModal event={viewingEvent} onClose={() => setViewingEvent(null)} />}
      {eventToDelete && (
        <ConfirmationModal
          eyebrow="Event confirmation"
          subtitle="Delete event"
          message={<>Delete “{eventToDelete.title}” from the organization events? This action cannot be undone.</>}
          confirmLabel="Delete event"
          icon={Trash2}
          danger
          onCancel={() => setEventToDelete(null)}
          onConfirm={deleteEvent}
        />
      )}
    </PageShell>
  );
};

function EventFormModal({ event, today, departments, onClose, onSave }: {
  event: OrgEvent | null;
  today: string;
  departments: string[];
  onClose: () => void;
  onSave: (form: EventForm) => void;
}) {
  const [form, setForm] = React.useState<EventForm>(() => event ? {
    title: event.title,
    description: event.description,
    date: event.date,
    endDate: event.endDate ?? event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    location: event.location,
    audience: event.audience,
    link: event.link ?? "",
  } : { ...EMPTY_FORM });
  const formRef = React.useRef<HTMLFormElement>(null);
  const [error, setError] = React.useState<string | null>(null);
  const update = (key: keyof EventForm) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (submitEvent: React.FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    const title = form.title.trim();
    const link = form.link.trim();
    if (!title) {
      setError("Enter an event name.");
      return;
    }
    if (!form.date) {
      setError("Choose an event date.");
      return;
    }
    if (!form.endDate) {
      setError("Choose an end date.");
      return;
    }
    if (form.endDate < form.date) {
      setError("The end date must be on or after the event date.");
      return;
    }
    if (!event && form.date < today) {
      setError("Choose today or a future date to schedule an event.");
      return;
    }
    if (!form.startTime || !form.endTime) {
      setError("Choose both a start and end time.");
      return;
    }
    if (form.endDate === form.date && form.startTime && form.endTime && form.endTime <= form.startTime) {
      setError("The end time must be later than the start time.");
      return;
    }
    if (link && !isSafeEventLink(link)) {
      setError("Enter a valid http:// or https:// link, or leave it blank.");
      return;
    }
    onSave({
      ...form,
      title,
      description: form.description.trim(),
      location: form.location.trim(),
      link,
    });
  };

  return (
    <Modal
      title={event ? "Edit Event" : "Schedule Event"}
      icon={PartyPopper}
      onClose={onClose}
      wide
      footer={<ModalButtons onCancel={onClose} onSubmit={() => formRef.current?.requestSubmit()} submitLabel={event ? "Save Changes" : "Schedule Event"} />}
    >
      <form ref={formRef} onSubmit={submit} className="space-y-4">
        {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField className="sm:col-span-2" label="Event name" value={form.title} onChange={update("title")} placeholder="e.g. Quarterly town hall" />
          <TextAreaField className="sm:col-span-2" label="Description" value={form.description} onChange={update("description")} placeholder="Share event details with attendees" />
          <TextField className="sm:col-span-2" label="Event link (optional)" type="url" value={form.link} onChange={update("link")} placeholder="https://example.com/event" />
          <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
            <label className="block text-[12px] font-semibold text-[#4B5F7D]">
              Start date
              <div className="mt-1.5">
                <LeaveDatePicker
                  value={form.date}
                  min={event && event.date < today ? undefined : today}
                  onChange={update("date")}
                  label="Event start date"
                  triggerClassName="!h-10 !rounded-lg !border-slate-200 !px-3 !py-2 !text-xs !font-medium !shadow-none"
                />
              </div>
            </label>
            <TimeSelectField label="Start time" value={form.startTime} onChange={update("startTime")} />
            <label className="block text-[12px] font-semibold text-[#4B5F7D]">
              End date
              <div className="mt-1.5">
                <LeaveDatePicker
                  value={form.endDate}
                  min={form.date || (event && event.date < today ? undefined : today)}
                  onChange={update("endDate")}
                  label="Event end date"
                  triggerClassName="!h-10 !rounded-lg !border-slate-200 !px-3 !py-2 !text-xs !font-medium !shadow-none"
                />
              </div>
            </label>
            <TimeSelectField label="End time" value={form.endTime} onChange={update("endTime")} />
          </div>
          <label className="block text-[12px] font-semibold text-[#4B5F7D] sm:col-span-2">
            Audience
            <div className="mt-1.5">
              <StyledSelect
                value={form.audience}
                onChange={update("audience")}
                options={["All employees", "Employees", "HR & Managers", "Managers", ...departments.map((department) => `${department} team`)].map((audience) => ({ value: audience, label: audience }))}
                ariaLabel="Event audience"
                triggerClassName="!h-10 !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
              />
            </div>
          </label>
        </div>
      </form>
    </Modal>
  );
}

export default Events;
