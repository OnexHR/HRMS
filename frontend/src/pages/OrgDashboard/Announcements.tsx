import React from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarClock, FilePen, Megaphone, Pin, PinOff, Plus, Send, Trash2, Users } from "lucide-react";
import { Card, Pill, PrimaryButton, StatCard } from "../ManagerDashboard/ui";
import { Modal, ModalButtons, PageShell, SelectField, SmallButton, Tabs, TextAreaField, TextField } from "./Layout";
import { TODAY, fmtDate, newId } from "./data";
import type { Announcement } from "./data";
import { useOrg, useTab } from "./store";

const CATEGORIES: Announcement["category"][] = ["Company", "Policy", "Event", "Payroll"];
const AUDIENCES = ["All employees", "HR & Managers"];
const NOW = "Publish now";
const LATER = "Schedule for later";

const Announcements: React.FC = () => {
  const { data, set, log, notify } = useOrg();
  const [params] = useSearchParams();
  const [tab, setTab] = useTab(["all", "Published", "Scheduled", "Draft"] as const, "all");
  const [creating, setCreating] = React.useState(() => Boolean(params.get("new")));
  const count = (s: Announcement["status"]) => data.announcements.filter((a) => a.status === s).length;
  const list = data.announcements
    .filter((a) => tab === "all" || a.status === tab)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));

  const update = (a: Announcement, patch: Partial<Announcement>, message: string) => {
    set("announcements", (all) => all.map((x) => (x.id === a.id ? { ...x, ...patch } : x)));
    log(message, "purple");
    notify(`${message}.`);
  };
  const remove = (a: Announcement) => {
    set("announcements", (all) => all.filter((x) => x.id !== a.id));
    log(`Deleted announcement “${a.title}”`, "red");
    notify(`“${a.title}” deleted.`);
  };

  return (
    <PageShell
      crumb="Announcements"
      title="Announcements"
      subtitle="Share company news, policy changes and events with everyone."
      icon={Megaphone}
      actions={<PrimaryButton onClick={() => setCreating(true)}><Plus size={16} /> New Announcement</PrimaryButton>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total" value={data.announcements.length} sub="All announcements" icon={Megaphone} tone="blue" />
        <StatCard label="Published" value={count("Published")} sub="Visible to employees" icon={Send} tone="green" />
        <StatCard label="Scheduled" value={count("Scheduled")} sub="Go out automatically" icon={CalendarClock} tone="orange" />
        <StatCard label="Drafts" value={count("Draft")} sub="Only you can see these" icon={FilePen} tone="purple" />
      </div>

      <Card>
        <Tabs tabs={[["all", "All"], ["Published", "Published"], ["Scheduled", "Scheduled"], ["Draft", "Drafts"]] as const} value={tab} onChange={setTab} />
        <div className="mt-4 space-y-3">
          {list.map((a) => (
            <article key={a.id} className="rounded-xl border border-[#E6ECF6] bg-[#FBFCFE] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="flex items-center gap-2 text-[14px] font-bold text-[#10284A]">{a.pinned && <Pin size={15} className="text-[#2459A6]" />}{a.title}</h3>
                <div className="flex items-center gap-2"><Pill text={a.status} tone={a.status === "Published" ? "green" : a.status === "Scheduled" ? "orange" : "grey"} /><Pill text={a.category} tone="blue" /></div>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-[#4B5F7D]">{a.body}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8795AA]">
                  <span>{a.status === "Scheduled" ? "Goes out" : "Posted"} {fmtDate(a.date)}</span><span>·</span><span>{a.author}</span><span>·</span><span className="inline-flex items-center gap-1"><Users size={12} />{a.audience}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {a.status !== "Published" && <SmallButton tone="solid" onClick={() => update(a, { status: "Published", date: TODAY }, `Published “${a.title}”`)}><Send size={12} />Publish now</SmallButton>}
                  <SmallButton onClick={() => update(a, { pinned: !a.pinned }, `${a.pinned ? "Unpinned" : "Pinned"} “${a.title}”`)}>{a.pinned ? <><PinOff size={12} />Unpin</> : <><Pin size={12} />Pin</>}</SmallButton>
                  <SmallButton tone="red" onClick={() => remove(a)}><Trash2 size={12} />Delete</SmallButton>
                </div>
              </div>
            </article>
          ))}
          {list.length === 0 && <p className="rounded-xl border border-dashed border-[#DCE6F7] py-10 text-center text-[12px] text-[#8795AA]">{tab === "all" ? "No announcements yet — use New Announcement to post the first one." : `No ${tab.toLowerCase()} announcements.`}</p>}
        </div>
      </Card>

      {creating && <AnnouncementForm onClose={() => setCreating(false)} />}
    </PageShell>
  );
};

function AnnouncementForm({ onClose }: { onClose: () => void }) {
  const { data, set, log, notify } = useOrg();
  const [form, setForm] = React.useState({ title: "", body: "", category: "Company", audience: "All employees", when: NOW, date: "" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});
  const update = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = (draft: boolean) => {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = "Give it a short title.";
    else if (form.title.trim().length > 90) e.title = "Keep the title under 90 characters.";
    if (!form.body.trim()) e.body = "Write the message employees will read.";
    if (!draft && form.when === LATER && (!form.date || form.date <= TODAY)) e.date = "Pick a future date, or choose Publish now.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const status: Announcement["status"] = draft ? "Draft" : form.when === LATER ? "Scheduled" : "Published";
    set("announcements", (all) => [{ id: newId("AN"), title: form.title.trim(), body: form.body.trim(), category: (form.category || "Company") as Announcement["category"], audience: form.audience || "All employees", date: status === "Scheduled" ? form.date : TODAY, author: data.admin.name, pinned: false, status }, ...all]);
    log(`${status === "Draft" ? "Saved a draft" : status === "Scheduled" ? "Scheduled" : "Published"} “${form.title.trim()}”`, "purple");
    notify(status === "Draft" ? "Draft saved." : status === "Scheduled" ? `Scheduled for ${fmtDate(form.date)}.` : "Announcement published to everyone.");
    onClose();
  };

  return (
    <Modal
      title="New Announcement"
      icon={Megaphone}
      onClose={onClose}
      wide
      footer={
        <>
          <button type="button" onClick={() => save(true)} className="mr-auto h-10 rounded-lg border border-[#DCE6F7] px-4 text-[13px] font-bold text-[#40577A] hover:bg-[#F3F6FC]">Save as Draft</button>
          <ModalButtons onCancel={onClose} onSubmit={() => save(false)} submitLabel={form.when === LATER ? "Schedule" : "Publish"} />
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Title" value={form.title} onChange={update("title")} error={errors.title} placeholder="e.g. Office closed for the winter holidays" />
        <TextAreaField className="sm:col-span-2" label="Message" value={form.body} onChange={update("body")} error={errors.body} placeholder="What do employees need to know?" />
        <SelectField label="Category" value={form.category} onChange={update("category")} options={CATEGORIES} />
        <SelectField label="Audience" value={form.audience} onChange={update("audience")} options={[...AUDIENCES, ...data.departments.map((d) => `${d.name} team`)]} />
        <SelectField label="When" value={form.when} onChange={(v) => update("when")(v || NOW)} options={[NOW, LATER]} />
        {form.when === LATER && <TextField label="Publish on" type="date" value={form.date} onChange={update("date")} error={errors.date} />}
      </div>
    </Modal>
  );
}

export default Announcements;
