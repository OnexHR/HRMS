
import React, { useState } from "react";
import { ShieldCheck, Lock, Clock, ShieldAlert } from "lucide-react";

const SecuritySettings: React.FC = () => {
  const [sessionTimeout, setSessionTimeout] = useState("8 Hours");
  const [passwordPolicy, setPasswordPolicy] = useState("Strong (Min 8 chars, mix)");
  const [twoFactor, setTwoFactor] = useState(true);
  const [loginLimit, setLoginLimit] = useState("5 Attempts");

  return (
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
          onClick={() => alert("Security logs are not connected yet.")}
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
          <select
            value={sessionTimeout}
            onChange={(e) => setSessionTimeout(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option>15 Minutes</option>
            <option>30 Minutes</option>
            <option>1 Hour</option>
            <option>4 Hours</option>
            <option>8 Hours</option>
            <option>24 Hours</option>
          </select>
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Lock size={17} className="text-blue-600" />
            Password Policy
          </label>
          <select
            value={passwordPolicy}
            onChange={(e) => setPasswordPolicy(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option>Basic (Min 6 characters)</option>
            <option>Strong (Min 8 chars, mix)</option>
            <option>Very Strong (Min 12 chars, mix)</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <ShieldCheck size={17} className="text-blue-600" />
            Two-Factor Authentication
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={twoFactor}
            onClick={() => setTwoFactor(!twoFactor)}
            className={`relative h-6 w-11 rounded-full transition ${
              twoFactor ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                twoFactor ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <ShieldAlert size={17} className="text-blue-600" />
            Login Attempt Limit
          </label>
          <select
            value={loginLimit}
            onChange={(e) => setLoginLimit(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option>3 Attempts</option>
            <option>5 Attempts</option>
            <option>10 Attempts</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;
