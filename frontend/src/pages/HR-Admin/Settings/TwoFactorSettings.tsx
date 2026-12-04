import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Mail,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  X,
  type LucideIcon,
} from "lucide-react";

type OtpMethod = "sms" | "voice" | "email";

const otpMethods: {
  id: OtpMethod;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  { id: "sms", title: "SMS", description: "Text message", icon: MessageSquare },
  { id: "voice", title: "Voice Call", description: "Phone call", icon: PhoneCall },
  { id: "email", title: "Email OTP", description: "Email code", icon: Mail },
];

const TwoFactorSettings: React.FC = () => {
  const [setupOpen, setSetupOpen] = useState(false);
  const [otpMethod, setOtpMethod] = useState<OtpMethod>("sms");
  const [contact, setContact] = useState("");

  return (
    <>
      <div className="max-w-5xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Two-Factor Authentication
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Secure sign-ins with a one-time verification code.
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            Not enabled
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-300 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
              <MessageSquare size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                OTP verification
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Choose SMS, voice call, or email in the setup dialog
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="ml-auto flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:brightness-110"
          >
            <ShieldCheck size={16} />
            Set up 2FA
          </button>
        </div>

      </div>

      {setupOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-5"
            onClick={() => setSetupOpen(false)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="two-factor-dialog-title"
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_28px_90px_-24px_rgba(15,23,42,0.6)]"
              onClick={(event) => event.stopPropagation()}
            >
              <header className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] px-5 py-5 text-white sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
                    <MessageSquare size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                      Two-Factor Authentication Setup
                    </p>
                    <h2
                      id="two-factor-dialog-title"
                      className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl"
                    >
                      Set up OTP verification
                    </h2>
                    <p className="mt-1 text-sm font-medium text-blue-100">
                      Choose a delivery method and verify your contact.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close setup dialog"
                  onClick={() => setSetupOpen(false)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </header>

              <div className="min-h-0 space-y-4 overflow-y-auto bg-[#F5F7FF] p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E8EEFF] text-sm font-extrabold text-blue-700">
                      1
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-slate-500">
                        Step 1
                      </span>
                      <span className="text-sm font-bold text-[#14226B]">
                        Choose method
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-white p-3.5 shadow-sm">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E8EEFF] text-sm font-extrabold text-blue-700">
                      2
                    </span>
                    <span>
                      <span className="block text-xs font-semibold text-slate-500">
                        Step 2
                      </span>
                      <span className="text-sm font-bold text-[#14226B]">
                        Verify contact
                      </span>
                    </span>
                  </div>
                </div>

                <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="text-sm font-bold text-[#14226B]">
                    Verification method
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Select how you want to receive your one-time code.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {otpMethods.map((method) => {
                      const Icon = method.icon;
                      const selected = otpMethod === method.id;

                      return (
                        <button
                          key={method.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setOtpMethod(method.id)}
                          className={`flex items-center gap-2 rounded-xl border p-3 text-left transition ${
                            selected
                              ? "border-blue-300 bg-[#EEF3FF] text-blue-700 shadow-sm"
                              : "border-blue-100 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Icon className="shrink-0" size={18} />
                          <span className="min-w-0">
                            <span className="block text-xs font-bold">
                              {method.title}
                            </span>
                            <span className="mt-0.5 block text-[10px] text-slate-500">
                              {method.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="text-sm font-bold text-[#14226B]">
                    Contact details
                  </h3>
                  <label
                    htmlFor="two-factor-setup-contact"
                    className="mb-2 mt-4 block text-xs font-semibold text-slate-600"
                  >
                    {otpMethod === "email" ? "Email address" : "Mobile number"}
                  </label>
                  <input
                    id="two-factor-setup-contact"
                    type={otpMethod === "email" ? "email" : "tel"}
                    autoComplete={otpMethod === "email" ? "email" : "tel"}
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                    placeholder={
                      otpMethod === "email"
                        ? "name@example.com"
                        : "e.g. +91 98765 43210"
                    }
                    className="w-full rounded-xl border border-blue-100 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D5BFF] focus:ring-4 focus:ring-blue-100"
                  />
                </section>

                <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="two-factor-setup-code"
                      className="text-sm font-bold text-[#14226B]"
                    >
                      Verification code
                    </label>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                      Step 2
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <input
                      id="two-factor-setup-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit code"
                      disabled
                      className="min-w-0 rounded-xl border border-blue-100 bg-slate-50 px-3.5 py-3 text-sm text-slate-500"
                    />
                    <button
                      type="button"
                      disabled
                      title="OTP delivery is not connected yet"
                      className="rounded-xl border border-blue-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-400"
                    >
                      {otpMethod === "voice"
                        ? "Call with code"
                        : otpMethod === "email"
                          ? "Send email code"
                          : "Send SMS code"}
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    OTP delivery and verification are unavailable until the
                    selected service is connected.
                  </p>
                </section>

                <div className="flex justify-end gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setSetupOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled
                    className="rounded-xl bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 py-2.5 text-sm font-semibold text-white opacity-50"
                  >
                    Verify & enable
                  </button>
                </div>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
};

export default TwoFactorSettings;
