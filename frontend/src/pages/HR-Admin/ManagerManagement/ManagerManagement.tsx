
import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import ManagerStats from "./ManagerStats";
import ManagerDirectory from "./ManagerDirectory";
import ManagerTeams from "./ManagerTeams";
import AddEmployeeModal from "../EmployeeManagement/AddEmployeeModal";

const ManagerManagement: React.FC = () => {
  const [isAddManagerOpen, setIsAddManagerOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="admin-page-banner flex flex-wrap items-center justify-between gap-4">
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
          onClick={() => setIsAddManagerOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <UserPlus size={18} />
          Add Manager
        </button>
      </div>

      <section>
        <ManagerStats />
      </section>

      <section>
        <ManagerDirectory />
      </section>

      <section>
        <ManagerTeams />
      </section>

      {isAddManagerOpen && (
        <AddEmployeeModal
          role="manager"
          onClose={() => setIsAddManagerOpen(false)}
        />
      )}
    </div>
  );
};

export default ManagerManagement;
