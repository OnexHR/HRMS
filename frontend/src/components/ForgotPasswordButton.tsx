import { useEffect, useState } from "react";
import { KeyRound, X } from "lucide-react";

type Theme = "employee" | "manager" | "hrAdmin" | "orgAdmin" | "platformAdmin";

const THEME_STYLES: Record<Theme, { button: string; header: string; panel: string }> = {
  employee: {
    button: "from-[#0B1F4D] to-[#1D5BFF] shadow-blue-900/20",
    header: "from-[#0B1F4D] to-[#1D5BFF]",
    panel: "border-blue-100 bg-white text-[#14226B]",
  },
  manager: {
    button: "from-[#0B1F4D] via-[#123A85] to-[#1D4ED8] shadow-blue-900/20",
    header: "from-[#0B1F4D] via-[#123A85] to-[#1D4ED8]",
    panel: "border-blue-100 bg-white text-[#14226B]",
  },
  hrAdmin: {
    button: "from-[#0B1F4D] via-[#123A85] to-[#1D4ED8] shadow-blue-900/20",
    header: "from-[#0B1F4D] via-[#123A85] to-[#1D4ED8]",
    panel: "border-blue-100 bg-white text-[#14226B]",
  },
  orgAdmin: {
    button: "from-[#0B1F4D] via-[#123A85] to-[#1D5BFF] shadow-blue-900/20",
    header: "from-[#0B1F4D] via-[#123A85] to-[#1D5BFF]",
    panel: "border-blue-100 bg-white text-[#14226B]",
  },
  platformAdmin: {
    button: "from-[#49382C] via-[#35291F] to-[#241D18] shadow-black/25",
    header: "from-[#773719] via-[#A94C25] to-[#CC4B18]",
    panel: "border-[#684733] bg-[#211d1a] text-[#f0e5dc]",
  },
};

export default function ForgotPasswordButton({ theme }: { theme: Theme }) {
  const [isOpen, setIsOpen] = useState(false);
  const colors = THEME_STYLES[theme];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{ fontWeight: 700, letterSpacing: "0.01em" }}
        className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/40 bg-gradient-to-r ${colors.button} px-4 py-2 text-sm font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200/70`}
      >
        <KeyRound size={15} aria-hidden="true" />
        Forgot Password?
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            className={`w-full max-w-md overflow-hidden rounded-2xl border shadow-[0_24px_70px_rgba(15,23,42,.35)] ${colors.panel}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-password-title"
          >
            <header className={`flex items-center justify-between gap-4 bg-gradient-to-r ${colors.header} px-5 py-4 text-white`}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/25 bg-white/10">
                  <KeyRound size={19} aria-hidden="true" />
                </span>
                <h2 id="forgot-password-title" className="text-base font-extrabold">Forgot Password?</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close forgot password message"
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/20 bg-white/10 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X size={17} />
              </button>
            </header>
            <div className="p-5">
              <p className={theme === "platformAdmin" ? "text-sm leading-6 text-[#c9b8aa]" : "text-sm leading-6 text-slate-600"}>
                Password recovery is not connected in this panel yet. No reset email has been sent. Contact your platform support team to recover your account.
              </p>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className={`inline-flex min-h-10 items-center justify-center rounded-xl bg-gradient-to-r ${colors.button} px-5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200/70`}
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
