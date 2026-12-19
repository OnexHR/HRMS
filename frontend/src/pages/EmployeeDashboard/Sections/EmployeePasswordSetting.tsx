import React, { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Settings,
  ShieldCheck,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Footer2 from "../../../components/Footer2";
import ForgotPasswordButton from "../../../components/ForgotPasswordButton";
import { useChangePassword } from "../../../hooks/useChangePassword";
import AppearanceSettings from "../../HR-Admin/Settings/AppearanceSettings";
import Integrations from "../../HR-Admin/Settings/Integrations";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

// Same five rules the regex above enforces, shown one by one.
const REQUIREMENTS = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "One number", test: (p: string) => /\d/.test(p) },
  { label: "One special character", test: (p: string) => /[!@#$%^&*]/.test(p) },
];

const CARD =
  "rounded-2xl border border-white/80 bg-white/85 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur";

const PasswordField: React.FC<{
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}> = ({ label, placeholder, value, onChange, autoComplete }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="text-sm font-bold text-[#14226B]">{label}</label>
      <div className="relative mt-1">
        <input
          type={visible ? "text" : "password"}
          name={label.toLowerCase().replaceAll(" ", "-")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-blue-200 bg-[#F5F8FF] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#14226B] outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:border-[#1D5BFF] focus:bg-white focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#14226B] transition hover:bg-blue-50"
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
};

const EmployeePasswordSettings: React.FC<{ managerMode?: boolean }> = ({ managerMode = false }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const {
    changePassword,
    loading,
    error,
    success,
    reset,
  } = useChangePassword(managerMode ? "manager" : "employee");

  const isPasswordValid = PASSWORD_REGEX.test(newPassword);
  const canSubmit =
    currentPassword.length > 0 &&
    isPasswordValid &&
    confirmPassword === newPassword &&
    newPassword !== currentPassword &&
    !loading;
  const hasPasswordInput = Boolean(
    currentPassword || newPassword || confirmPassword,
  );

  const handleSubmit = async () => {
    setValidationError(null);

    if (newPassword === currentPassword) {
      setValidationError(
        "New password cannot be the same as your current password."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setValidationError("New password and confirm password do not match.");
      return;
    }

    // Only clear the boxes once the change actually landed, otherwise a rejected
    // attempt wipes what the user typed and leaves them with nothing to retry.
    const saved = await changePassword(currentPassword, newPassword);

    if (saved) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleCancel = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setValidationError(null);
    reset();
  };

  return (
    <div className={`flex ${managerMode ? "min-h-0" : "min-h-screen bg-gradient-to-br from-[#E6EDFF] via-[#EFF3FF] to-[#E3EAFF]"} flex-col text-gray-800`}>
      {!managerMode && <Sidebar active="settings" />}

      <main className={managerMode ? "flex min-w-0 flex-1 flex-col" : "ml-60 flex flex-1 flex-col"}>
        {/* Top bar only; this page draws its own title banner */}
        {!managerMode && <Header hideBanner />}

        <div className="flex-1 space-y-6 p-6 pt-5">
          {/* Page banner */}
          <div className="relative flex min-h-[104px] items-center overflow-hidden rounded-2xl border border-[#B8C9EF] bg-gradient-to-r from-[#DCE7FF] via-[#E7EEFF] to-[#D5E2FF] px-6 py-3 shadow-[0_12px_30px_rgba(37,70,170,0.14)]">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-300/20" />
            <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-300/15" />

            <div className="relative flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#1D4ED8] shadow-sm">
                <Settings size={25} strokeWidth={2} />
              </span>
              <div>
                <h2 className="text-[24px] font-extrabold leading-tight text-[#14226B] sm:text-[26px]">
                  Password Settings
                </h2>
                <p className="mt-1 text-[14px] font-medium text-[#1D2A78]">
                  Manage your password and keep your account secure.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
            <section className={`${CARD} flex min-w-0 flex-col justify-between p-4 sm:p-5`}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4ECFF] text-[#1D4ED8]">
                  <Lock size={19} />
                </span>
                <div>
                  <h3 className="text-[20px] font-extrabold leading-tight text-[#14226B]">Change Password</h3>
                  <p className="mt-0.5 text-xs text-gray-500">Choose a strong password you don't use elsewhere.</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3">
                <PasswordField
                  label="Current Password"
                  placeholder="Enter your current password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  autoComplete="current-password"
                />

                <PasswordField
                  label="New Password"
                  placeholder="Enter your new password"
                  value={newPassword}
                  onChange={setNewPassword}
                  autoComplete="new-password"
                />
                <PasswordField
                  label="Confirm New Password"
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                />
              </div>

              <div className="mt-3 rounded-xl border border-blue-100 bg-[#F7F9FF] p-3">
                <p className="text-xs font-semibold text-[#14226B]">
                  Password must include
                </p>
                <ul className="mt-2 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  {REQUIREMENTS.map((rule) => {
                    const met = rule.test(newPassword);
                    return (
                      <li key={rule.label} className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                            met ? "border-green-500 bg-green-500 text-white" : "border-gray-400 bg-white"
                          }`}
                        >
                          {met && <Check size={10} strokeWidth={4} />}
                        </span>
                        <span className={`text-xs ${met ? "font-semibold text-green-700" : "text-gray-600"}`}>
                          {rule.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {validationError && <p className="mt-3 text-sm text-rose-500">{validationError}</p>}
              {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
              {success && <p className="mt-3 text-sm text-green-600">Password updated successfully.</p>}

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <ForgotPasswordButton theme={managerMode ? "manager" : "employee"} />
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="employee-primary-action password-submit-button flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
                >
                  {loading && <Loader2 size={17} className="animate-spin" />}
                  {loading ? "Updating..." : "Update Password"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading || !hasPasswordInput}
                  className="employee-primary-action rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </section>

            <div className="flex h-full min-w-0 flex-col gap-5">
              <AppearanceSettings compact />
              <section className={`${CARD} flex flex-1 flex-col justify-between p-4 sm:p-5`}>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck size={19} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#14226B]">
                      Quick security tips
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Small steps to keep your account safe.
                    </p>
                  </div>
                </div>
                <ul className="mt-4 flex flex-1 flex-col justify-between gap-2">
                  {[
                    [
                      "Use a unique password",
                      "Keep your HRMS credentials separate from other sites.",
                    ],
                    [
                      "Keep sign-in details private",
                      "Never share your password or verification codes.",
                    ],
                    [
                      "Act quickly if exposed",
                      "Change your password if you suspect it was compromised.",
                    ],
                  ].map(([title, detail]) => (
                    <li
                      key={title}
                      className="flex min-h-[58px] items-center gap-3 rounded-xl border border-emerald-100 bg-white/70 px-3 py-2"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Check size={16} strokeWidth={2.5} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#14226B]">
                          {title}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                          {detail}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <Integrations />
        </div>

        {!managerMode && <Footer2 />}
      </main>
    </div>
  );
};

export default EmployeePasswordSettings;