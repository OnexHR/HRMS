
import React, { useState } from "react";
import { Building2, Pencil } from "lucide-react";

const OrganizationDetails: React.FC = () => {
  const [editing, setEditing] = useState(false);

  const [details, setDetails] = useState({
    companyName: "TechNova Pvt. Ltd.",
    address: "123 Business Park, Kolkata, West Bengal - 700001",
    email: "hr@technova.com",
    phone: "+91 98765 43210",
    website: "www.technova.com",
  });

  const handleChange = (field: string, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-7 w-7 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Organization Details
            </h2>
            <p className="text-xs text-slate-500">
              Your organization information.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
        >
          <Pencil size={15} />
          {editing ? "Done" : "Edit Details"}
        </button>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-5">
        <div className="flex h-44 items-center justify-center rounded-xl bg-blue-50 md:col-span-2">
          <Building2 className="h-28 w-28 text-blue-500" />
        </div>

        <div className="space-y-4 md:col-span-3">
          {[
            { label: "Company Name", field: "companyName" },
            { label: "Address", field: "address" },
            { label: "Contact Email", field: "email" },
            { label: "Contact Phone", field: "phone" },
            { label: "Website", field: "website" },
          ].map((item) => (
            <div
              key={item.field}
              className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-2"
            >
              <label className="text-sm font-medium text-slate-600">
                {item.label}
              </label>

              {editing ? (
                <input
                  value={details[item.field as keyof typeof details]}
                  onChange={(event) =>
                    handleChange(item.field, event.target.value)
                  }
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-blue-500 sm:col-span-2"
                />
              ) : (
                <p className="text-sm font-semibold text-slate-800 sm:col-span-2">
                  {details[item.field as keyof typeof details]}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrganizationDetails;
