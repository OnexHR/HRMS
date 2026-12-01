
import React from "react";
import AnnouncementStats from "./AnnouncementStats";
import CreateAnnouncement from "./CreateAnnouncement";
import AnnouncementCategories from "./AnnouncementCategories";
import AnnouncementQuickStats from "./AnnouncementQuickStats";
import AllAnnouncements from "./AllAnnouncements";
import ScheduledAnnouncements from "./ScheduledAnnouncements";
import AnnouncementRecentActivity from "./AnnouncementRecentActivity";

const Announcements: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, manage, and share important company updates with employees.
        </p>
      </div>

      <AnnouncementStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CreateAnnouncement />
        <div className="space-y-6">
          <AnnouncementCategories />
          <AnnouncementQuickStats />
        </div>
      </div>

      <AllAnnouncements />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ScheduledAnnouncements />
        <AnnouncementRecentActivity />
      </div>
    </div>
  );
};

export default Announcements;
