import React, { useState } from "react";
import { Check, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import ForgotPasswordButton from "../../../components/ForgotPasswordButton";
import { useChangePassword } from "../../../hooks/useChangePassword";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

const REQUIREMENTS = [
  { label: "At least 8 characters", test: (password: string) => password.length >= 8 },
  { label: "One uppercase letter", test: (password: string) => /[A-Z]/.test(password) },
  { label: "One lowercase letter", test: (password: string) => /[a-z]/.test(password) },
  { label: "One number", test: (password: string) => /\d/.test(password) },
  { label: "One special character", test: (password: string) => /[!@#$%^&*]/.test(password) },
];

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
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-blue-200 bg-[#F5F8FF] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#14226B] outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:border-[#1D5BFF] focus:bg-white focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#14226B] transition hover:bg-blue-50"
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
};

const ChangePasswordSettings: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const { changePassword, loading, error, success, reset } = useChangePassword();

  const canSubmit =
    currentPassword.length > 0 &&
    PASSWORD_REGEX.test(newPassword) &&
    confirmPassword === newPassword &&
    newPassword !== currentPassword &&
    !loading;
  const hasPasswordInput = Boolean(currentPassword || newPassword || confirmPassword);

  const handleSubmit = async () => {
    setValidationError(null);
    if (newPassword === currentPassword) {
      setValidationError("New password cannot be the same as your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("New password and confirm password do not match.");
      return;
    }

    if (await changePassword(currentPassword, newPassword)) {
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
    <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-[0_8px_30px_rgba(37,70,170,0.08)] backdrop-blur sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4ECFF] text-[#1D4ED8]">
          <Lock size={19} />
        </span>
        <div>
          <h2 className="text-lg font-extrabold leading-tight text-[#14226B]">Change Password</h2>
          <p className="mt-0.5 text-xs text-gray-500">Choose a strong password you don't use elsewhere.</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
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
        <p className="text-xs font-semibold text-[#14226B]">Password must include</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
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

      {validationError && <p role="alert" className="mt-3 text-sm text-rose-600">{validationError}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}
      {success && <p role="status" className="mt-3 text-sm text-green-700">Password updated successfully.</p>}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <ForgotPasswordButton theme="hrAdmin" />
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
  );
};

export default ChangePasswordSettings;
