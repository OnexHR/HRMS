import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  Bell, CalendarDays, Eye, RotateCcw, Send, Trash2, X,
} from "lucide-react";
import ConfirmationModal from "../../../components/ConfirmationModal";
import { showGlobalToast } from "../../../components/toastEvents";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import { readGlobalNotificationStore, writeGlobalNotificationStore } from "../../../lib/globalNotificationStore";
import type { GlobalNotification } from "../systemAdminData";
import { AdminSelect, PageHeading, SearchBox, StatusBadge } from "../components/shared";
import type { PageProps } from "../types";
import { idFor } from "../utils";

const INITIAL_VISIBLE_ROWS = 8;
const NOTIFICATION_ROW_HEIGHT = 68;
const NOTIFICATION_HEADER_HEIGHT = 40;
const DELETE_WINDOW_MS = 72 * 60 * 60 * 1000;
const AUDIENCES = ["All organizations", "Organization Admins", "New organizations", "Managers"];

function localDateKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function notificationDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function canDeleteNotification(notification: GlobalNotification, now: number) {
  const createdAt = Date.parse(notification.createdAt);
  return Number.isFinite(createdAt) && now >= createdAt && now - createdAt < DELETE_WINDOW_MS;
}

export default function GlobalNotifications({ data, setData }: PageProps) {
  const [audience, setAudience] = useState("All organizations");
  const [channel, setChannel] = useState<GlobalNotification["channel"]>("Both");
  const [search, setSearch] = useState("");
  const [audienceFilter, setAudienceFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedNotification, setSelectedNotification] = useState<GlobalNotification | null>(null);
  const [notificationToDelete, setNotificationToDelete] = useState<GlobalNotification | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedNotification) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedNotification(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedNotification]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    if (!title || !message) {
      showGlobalToast("Enter a notification title and message.", "error");
      return;
    }

    const notification: GlobalNotification = {
      id: idFor("NTF"),
      title,
      message,
      audience: String(form.get("audience")),
      channel: String(form.get("channel")) as GlobalNotification["channel"],
      status: "Sent",
      createdAt: new Date().toISOString(),
    };
    try {
      const notifications = [notification, ...(readGlobalNotificationStore() ?? data.notifications)];
      writeGlobalNotificationStore(notifications);
      setData((current) => ({ ...current, notifications }));
    } catch (error) {
      console.error("Could not save the global notification to this browser.", error);
      showGlobalToast("Could not save the notification in this browser.", "error");
      return;
    }
    showGlobalToast(`Notification sent to ${notification.audience}.`);
    setAudience("All organizations");
    setChannel("Both");
    event.currentTarget.reset();
  }

  function deleteNotification() {
    if (!notificationToDelete) return;
    if (!canDeleteNotification(notificationToDelete, Date.now())) {
      setNotificationToDelete(null);
      showGlobalToast("Notifications can only be deleted within 72 hours of sending.", "error");
      return;
    }
    try {
      const notifications = (readGlobalNotificationStore() ?? data.notifications)
        .filter((item) => item.id !== notificationToDelete.id);
      writeGlobalNotificationStore(notifications);
      setData((current) => ({ ...current, notifications }));
    } catch (error) {
      console.error("Could not remove the global notification from this browser.", error);
      showGlobalToast("Could not remove the notification. Please try again.", "error");
      return;
    }
    if (selectedNotification?.id === notificationToDelete.id) setSelectedNotification(null);
    showGlobalToast("Notification removed from history and recipient inboxes.");
    setNotificationToDelete(null);
  }

  const audienceOptions = [...new Set(data.notifications.map((item) => item.audience))]
    .sort((first, second) => first.localeCompare(second));
  const query = search.trim().toLowerCase();
  const filteredNotifications = [...data.notifications]
    .filter((item) => {
      const matchesSearch = !query || `${item.title} ${item.message} ${item.audience} ${item.channel}`.toLowerCase().includes(query);
      const matchesAudience = !audienceFilter || item.audience === audienceFilter;
      const matchesDate = !dateFilter || localDateKey(item.createdAt) === dateFilter;
      return matchesSearch && matchesAudience && matchesDate;
    })
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));
  const deleteWindowOpen = notificationToDelete
    ? canDeleteNotification(notificationToDelete, now)
    : false;

  return (
    <>
      <PageHeading eyebrow="PLATFORM COMMUNICATIONS" title="Global Notifications" description="Compose notifications and review delivery history." icon={Bell} iconTone="amber" />
      <form className="sa-panel sa-compose-form sa-notification-compose" onSubmit={send}>
        <div className="sa-panel-heading">
          <div className="sa-heading-title">
            <Send className="sa-panel-heading-icon sa-insight-icon-amber" size={20} />
            <div><h2>Compose notification</h2><p>Send an update through the selected delivery channel.</p></div>
          </div>
        </div>
        <div className="sa-form-grid">
          <label className="sa-form-field"><span>Notification title</span><input name="title" required maxLength={120} placeholder="Enter a clear title" /></label>
          <div className="sa-form-field"><span>Audience</span>
            <AdminSelect
              name="audience"
              value={audience}
              onChange={setAudience}
              options={AUDIENCES.map((item) => ({ value: item, label: item }))}
              ariaLabel="Notification audience"
            />
          </div>
          <div className="sa-form-field"><span>Delivery channel</span>
            <AdminSelect
              name="channel"
              value={channel}
              onChange={(value) => setChannel(value as GlobalNotification["channel"])}
              options={["Both", "In-app", "Email"].map((item) => ({ value: item, label: item }))}
              ariaLabel="Delivery channel"
            />
          </div>
          <label className="sa-form-field sa-field-wide"><span>Message</span><textarea name="message" rows={3} required maxLength={2000} placeholder="Write the notification message..." /></label>
        </div>
        <div className="sa-form-actions sa-notification-compose-actions">
          <span><Bell size={14} />In-app notifications appear in matching recipient inboxes on this browser.</span>
          <button type="submit" className="sa-primary-button"><Send size={15} />Send notification</button>
        </div>
      </form>

      <section className="sa-panel sa-table-panel sa-notification-history">
        <div className="sa-panel-heading">
          <div className="sa-heading-title">
            <Bell className="sa-panel-heading-icon sa-insight-icon-blue" size={20} />
          <div><h2>Delivery history</h2><p>Search and filter sent notifications.</p></div>
          </div>
        </div>
        <div className="sa-notification-filters">
          <div className="sa-notification-filter-field sa-notification-search-field">
            <span>Search</span>
            <SearchBox value={search} onChange={setSearch} placeholder="Search title, message or channel..." />
          </div>
          <div className="sa-notification-filter-field">
            <span>Audience</span>
            <AdminSelect
              value={audienceFilter}
              onChange={setAudienceFilter}
              options={[{ value: "", label: "All audiences" }, ...audienceOptions.map((item) => ({ value: item, label: item }))]}
              ariaLabel="Filter by audience"
            />
          </div>
          <div className="sa-notification-filter-field sa-notification-date-filter">
            <span><CalendarDays size={14} />Date</span>
            <LeaveDatePicker
              value={dateFilter}
              onChange={setDateFilter}
              label="Filter notifications by date"
              placeholder="All dates"
              theme="system-admin"
            />
          </div>
          <button
            type="button"
            className="sa-request-reset sa-notification-reset"
            aria-label="Reset filters"
            onClick={() => { setSearch(""); setAudienceFilter(""); setDateFilter(""); }}
            disabled={!search && !audienceFilter && !dateFilter}
          >
            <RotateCcw size={15} />Reset Filter
          </button>
        </div>
        <div
          className="sa-table-wrap sa-notification-table-scroll"
          style={{ maxHeight: NOTIFICATION_HEADER_HEIGHT + INITIAL_VISIBLE_ROWS * NOTIFICATION_ROW_HEIGHT }}
        >
          <table className="sa-table sa-notification-table" aria-label="Global notification delivery history">
            <thead>
              <tr><th>NOTIFICATION</th><th>AUDIENCE</th><th>CHANNEL</th><th>DATE SENT</th><th>STATUS</th><th>ACTIONS</th></tr>
            </thead>
            <tbody>
              {filteredNotifications.map((item) => (
                <tr key={item.id}>
                  <td className="sa-notification-copy-cell">
                    <div className="sa-table-primary" title={item.title}>{item.title}</div>
                    <div className="sa-table-secondary sa-notification-message" title={item.message}>{item.message}</div>
                  </td>
                  <td>{item.audience}</td>
                  <td><span className="sa-notification-channel">{item.channel}</span></td>
                  <td>{notificationDate(item.createdAt)}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <div className="sa-notification-actions sa-org-management-actions">
                      <button type="button" className="sa-icon-button sa-org-view-action" aria-label={`View ${item.title}`} title="View notification" onClick={() => setSelectedNotification(item)}><Eye size={16} /></button>
                      <button
                        type="button"
                        className="sa-icon-button sa-org-suspend-action"
                        aria-label={`Delete ${item.title}`}
                        title={canDeleteNotification(item, now) ? "Delete within 72 hours of sending" : "Deletion is disabled after 72 hours"}
                        disabled={!canDeleteNotification(item, now)}
                        onClick={() => setNotificationToDelete(item)}
                      ><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredNotifications.length && (
                <tr><td className="sa-notification-empty" colSpan={6}>
                  {data.notifications.length ? "No notifications match these filters." : "No notifications have been sent yet."}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedNotification && createPortal(
        <div className="sa-modal-backdrop sa-notification-view-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedNotification(null); }}>
          <section className="sa-modal sa-notification-view-modal" role="dialog" aria-modal="true" aria-labelledby="sa-notification-view-title">
            <header className="sa-modal-head sa-notification-view-head">
              <div>
                <span className="sa-eyebrow">GLOBAL NOTIFICATION</span>
                <h2 id="sa-notification-view-title"><Bell size={19} />{selectedNotification.title}</h2>
              </div>
              <button type="button" className="sa-icon-button" aria-label="Close notification details" onClick={() => setSelectedNotification(null)}><X size={17} /></button>
            </header>
            <div className="sa-notification-view-body">
              <div className="sa-notification-detail-grid">
                <div><span>Delivery status</span><StatusBadge status={selectedNotification.status} /></div>
                <div><span>Audience</span><strong>{selectedNotification.audience}</strong></div>
                <div><span>Channel</span><strong>{selectedNotification.channel}</strong></div>
                <div><span>Date sent</span><strong>{notificationDate(selectedNotification.createdAt)}</strong></div>
                {selectedNotification.recipientEmail && <div><span>Recipient</span><strong>{selectedNotification.recipientEmail}</strong></div>}
              </div>
              <section className="sa-notification-detail-message">
                <h3>Message</h3>
                <p>{selectedNotification.message}</p>
              </section>
              <div className="sa-notification-view-footer">
                <button type="button" className="sa-secondary-button" onClick={() => setSelectedNotification(null)}>Close</button>
              </div>
            </div>
          </section>
        </div>,
        document.body,
      )}
      {notificationToDelete && (
        <ConfirmationModal
          eyebrow="DELIVERY HISTORY"
          title={deleteWindowOpen ? "Remove notification?" : "Delete window expired"}
          message={deleteWindowOpen
            ? `“${notificationToDelete.title}” will be removed from history and matching recipient inboxes. Deletion is available only within 72 hours of sending.`
            : "This notification is older than 72 hours and can no longer be deleted."}
          confirmLabel={deleteWindowOpen ? "Remove notification" : "Close"}
          danger={deleteWindowOpen}
          onCancel={() => setNotificationToDelete(null)}
          onConfirm={() => {
            if (!canDeleteNotification(notificationToDelete, Date.now())) {
              setNotificationToDelete(null);
              return;
            }
            deleteNotification();
          }}
        />
      )}
    </>
  );
}
