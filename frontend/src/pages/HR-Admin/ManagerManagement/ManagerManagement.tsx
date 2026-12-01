
import React from "react";
import {
  UserPlus,
  Users,
  Search,
} from "lucide-react";
import ManagerStats from "./ManagerStats";
import ManagerDirectory from "./ManagerDirectory";
import ManagerProfile from "./ManagerProfile";
import TeamOverview from "./TeamOverview";
import ManagerQuickActions from "./ManagerQuickActions";

const ManagerManagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm text-slate-500">
            Dashboard / Manager Management
          </p>

          <h1 className="text-2xl font-bold text-blue-950">
            Manager Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage managers, teams and reporting structures.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <UserPlus size={18} />
          Add Manager
        </button>
      </div>

      <section>
        <ManagerStats />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="text-blue-600" size={22} />
          <h2 className="text-lg font-bold text-blue-950">
            Manager Directory
          </h2>
        </div>

        <ManagerDirectory />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ManagerProfile />
        <TeamOverview />
      </section>

      <section>
        <ManagerQuickActions />
      </section>
    </div>
  );
};

export default ManagerManagement;
