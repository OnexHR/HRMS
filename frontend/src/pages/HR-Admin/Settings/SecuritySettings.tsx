
import React, { useState } from "react";
import { ShieldCheck, Lock, Clock, ShieldAlert } from "lucide-react";
import ConfirmationModal from "../../../components/ConfirmationModal";
import StyledSelect from "../../EmployeeDashboard/components/StyledSelect";

const SecuritySettings: React.FC = () => {
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("8 Hours");
  const [passwordPolicy, setPasswordPolicy] = useState("Strong (Min 8 chars, mix)");
  const [loginLimit, setLoginLimit] = useState("5 Attempts");

  return (
    <>
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Security Settings
            </h2>
            <p className="text-xs text-slate-500">
              Strengthen your system security.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNoticeOpen(true)}
          className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
        >
          Security Logs
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Clock size={17} className="text-blue-600" />
            Session Timeout
          </label>
          <StyledSelect
            value={sessionTimeout}
            onChange={setSessionTimeout}
            options={[
              { value: "15 Minutes", label: "15 Minutes" },
              { value: "30 Minutes", label: "30 Minutes" },
              { value: "1 Hour", label: "1 Hour" },
              { value: "4 Hours", label: "4 Hours" },
              { value: "8 Hours", label: "8 Hours" },
              { value: "24 Hours", label: "24 Hours" },
            ]}
            ariaLabel="Session timeout"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Lock size={17} className="text-blue-600" />
            Password Policy
          </label>
          <StyledSelect
            value={passwordPolicy}
            onChange={setPasswordPolicy}
            options={[
              { value: "Basic (Min 6 characters)", label: "Basic (Min 6 characters)" },
              { value: "Strong (Min 8 chars, mix)", label: "Strong (Min 8 chars, mix)" },
              { value: "Very Strong (Min 12 chars, mix)", label: "Very Strong (Min 12 chars, mix)" },
            ]}
            ariaLabel="Password policy"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <ShieldAlert size={17} className="text-blue-600" />
            Login Attempt Limit
          </label>
          <StyledSelect
            value={loginLimit}
            onChange={setLoginLimit}
            options={[
              { value: "3 Attempts", label: "3 Attempts" },
              { value: "5 Attempts", label: "5 Attempts" },
              { value: "10 Attempts", label: "10 Attempts" },
            ]}
            ariaLabel="Login attempt limit"
            triggerClassName="!rounded-lg !border-slate-300 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
        </div>
      </div>
    </div>
    {noticeOpen && (
      <ConfirmationModal
        eyebrow="Security settings"
        title="Information"
        message="Security logs are not connected yet."
        confirmLabel="OK"
        icon={ShieldCheck}
        danger={false}
        showCancel={false}
        onCancel={() => setNoticeOpen(false)}
        onConfirm={() => setNoticeOpen(false)}
      />
    )}
    </>
  );
};

export default SecuritySettings;
