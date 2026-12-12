import React from "react";
import { Plus, BriefcaseBusiness } from "lucide-react";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

const PostJobForm: React.FC = () => {
  const [department, setDepartment] = React.useState("");
  const [employmentType, setEmploymentType] = React.useState("");
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2">
          <BriefcaseBusiness className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Post a Job</h2>
          <p className="text-sm text-slate-500">Create a new job opening</p>
        </div>
      </div>

      <form className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Job Title
          </label>
          <input
            type="text"
            placeholder="e.g. Software Developer"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Department
          </label>
          <StyledSelect
            value={department}
            onChange={setDepartment}
            options={[
              { value: "", label: "Select Department" },
              { value: "Engineering", label: "Engineering" },
              { value: "Human Resources", label: "Human Resources" },
              { value: "Finance", label: "Finance" },
              { value: "Marketing", label: "Marketing" },
              { value: "Sales", label: "Sales" },
            ]}
            ariaLabel="Department"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Employment Type
          </label>
          <StyledSelect
            value={employmentType}
            onChange={setEmploymentType}
            options={[
              { value: "", label: "Select Type" },
              { value: "Full-time", label: "Full-time" },
              { value: "Part-time", label: "Part-time" },
              { value: "Contract", label: "Contract" },
              { value: "Internship", label: "Internship" },
            ]}
            ariaLabel="Employment Type"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Location
          </label>
          <input
            type="text"
            placeholder="e.g. Noida"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Experience
          </label>
          <input
            type="text"
            placeholder="e.g. 0-2 years"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Number of Vacancies
          </label>
          <input
            type="number"
            min="1"
            placeholder="e.g. 3"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Job Description
          </label>
          <textarea
            rows={4}
            placeholder="Enter job responsibilities and requirements..."
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Post Job
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJobForm;