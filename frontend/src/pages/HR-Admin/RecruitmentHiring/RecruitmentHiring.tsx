import React from "react";
import RecruitmentStats from "./RecruitmentStats";
import JobOpenings from "./JobOpenings";
import RecruitmentFunnel from "./RecruitmentFunnel";
import RecentApplications from "./RecentApplications";
import UpcomingInterviews from "./UpcomingInterviews";
import PostJobForm from "./PostJobForm";

const RecruitmentHiring: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-800">
          Recruitment & Hiring
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage job openings, applicants and recruitment activities
        </p>
      </div>

      <RecruitmentStats />

      <JobOpenings />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecruitmentFunnel />
        <RecentApplications />
      </div>

      <UpcomingInterviews />

      <PostJobForm />
    </div>
  );
};

export default RecruitmentHiring;