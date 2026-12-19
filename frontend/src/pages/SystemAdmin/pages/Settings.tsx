import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Bell, Check, Clock3, Copy, Info, KeyRound, Laptop, LogOut,
  Settings2, ShieldCheck, SlidersHorizontal, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ForgotPasswordButton from "../../../components/ForgotPasswordButton";
import { showGlobalToast } from "../../../components/toastEvents";
import { AdminSelect, PageHeading } from "../components/shared";
import type { PageProps } from "../types";
import type { PlatformSettings } from "../systemAdminData";

const STORAGE_KEY = "onexhr.systemAdmin.settings.v1";
const TIMEZONES = ["Asia/Kolkata", "UTC", "America/New_York", "Europe/London"];
const DATE_FORMATS = ["DD MMM YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"];
const LANGUAGES = ["English", "Hindi"];
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

const NOTIFICATION_PREFERENCES = [
  { key: "organizationRegistrationAlerts", label: "Organization Registration Alerts", description: "When a new organization submits a registration." },
  { key: "organizationDecisionAlerts", label: "Organization Approval/Rejection Alerts", description: "When a registration decision is recorded." },
  { key: "userAccessAlerts", label: "User Access Alerts", description: "When admin access is suspended or restored." },
  { key: "systemActivityAlerts", label: "System Activity Alerts", description: "Important platform-level activity and changes." },
  { key: "emailNotificationPreferences", label: "Email Notification Preferences", description: "Use email as a preferred notification channel." },
] as const;

type NotificationPreferenceKey = typeof NOTIFICATION_PREFERENCES[number]["key"];
type GeneralSettings = Omit<PlatformSettings, "defaultPlan">;
type ConfirmationAction = "maintenance" | "other-sessions" | "disable-two-factor" | null;
type SettingsSnapshot = {
  general: GeneralSettings;
  security: { twoFactorEnabled: boolean; authenticatorSecret?: string };
  notifications: Record<NotificationPreferenceKey, boolean>;
  preferences: { dateFormat: string; timeFormat: "12-hour" | "24-hour"; language: string };
};

function createDefaultSnapshot(settings: PlatformSettings): SettingsSnapshot {
  return {
    general: {
      platformName: settings.platformName,
      supportEmail: settings.supportEmail,
      timezone: settings.timezone,
      maintenanceMode: settings.maintenanceMode,
      allowSelfRegistration: settings.allowSelfRegistration,
      emailNotifications: settings.emailNotifications,
    },
    security: { twoFactorEnabled: false },
    notifications: {
      organizationRegistrationAlerts: true,
      organizationDecisionAlerts: true,
      userAccessAlerts: true,
      systemActivityAlerts: true,
      emailNotificationPreferences: true,
    },
    preferences: { dateFormat: "DD MMM YYYY", timeFormat: "12-hour", language: "English" },
  };
}

function objectRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function isSettingsSnapshot(value: unknown): value is SettingsSnapshot {
  const root = objectRecord(value);
  const general = objectRecord(root?.general);
  const security = objectRecord(root?.security);
  const notifications = objectRecord(root?.notifications);
  const preferences = objectRecord(root?.preferences);
  if (!general || !security || !notifications || !preferences) return false;
  const generalStrings = ["platformName", "supportEmail", "timezone"];
  const generalBooleans = ["maintenanceMode", "allowSelfRegistration", "emailNotifications"];
  return generalStrings.every((key) => typeof general[key] === "string")
    && generalBooleans.every((key) => typeof general[key] === "boolean")
    && typeof security.twoFactorEnabled === "boolean"
    && (security.authenticatorSecret === undefined || typeof security.authenticatorSecret === "string")
    && NOTIFICATION_PREFERENCES.every(({ key }) => typeof notifications[key] === "boolean")
    && typeof preferences.dateFormat === "string"
    && (preferences.timeFormat === "12-hour" || preferences.timeFormat === "24-hour")
    && typeof preferences.language === "string";
}

function createAuthenticatorSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  let buffer = 0;
  let bits = 0;
  let secret = "";
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      secret += BASE32_ALPHABET[(buffer >> bits) & 31];
    }
  }
  if (bits > 0) secret += BASE32_ALPHABET[(buffer << (5 - bits)) & 31];
  return secret;
}

