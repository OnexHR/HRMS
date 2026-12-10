
import React, { useEffect, useRef, useState } from "react";
import { Building2, Pencil } from "lucide-react";

const OrganizationDetails: React.FC = () => {
  const [editing, setEditing] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [details, setDetails] = useState({
    organizationName: "TechNova Pvt. Ltd.",
    address: "123 Business Park, Kolkata, West Bengal - 700001",
    email: "hr@technova.com",
    phone: "+91 98765 43210",
    website: "www.technova.com",
  });

  const handleChange = (field: string, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
  };

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoError("Choose an image file for the organization logo.");
      return;
    }

    setLogoError("");
    setLogoPreview(URL.createObjectURL(file));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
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
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(150px,0.65fr)_minmax(0,1.35fr)]">
        <div>
          <div className="relative flex h-44 items-center justify-center rounded-xl bg-blue-50">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Organization logo"
                className="h-full w-full rounded-xl object-contain p-4"
              />
            ) : (
              <Building2 className="h-28 w-28 text-blue-500" />
            )}
            {editing && (
              <>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                  aria-label="Choose organization logo"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  aria-label="Change organization logo"
                  className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full border border-blue-200 bg-white text-blue-600 shadow-md transition hover:bg-blue-50"
                >
                  <Pencil size={15} />
                </button>
              </>
            )}
          </div>
          {logoError && (
            <p className="mt-2 text-xs text-red-600" role="alert">
              {logoError}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          {[
            { label: "Organization Name", field: "organizationName" },
            { label: "Address", field: "address" },
            { label: "Contact Email", field: "email" },
            { label: "Contact Phone", field: "phone" },
            { label: "Website", field: "website" },
          ].map((item) => {
            const isAddress = item.field === "address";

            return (
              <div
                key={item.field}
                className="grid min-w-0 grid-cols-1 gap-1 md:grid-cols-[minmax(90px,0.6fr)_minmax(0,1.4fr)] md:gap-2"
              >
                <label className="text-sm font-medium text-slate-600">
                  {item.label}
                </label>

                {editing ? (
                  isAddress ? (
                    <textarea
                      title={details.address}
                      value={details.address}
                      onChange={(event) =>
                        handleChange(item.field, event.target.value)
                      }
                      rows={2}
                      className="min-h-[58px] w-full min-w-0 resize-none rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm leading-5 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  ) : (
                    <input
                      title={details[item.field as keyof typeof details]}
                      value={details[item.field as keyof typeof details]}
                      onChange={(event) =>
                        handleChange(item.field, event.target.value)
                      }
                      className="h-[42px] w-full min-w-0 rounded-lg border border-blue-300 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  )
                ) : (
                  <div
                    title={details[item.field as keyof typeof details]}
                    className={`flex ${
                      isAddress ? "min-h-[58px] py-2" : "h-[42px]"
                    } min-w-0 items-center overflow-hidden rounded-lg border border-blue-300 bg-slate-50 px-3 text-sm font-medium leading-5 text-slate-800 md:col-span-1`}
                  >
                    {details[item.field as keyof typeof details]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            editing
              ? "bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] text-white shadow-md shadow-blue-200 hover:brightness-110"
              : "border border-blue-200 text-blue-600 hover:bg-blue-50"
          }`}
        >
          {!editing && <Pencil size={15} />}
          {editing ? "Done" : "Edit Details"}
        </button>
      </div>
    </div>
  );
};

export default OrganizationDetails;
