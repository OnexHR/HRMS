import React from "react";
import OnboardingStats from "./OnboardingStats";
import OnboardingPipeline from "./OnboardingPipeline";
import RecentOnboardingActivities from "./RecentOnboardingActivities";
import OffboardingStats from "./OffboardingStats";
import RecentOffboardingRequests from "./RecentOffboardingRequests";
import ClearanceChecklist from "./ClearanceChecklist";

const OnboardingOffboarding: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="text-2xl font-bold text-slate-800">
          Onboarding & Offboarding
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage employee onboarding, exits and clearance activities
        </p>
      </div>

      <OnboardingStats />

      <OnboardingPipeline />

      <RecentOnboardingActivities />

      <div className="border-t border-slate-200 pt-6">
        <h2 className="mb-4 text-xl font-bold text-slate-800">
          Offboarding Management
        </h2>
        <OffboardingStats />
      </div>

      <RecentOffboardingRequests />

      <ClearanceChecklist />
    </div>
  );
};

export default OnboardingOffboarding;