function decodeAuthenticatorSecret(secret: string): Uint8Array | null {
  let buffer = 0;
  let bits = 0;
  const bytes: number[] = [];
  for (const character of secret.replace(/\s+/g, "").replace(/=+$/, "").toUpperCase()) {
    const value = BASE32_ALPHABET.indexOf(character);
    if (value < 0) return null;
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 255);
    }
  }
  return new Uint8Array(bytes);
}

async function verifyAuthenticatorCode(secret: string, code: string): Promise<boolean> {
  const secretBytes = decodeAuthenticatorSecret(secret);
  if (!secretBytes) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const currentCounter = Math.floor(Date.now() / 30_000);
  for (const offset of [-1, 0, 1]) {
    const message = new Uint8Array(8);
    new DataView(message.buffer).setUint32(4, currentCounter + offset, false);
    const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, message));
    const position = digest[digest.length - 1] & 15;
    const binary = ((digest[position] & 127) << 24)
      | ((digest[position + 1] & 255) << 16)
      | ((digest[position + 2] & 255) << 8)
      | (digest[position + 3] & 255);
    if (String(binary % 1_000_000).padStart(6, "0") === code) return true;
  }
  return false;
}

function readStoredSettings(defaults: SettingsSnapshot): { snapshot: SettingsSnapshot; error: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { snapshot: defaults, error: null };
    const parsed: unknown = JSON.parse(raw);
    if (!isSettingsSnapshot(parsed)) {
      return {
        snapshot: defaults,
        error: "Saved settings in this browser could not be read. Review the defaults and save them again.",
      };
    }
    const snapshot: SettingsSnapshot = {
      general: parsed.general,
      security: parsed.security,
      notifications: parsed.notifications,
      preferences: parsed.preferences,
    };
    if (snapshot.security.twoFactorEnabled && !snapshot.security.authenticatorSecret) {
      return {
        snapshot: {
          ...snapshot,
          security: { twoFactorEnabled: false },
        },
        error: "The previous local 2FA preference had no authenticator setup. Configure it again; account security was not changed.",
      };
    }
    return { snapshot, error: null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Browser storage is unavailable.";
    return { snapshot: defaults, error: `Could not read saved settings: ${reason}` };
  }
}

function SettingsCard({ icon: Icon, title, description, className = "", children }: {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`sa-panel sa-settings-card ${className}`}>
      <header className="sa-settings-card-heading">
        <span className="sa-settings-card-icon"><Icon size={20} aria-hidden="true" /></span>
        <div><h2>{title}</h2><p>{description}</p></div>
      </header>
      {children}
    </section>
  );
}

function SettingsSwitch({ label, description, checked, onChange, disabled = false }: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={`sa-settings-switch${disabled ? " is-disabled" : ""}`}>
      <span className="sa-settings-switch-copy"><strong>{label}</strong><small>{description}</small></span>
      <span className="sa-settings-switch-control">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={label}
        />
        <span className="sa-settings-switch-track" aria-hidden="true"><span /></span>
      </span>
    </label>
  );
}

function TextField({ label, value, onChange, type = "text", required = false, autoComplete }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="sa-form-field sa-settings-field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        autoComplete={autoComplete}
      />
    </label>
  );
}

