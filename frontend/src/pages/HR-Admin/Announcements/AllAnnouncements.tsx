
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Megaphone,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";
import LeaveDatePicker from "../../EmployeeDashboard/components/LeaveDatePicker";
import type { Announcement } from "./announcementData";
import AnnouncementReactions from "../../../components/AnnouncementReactions";

type AnnouncementForm = Pick<
  Announcement,
  "title" | "message" | "category" | "date" | "audience" | "status"
>;

type AllAnnouncementsProps = {
  announcements: Announcement[];
  onAnnouncementsChange: React.Dispatch<
    React.SetStateAction<Announcement[]>
  >;
};

const AllAnnouncements: React.FC<AllAnnouncementsProps> = ({
  announcements,
  onAnnouncementsChange,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [activeDialog, setActiveDialog] = useState<
    "view" | "edit" | "delete" | null
  >(null);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<Announcement | null>(null);
  const [editForm, setEditForm] = useState<AnnouncementForm | null>(null);

  useEffect(() => {
    if (!activeDialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveDialog(null);
        setSelectedAnnouncement(null);
        setEditForm(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDialog]);

  const openDialog = (
    announcement: Announcement,
    dialog: "view" | "edit" | "delete",
  ) => {
    setSelectedAnnouncement(announcement);
    if (dialog === "edit") {
      setEditForm({
        title: announcement.title,
        message: announcement.message,
        category: announcement.category,
        date: announcement.date,
        audience: announcement.audience,
        status: announcement.status,
      });
    }
    setActiveDialog(dialog);
  };

  const closeDialog = () => {
    setActiveDialog(null);
    setSelectedAnnouncement(null);
    setEditForm(null);
  };

  const handleSaveEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAnnouncement || !editForm) return;

    onAnnouncementsChange((current) =>
      current.map((item) =>
        item.id === selectedAnnouncement.id ? { ...item, ...editForm } : item,
      ),
    );
    closeDialog();
  };

  const handleDelete = () => {
    if (!selectedAnnouncement) return;
    onAnnouncementsChange((current) =>
      current.filter((item) => item.id !== selectedAnnouncement.id),
    );
    closeDialog();
  };

  const filteredAnnouncements = announcements
    .filter((item) => {
      const matchesSearch = `${item.title} ${item.category} ${item.audience}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchesDate = !dateFilter || item.date === dateFilter;
      return matchesSearch && matchesStatus && matchesDate;
    })
    .sort((first, second) => second.date.localeCompare(first.date));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Megaphone className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Announcements
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Browse and manage company announcements
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(190px,0.8fr)_minmax(190px,0.8fr)_minmax(240px,1fr)]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Status
            </span>
            <StyledSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "All", label: "All statuses" },
                { value: "Published", label: "Published" },
                { value: "Expired", label: "Expired" },
                { value: "Scheduled", label: "Scheduled" },
                { value: "Draft", label: "Draft" },
              ]}
              ariaLabel="Filter announcements by status"
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-10 !text-sm !font-semibold !shadow-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Date
            </span>
            <LeaveDatePicker
              value={dateFilter}
              onChange={setDateFilter}
              label="Filter announcements by date"
              placeholder="All dates"
              clearable
              triggerClassName="!h-11 !rounded-xl !border-slate-300 !py-2 !pl-3 !pr-3 !text-sm !font-semibold !shadow-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Search
            </span>
            <span className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search announcements..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </span>
          </label>
        </div>
      </div>

      <div className="announcement-list-frame overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <div
            role="table"
            aria-label="All announcements"
            className="w-full min-w-[850px] text-sm"
          >
            <div role="rowgroup" className="rounded-t-xl bg-blue-100 text-slate-700">
              <div
                role="row"
                className="grid grid-cols-[24%_12%_14%_18%_8%_12%_12%] rounded-t-xl pr-[10px]"
              >
                {["Title", "Category", "Date", "Audience", "Views", "Status", "Actions"].map(
                  (heading) => (
                    <div
                      key={heading}
                      role="columnheader"
                      className="flex h-[52px] items-center justify-center px-3 text-center font-semibold"
                    >
                      {heading}
                    </div>
                  ),
                )}
              </div>
            </div>

            <div
              role="rowgroup"
              className="announcement-table-scroll bg-white"
            >
              {filteredAnnouncements.map((item) => (
                <div
                  key={item.id}
                  role="row"
                  className="grid h-[52px] grid-cols-[24%_12%_14%_18%_8%_12%_12%] border-b border-slate-100 text-center transition-colors hover:bg-slate-50"
                >
                  <div
                    role="cell"
                    className="flex min-w-0 items-center justify-center px-3 font-semibold text-slate-800"
                  >
                    <span className="block w-full truncate">{item.title}</span>
                  </div>
                  <div
                    role="cell"
                    className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600"
                  >
                    {item.category}
                  </div>
                  <div
                    role="cell"
                    className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600"
                  >
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric", year: "numeric" },
                    )}
                  </div>
                  <div
                    role="cell"
                    className="flex items-center justify-center whitespace-nowrap px-3 text-slate-600"
                  >
                    {item.audience}
                  </div>
                  <div
                    role="cell"
                    className="flex items-center justify-center whitespace-nowrap px-3 text-slate-700"
                  >
                    {item.views.toLocaleString("en-IN")}
                  </div>
                  <div role="cell" className="flex items-center justify-center px-3">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Published"
                          ? "bg-green-100 text-green-700"
                          : item.status === "Expired"
                            ? "bg-red-100 text-red-700"
                            : item.status === "Scheduled"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div role="cell" className="flex items-center justify-center px-2">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        aria-label={`View ${item.title}`}
                        onClick={() => openDialog(item, "view")}
                        title="View announcement"
                        className="rounded-lg border border-blue-300 p-1.5 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => openDialog(item, "edit")}
                        title="Edit announcement"
                        className="rounded-lg border border-slate-300 p-1.5 text-slate-600 transition hover:bg-slate-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => openDialog(item, "delete")}
                        title="Delete announcement"
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredAnnouncements.length === 0 && (
                <div
                  role="row"
                  className="flex h-20 items-center justify-center text-slate-500"
                >
                  <div role="cell">No announcements found.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedAnnouncement &&
        activeDialog &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onClick={closeDialog}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="announcement-dialog-title"
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10">
                    <Megaphone size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      {activeDialog === "view"
                        ? "Announcement details"
                        : activeDialog === "edit"
                          ? "Edit announcement"
                          : "Delete announcement"}
                    </p>
                    <h2
                      id="announcement-dialog-title"
                      className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                      {activeDialog === "delete"
                        ? "Are you sure?"
                        : activeDialog === "edit"
                          ? "Update announcement"
                          : selectedAnnouncement.title}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      {selectedAnnouncement.category} · {selectedAnnouncement.audience}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={closeDialog}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              {activeDialog === "view" && (
                <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Category", selectedAnnouncement.category],
                      ["Audience", selectedAnnouncement.audience],
                      ["Date", new Date(`${selectedAnnouncement.date}T00:00:00`).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })],
                      ["Status", selectedAnnouncement.status],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {label}
                        </p>
                        <p className="mt-1.5 break-words text-sm font-bold text-[#14226B]">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                    <h3 className="text-sm font-bold text-[#14226B]">
                      Message
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {selectedAnnouncement.message}
                    </p>
                  </div>
                  <AnnouncementReactions
                    announcement={selectedAnnouncement}
                    mode="admin"
                  />
                </div>
              )}

              {activeDialog === "edit" && editForm && (
                <form
                  onSubmit={handleSaveEdit}
                  className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6"
                >
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Title
                    </label>
                    <input
                      required
                      value={editForm.title}
                      onChange={(event) =>
                        setEditForm({ ...editForm, title: event.target.value })
                      }
                      className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Message
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={editForm.message}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          message: event.target.value,
                        })
                      }
                      className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Category
                      </span>
                      <StyledSelect
                        value={editForm.category}
                        onChange={(category) =>
                          setEditForm({ ...editForm, category })
                        }
                        options={["General", "Policy", "HR", "Company", "Events", "Others"].map(
                          (category) => ({ value: category, label: category }),
                        )}
                        ariaLabel="Announcement category"
                        triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Target Audience
                      </span>
                      <StyledSelect
                        value={editForm.audience}
                        onChange={(audience) =>
                          setEditForm({ ...editForm, audience })
                        }
                        options={[
                          "All Employees",
                          "HR Department",
                          "Engineering",
                          "Marketing",
                          "Finance",
                          "Managers",
                        ].map((audience) => ({ value: audience, label: audience }))}
                        ariaLabel="Target audience"
                        triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Publish Date
                      </span>
                      <LeaveDatePicker
                        value={editForm.date}
                        onChange={(date) => setEditForm({ ...editForm, date })}
                        label="Publish date"
                        triggerClassName="!border-slate-300"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Status
                      </span>
                      <StyledSelect
                        value={editForm.status}
                        onChange={(status) => {
                          if (
                            status === "Published" ||
                            status === "Expired" ||
                            status === "Scheduled" ||
                            status === "Draft"
                          ) setEditForm({ ...editForm, status });
                        }}
                        options={[
                          { value: "Published", label: "Published" },
                          { value: "Expired", label: "Expired" },
                          { value: "Scheduled", label: "Scheduled" },
                          { value: "Draft", label: "Draft" },
                        ]}
                        ariaLabel="Announcement status"
                        triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={closeDialog}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {activeDialog === "delete" && (
                <div className="bg-[#F5F7FF] p-4 sm:p-6">
                  <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-white p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
                      <Trash2 size={19} />
                    </span>
                    <p className="pt-1 text-sm leading-6 text-slate-600">
                      Delete “{selectedAnnouncement.title}”? This action cannot
                      be undone.
                    </p>
                  </div>
                  <div className="mt-5 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeDialog}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default AllAnnouncements;
