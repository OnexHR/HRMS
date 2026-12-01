
import React, { useState } from "react";
import { Megaphone, Send, Paperclip } from "lucide-react";

const CreateAnnouncement: React.FC = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("General");
  const [priority, setPriority] = useState("Medium");
  const [audience, setAudience] = useState("All Employees");
  const [publishDate, setPublishDate] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    alert("Announcement form submitted. Backend integration is pending.");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Megaphone className="h-6 w-6 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-900">
          Create Announcement
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter announcement title..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Message *
          </label>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Write your announcement message..."
            className="w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Announcement Type
            </label>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>General</option>
              <option>Policy</option>
              <option>HR</option>
              <option>Company</option>
              <option>Events</option>
              <option>Others</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Priority
            </label>
            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Publish Date & Time
            </label>
            <input
              type="datetime-local"
              value={publishDate}
              onChange={(event) => setPublishDate(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Target Audience
            </label>
            <select
              value={audience}
              onChange={(event) => setAudience(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>All Employees</option>
              <option>HR Department</option>
              <option>Engineering</option>
              <option>Marketing</option>
              <option>Finance</option>
              <option>Managers</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Attach File (Optional)
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <Paperclip size={18} className="text-blue-600" />
              <input
                type="file"
                className="w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-blue-700"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Send size={17} />
          Publish Announcement
        </button>
      </form>
    </div>
  );
};

export default CreateAnnouncement;