export default function Settings({ data, setData }: PageProps) {
  const [initialRead] = useState(() => readStoredSettings(createDefaultSnapshot(data.settings)));
  const [settings, setSettings] = useState(initialRead.snapshot);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>(null);
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifyingTwoFactor, setIsVerifyingTwoFactor] = useState(false);
  const [passwordFields, setPasswordFields] = useState({ current: "", next: "", confirm: "" });
  const canUpdatePassword =
    passwordFields.current.length > 0
    && passwordFields.next.length >= 8
    && /[A-Z]/.test(passwordFields.next)
    && /\d/.test(passwordFields.next)
    && passwordFields.next !== passwordFields.current
    && passwordFields.confirm === passwordFields.next;

  useEffect(() => {
    if (initialRead.error) showGlobalToast(initialRead.error, "error");
  }, [initialRead.error]);

  useEffect(() => {
    if (!confirmation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConfirmation(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmation]);

  function persistSnapshot(next: SettingsSnapshot, message: string): boolean {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSettings(next);
      showGlobalToast(message, "info");
      return true;
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Browser storage is unavailable.";
      showGlobalToast(`Settings were not saved in this browser: ${reason}`, "error");
      return false;
    }
  }

  function saveGeneral(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const general = {
      ...settings.general,
      platformName: settings.general.platformName.trim(),
      supportEmail: settings.general.supportEmail.trim(),
    };
    if (!general.platformName || !general.supportEmail) {
      showGlobalToast("Platform name and support email are required.", "error");
      return;
    }
    const next = { ...settings, general };
    if (!persistSnapshot(next, "Saved in this browser only. These preferences have not been applied to the live platform.")) return;
    setData((current) => ({ ...current, settings: { ...current.settings, ...general } }));
  }

  function updateGeneral<K extends keyof GeneralSettings>(key: K, value: GeneralSettings[K]) {
    setSettings((current) => ({ ...current, general: { ...current.general, [key]: value } }));
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = passwordFields.next;
    const confirmPassword = passwordFields.confirm;
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/\d/.test(newPassword)) {
      showGlobalToast("Use at least 8 characters, including one uppercase letter and one number.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showGlobalToast("New password and confirmation do not match.", "error");
      return;
    }
    if (newPassword === passwordFields.current) {
      showGlobalToast("New password must be different from the current password.", "error");
      return;
    }
    setPasswordFields({ current: "", next: "", confirm: "" });
    showGlobalToast("Password change is not connected to an account service. No password was changed.", "info");
  }

  function cancelPasswordChange() {
    setPasswordFields({ current: "", next: "", confirm: "" });
  }

  function updateNotification(key: NotificationPreferenceKey, checked: boolean) {
    setSettings((current) => ({
      ...current,
      notifications: { ...current.notifications, [key]: checked },
    }));
  }

  function startTwoFactorSetup() {
    try {
      setSetupSecret(createAuthenticatorSecret());
      setVerificationCode("");
      showGlobalToast("Add the generated key to an authenticator app, then verify its current code.", "info");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Secure random number generation is unavailable.";
      showGlobalToast(`Could not start authenticator setup: ${reason}`, "error");
    }
  }

  async function copyAuthenticatorSecret() {
    if (!setupSecret) return;
    try {
      await navigator.clipboard.writeText(setupSecret);
      showGlobalToast("Authenticator setup key copied to the clipboard.", "info");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Clipboard access is unavailable.";
      showGlobalToast(`Could not copy the setup key: ${reason}`, "error");
    }
  }

  async function verifyTwoFactorSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setupSecret || !/^\d{6}$/.test(verificationCode)) {
      showGlobalToast("Enter the 6-digit code shown in your authenticator app.", "error");
      return;
    }
    setIsVerifyingTwoFactor(true);
    try {
      if (!await verifyAuthenticatorCode(setupSecret, verificationCode)) {
        showGlobalToast("That code could not be verified. Check your authenticator app and try its latest code.", "error");
        return;
      }
      const next = {
        ...settings,
        security: { twoFactorEnabled: true, authenticatorSecret: setupSecret },
      };
      if (persistSnapshot(
        next,
        "Authenticator setup saved in this browser only. It does not protect the account or enable server-side 2FA.",
      )) {
        setSetupSecret(null);
        setVerificationCode("");
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Authenticator verification failed.";
      showGlobalToast(`Could not verify the authenticator code: ${reason}`, "error");
    } finally {
      setIsVerifyingTwoFactor(false);
    }
  }

  function disableTwoFactor() {
    const next = { ...settings, security: { twoFactorEnabled: false } };
    if (persistSnapshot(next, "Local authenticator setup removed. No account-level security settings were changed.")) {
      setSetupSecret(null);
      setVerificationCode("");
    }
  }

  function confirmAction() {
    if (confirmation === "maintenance") {
      updateGeneral("maintenanceMode", true);
      showGlobalToast("Maintenance Mode is selected locally; this does not put any workspace into maintenance.", "info");
    } else if (confirmation === "other-sessions") {
      showGlobalToast("No sessions were changed. Revoking other sessions requires server support.", "info");
    } else if (confirmation === "disable-two-factor") {
      disableTwoFactor();
    }
    setConfirmation(null);
  }

  return (
    <>
      <PageHeading
        eyebrow="PLATFORM CONFIGURATION"
        title="Settings"
        description="Manage local platform preferences, account security and alerts."
        icon={Settings2}
        iconTone="amber"
      />

      <div className="sa-settings-page">
        <form className="sa-panel sa-settings-card sa-settings-general" onSubmit={saveGeneral}>
          <header className="sa-settings-card-heading">
            <span className="sa-settings-card-icon"><Settings2 size={20} aria-hidden="true" /></span>
            <div><h2>General Settings</h2><p>Platform identity and workspace-wide defaults.</p></div>
          </header>
          <div className="sa-settings-general-fields">
            <TextField
              label="Platform Name"
              value={settings.general.platformName}
              onChange={(value) => updateGeneral("platformName", value)}
              required
            />
            <TextField
              label="Support Email"
              type="email"
              value={settings.general.supportEmail}
              onChange={(value) => updateGeneral("supportEmail", value)}
              required
              autoComplete="email"
            />
            <div className="sa-form-field sa-settings-field">
              <span>Default Timezone</span>
              <AdminSelect
                value={settings.general.timezone}
                onChange={(value) => updateGeneral("timezone", value)}
                options={TIMEZONES.map((value) => ({ value, label: value }))}
                ariaLabel="Default timezone"
              />
            </div>
          </div>
          <div className="sa-settings-toggle-grid">
            <SettingsSwitch
              label="Maintenance Mode"
              description="Local preference only; it will not affect workspaces."
              checked={settings.general.maintenanceMode}
              onChange={(checked) => {
                if (checked && !settings.general.maintenanceMode) setConfirmation("maintenance");
                else updateGeneral("maintenanceMode", checked);
              }}
            />
            <SettingsSwitch
              label="Allow Self-Registration"
              description="Keep the organization registration preference for this browser."
              checked={settings.general.allowSelfRegistration}
              onChange={(checked) => updateGeneral("allowSelfRegistration", checked)}
            />
            <SettingsSwitch
              label="Email Notifications"
              description="Local preference only; this does not send email."
              checked={settings.general.emailNotifications}
              onChange={(checked) => updateGeneral("emailNotifications", checked)}
            />
          </div>
          <div className="sa-settings-card-actions">
            <span>Saved locally in this browser; no live platform settings are changed.</span>
            <button type="submit" className="sa-primary-button"><Check size={15} />Save Settings</button>
          </div>
        </form>

        <SettingsCard
          icon={ShieldCheck}
          title="Security & Login"
          description="Review local security preferences and available session information."
          className="sa-settings-security-card"
        >
          <div className="sa-settings-security-grid">
            <form className="sa-settings-password-form" onSubmit={changePassword} autoComplete="off">
              <div className="sa-settings-subheading">
                <h3>Change Password</h3>
                <p>Password changes require a connected account service; this form does not update a password.</p>
              </div>
              <div className="sa-settings-password-fields">
                <label className="sa-form-field sa-settings-field"><span>Current Password</span><input name="currentPassword" type="password" autoComplete="new-password" value={passwordFields.current} onChange={(event) => setPasswordFields((current) => ({ ...current, current: event.target.value }))} required /></label>
                <label className="sa-form-field sa-settings-field"><span>New Password</span><input name="newPassword" type="password" autoComplete="new-password" minLength={8} value={passwordFields.next} onChange={(event) => setPasswordFields((current) => ({ ...current, next: event.target.value }))} required /></label>
                <label className="sa-form-field sa-settings-field"><span>Confirm New Password</span><input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} value={passwordFields.confirm} onChange={(event) => setPasswordFields((current) => ({ ...current, confirm: event.target.value }))} required /></label>
              </div>
              <p className="sa-settings-password-help">Requirements: at least 8 characters, one uppercase letter, and one number.</p>
              <div className="sa-settings-password-actions">
                <ForgotPasswordButton theme="platformAdmin" />
                <button type="button" className="sa-secondary-button" onClick={cancelPasswordChange}>Cancel</button>
                <button type="submit" className="sa-primary-button" disabled={!canUpdatePassword}>Update Password</button>
              </div>
            </form>

            <div className="sa-settings-security-side">
              <div className="sa-settings-security-tile sa-settings-sessions">
                <div className="sa-settings-session-heading"><h3>Active Sessions</h3><span className="sa-settings-session-current"><i />Current</span></div>
                <div className="sa-settings-session-row">
                  <span className="sa-settings-session-device"><Laptop size={17} /><span><strong>This Browser</strong><small>Current signed-in session</small></span></span>
                  <ShieldCheck size={17} aria-label="Current session" />
                </div>
                <div className="sa-settings-last-login">
                  <Clock3 size={15} />
                  <span><strong>Last Login Information</strong><small>Not available in this frontend-only panel.</small></span>
                </div>
                <button type="button" className="sa-secondary-button sa-danger-button" onClick={() => setConfirmation("other-sessions")}>
                  <LogOut size={14} />Logout From All Other Sessions
                </button>
              </div>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard
          icon={ShieldCheck}
          title="Two-Factor Authentication"
          description="Set up an authenticator app with a locally verified one-time code."
          className="sa-settings-two-factor-card"
        >
          <div className="sa-settings-two-factor-status">
            <span className="sa-settings-two-factor-status-icon">
              {settings.security.twoFactorEnabled ? <Check size={18} /> : <KeyRound size={18} />}
            </span>
            <div>
              <strong>{settings.security.twoFactorEnabled ? "Authenticator configured" : "Authenticator not configured"}</strong>
              <p>{settings.security.twoFactorEnabled
                ? "This browser has a locally saved authenticator setup."
                : "Connect an authenticator app by entering a generated setup key and verifying a code."}</p>
            </div>
            <span className={`sa-settings-two-factor-badge${settings.security.twoFactorEnabled ? " is-enabled" : ""}`}>
              {settings.security.twoFactorEnabled ? "LOCAL SETUP" : "NOT SET UP"}
            </span>
          </div>

          <div className="sa-settings-two-factor-notice" role="note">
            <Info size={16} aria-hidden="true" />
            <p>This frontend-only setup is stored in this browser. It does <strong>not</strong> protect sign-in or enable server-side 2FA.</p>
          </div>

          {setupSecret ? (
            <div className="sa-settings-two-factor-setup">
              <div className="sa-settings-two-factor-steps">
                <h3>Set up your authenticator</h3>
                <ol>
                  <li>Open an authenticator app and add a new account.</li>
                  <li>Choose manual setup, then enter the key below as a time-based code.</li>
                  <li>Enter the current 6-digit code from the app to verify setup.</li>
                </ol>
              </div>
              <div className="sa-settings-two-factor-key">
                <div>
                  <span>Manual setup key</span>
                  <code>{setupSecret.match(/.{1,4}/g)?.join(" ")}</code>
                </div>
                <button type="button" className="sa-secondary-button" onClick={copyAuthenticatorSecret}>
                  <Copy size={14} />Copy Key
                </button>
              </div>
              <form className="sa-settings-two-factor-verify" onSubmit={verifyTwoFactorSetup}>
                <label className="sa-form-field sa-settings-field">
                  <span>6-Digit Verification Code</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    required
                  />
                </label>
                <div className="sa-settings-two-factor-actions">
                  <button type="button" className="sa-secondary-button" onClick={() => { setSetupSecret(null); setVerificationCode(""); }}>Cancel Setup</button>
                  <button type="submit" className="sa-primary-button" disabled={isVerifyingTwoFactor || verificationCode.length !== 6}>
                    <Check size={15} />{isVerifyingTwoFactor ? "Verifying..." : "Verify & Save"}
                  </button>
                </div>
              </form>
            </div>
          ) : settings.security.twoFactorEnabled ? (
            <div className="sa-settings-two-factor-actions">
              <button type="button" className="sa-secondary-button" onClick={startTwoFactorSetup}>Replace Authenticator</button>
              <button type="button" className="sa-secondary-button sa-danger-button" onClick={() => setConfirmation("disable-two-factor")}>
                Turn Off Local Setup
              </button>
            </div>
          ) : (
            <div className="sa-settings-two-factor-actions">
              <button type="button" className="sa-primary-button" onClick={startTwoFactorSetup}>
                <KeyRound size={15} />Set Up Authenticator
              </button>
            </div>
          )}
        </SettingsCard>

        <SettingsCard
          icon={Bell}
          title="Notification Preferences"
          description="Choose which activity categories this browser should highlight."
          className="sa-settings-notifications-card"
        >
          <div className="sa-settings-notification-grid">
            {NOTIFICATION_PREFERENCES.map(({ key, label, description }) => (
              <SettingsSwitch
                key={key}
                label={label}
                description={description}
                checked={settings.notifications[key]}
                onChange={(checked) => updateNotification(key, checked)}
              />
            ))}
          </div>
          <div className="sa-settings-card-actions">
            <span>These preferences are local only; no alerts or emails are sent.</span>
            <button
              type="button"
              className="sa-primary-button"
              onClick={() => persistSnapshot(settings, "Notification preferences saved in this browser only. No alerts or emails were sent.")}
            >
              <Check size={15} />Save Preferences
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          icon={SlidersHorizontal}
          title="Platform Preferences"
          description="Set the date, time, and language preferences for this browser."
          className="sa-settings-platform-card"
        >
          <div className="sa-settings-preference-grid">
            <div className="sa-form-field sa-settings-field">
              <span>Date Format</span>
              <AdminSelect
                value={settings.preferences.dateFormat}
                onChange={(value) => setSettings((current) => ({ ...current, preferences: { ...current.preferences, dateFormat: value } }))}
                options={DATE_FORMATS.map((value) => ({ value, label: value }))}
                ariaLabel="Date format"
              />
            </div>
            <div className="sa-form-field sa-settings-field">
              <span>Time Format</span>
              <AdminSelect
                value={settings.preferences.timeFormat}
                onChange={(value) => setSettings((current) => ({
                  ...current,
                  preferences: { ...current.preferences, timeFormat: value === "24-hour" ? "24-hour" : "12-hour" },
                }))}
                options={[{ value: "12-hour", label: "12-hour" }, { value: "24-hour", label: "24-hour" }]}
                ariaLabel="Time format"
              />
            </div>
            <div className="sa-form-field sa-settings-field">
              <span>Default Language</span>
              <AdminSelect
                value={settings.preferences.language}
                onChange={(value) => setSettings((current) => ({ ...current, preferences: { ...current.preferences, language: value } }))}
                options={LANGUAGES.map((value) => ({ value, label: value }))}
                ariaLabel="Default language"
              />
            </div>
          </div>
          <div className="sa-settings-card-actions">
            <span>Date and language choices are saved in this browser only.</span>
            <button
              type="button"
              className="sa-primary-button"
              onClick={() => persistSnapshot(settings, "Platform preferences saved in this browser only; they have not been applied to a live account.")}
            >
              <Check size={15} />Save Preferences
            </button>
          </div>
        </SettingsCard>
      </div>

      {confirmation && (
        <div className="sa-action-dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setConfirmation(null);
        }}>
          <section className="sa-action-dialog sa-settings-confirmation" role="alertdialog" aria-modal="true" aria-labelledby="sa-settings-confirm-title">
            <header>
              <div>
                <span className="sa-eyebrow">
                  {confirmation === "maintenance" ? "GENERAL SETTINGS" : confirmation === "other-sessions" ? "SESSION SECURITY" : "TWO-FACTOR AUTHENTICATION"}
                </span>
                <h3 id="sa-settings-confirm-title">
                  {confirmation === "maintenance"
                    ? "Enable Maintenance Mode preference?"
                    : confirmation === "other-sessions"
                      ? "Logout from other sessions?"
                      : "Remove the local authenticator setup?"}
                </h3>
              </div>
              <button type="button" className="sa-icon-button" aria-label="Close confirmation" onClick={() => setConfirmation(null)}><X size={16} /></button>
            </header>
            <p>
              {confirmation === "maintenance"
                ? "This only saves the preference in this browser. It will not affect live workspaces."
                : confirmation === "other-sessions"
                  ? "This frontend-only panel cannot revoke sessions. Continuing will not log out other devices."
                  : "This removes the locally saved setup key only. It does not change or disable account-level security."}
            </p>
            <footer>
              <button type="button" className="sa-secondary-button" onClick={() => setConfirmation(null)}>Cancel</button>
              <button type="button" className="sa-primary-button" onClick={confirmAction}>
                {confirmation === "maintenance" ? "Confirm Preference" : confirmation === "other-sessions" ? "Continue" : "Remove Local Setup"}
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
