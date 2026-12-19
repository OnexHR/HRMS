import React from "react";
import { useNavigate } from "react-router-dom";
import illustration from "../assets/404ErrorIllustration.png";
import "./NotFound.css";

const SUPPORT_EMAIL = "support@onexhr.example";

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const HeadsetIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
    <rect x="3" y="13" width="4" height="6" rx="1.5" />
    <rect x="17" y="13" width="4" height="6" rx="1.5" />
    <path d="M19 19c0 1.7-1.8 3-4 3h-2" />
    <path d="m9.5 15.5 2 2 3-3" />
  </svg>
);

const MailIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7 8.5 6.5L20.5 7" />
  </svg>
);

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <main className="nf-page">
      <span className="nf-dots nf-dots--left" aria-hidden="true" />
      <span className="nf-dots nf-dots--right" aria-hidden="true" />

      <section className="nf-content">
        <img
          src={illustration}
          alt="Confused robot holding a map between the numbers 4 and 4"
          className="nf-illustration"
        />

        <h1 className="nf-title">
          Page <span className="nf-title__accent">Not Found</span>
        </h1>

        <p className="nf-text">
          The page you are looking for might have been removed,
          <br className="nf-br" /> had its name changed, or is temporarily unavailable.
        </p>

        <div className="nf-actions">
          <button
            type="button"
            className="nf-btn nf-btn--primary"
            onClick={() => navigate("/")}
          >
            <HomeIcon />
            <span>Go to Home</span>
          </button>

          <button
            type="button"
            className="nf-btn nf-btn--outline"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon />
            <span>Go Back</span>
          </button>
        </div>
      </section>

      <aside className="nf-help">
        <div className="nf-help__left">
          <span className="nf-help__icon">
            <HeadsetIcon />
          </span>
          <div className="nf-help__text">
            <strong>Need help?</strong>
            <span>Contact support if you believe this is an error.</span>
          </div>
        </div>

        <a className="nf-help__mail" href={`mailto:${SUPPORT_EMAIL}`}>
          <MailIcon />
          <span>{SUPPORT_EMAIL}</span>
        </a>
      </aside>
    </main>
  );
};

export default NotFound;