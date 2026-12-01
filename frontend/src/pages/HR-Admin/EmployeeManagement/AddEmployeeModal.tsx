
import React from "react";
import {
  UserPlus,
  X,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  BriefcaseBusiness,
  Award,
  CalendarDays,
  Users,
  VenusAndMars,
  MapPin,
  Code2,
  FileText,
  Save,
} from "lucide-react";

interface AddEmployeeModalProps {
  onClose: () => void;
}

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ onClose }) => {
  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  const iconClass =
    "absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500";

  const renderInput = (
    label: string,
    placeholder: string,
    Icon: React.ElementType,
    type = "text",
    required = false
  ) => (
    <div>
      <label className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <Icon size={18} className={iconClass} />
        <input
          type={type}
          placeholder={placeholder}
          required={required}
          className={inputClass}
        />
      </div>
    </div>
  );

  const renderSelect = (
    label: string,
    placeholder: string,
    Icon: React.ElementType,
    options: string[]
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <Icon size={18} className={iconClass} />
        <select className={inputClass} defaultValue="">
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <UserPlus size={30} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-blue-950">
                Add Employee
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Fill in the details to add a new employee to your organization.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-blue-950 transition hover:bg-slate-100"
          >
            <X size={25} />
          </button>
        </div>

        <form
          className="overflow-y-auto px-6 py-6"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
            {renderInput("First name", "Enter first name", UserRound, "text", true)}
            {renderInput("Last name", "Enter last name", UserRound, "text", true)}
            {renderInput("Email", "Enter email address", Mail, "email", true)}

            {renderInput("Password", "Enter password", LockKeyhole, "password", true)}
            {renderInput("Phone", "Enter phone number", Phone, "tel")}
            {renderSelect("Department", "Select department", BriefcaseBusiness, [
              "Engineering",
              "Human Resources",
              "Sales",
              "Marketing",
              "Finance",
              "Design",
            ])}

            {renderInput("Designation", "Enter designation", Award)}
            {renderInput("Join date", "", CalendarDays, "date")}
            {renderSelect("Employment status", "Select status", Users, [
              "Active",
              "Inactive",
              "On Leave",
            ])}

            {renderSelect("Reporting manager", "No manager", Users, [
              "No manager",
              "Aditya Sharma",
              "Rahul Verma",
              "Priya Singh",
            ])}
            {renderSelect("Gender", "Select gender", VenusAndMars, [
              "Male",
              "Female",
              "Other",
              "Prefer not to say",
            ])}
            {renderInput("Date of birth", "", CalendarDays, "date")}

            {renderInput(
              "Emergency contact",
              "Enter emergency contact number",
              Phone
            )}
            <div className="md:col-span-1 xl:col-span-2">
              {renderInput("Address", "Enter full address", MapPin)}
            </div>

            <div className="md:col-span-2 xl:col-span-1">
              {renderInput("Skills (comma separated)", "React, Node, MongoDB", Code2)}
            </div>
            <div className="md:col-span-2 xl:col-span-2">
              <label className={labelClass}>Bio</label>
              <div className="relative">
                <FileText size={18} className="absolute left-3.5 top-4 text-slate-500" />
                <textarea
                  rows={1}
                  placeholder="Enter a short bio about the employee..."
                  className={`${inputClass} min-h-[46px] resize-y pt-3`}
                />
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-blue-300 px-7 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Save size={17} />
              Create Employee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployeeModal;
