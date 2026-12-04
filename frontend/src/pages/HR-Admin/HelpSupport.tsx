
import React, { useState } from "react";
import {
  Headphones,
  BookOpen,
  MessageCircle,
  Mail,
  Phone,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

const HelpSupport: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      question: "How can I add a new employee?",
      answer:
        "Open Employee Management from the sidebar and use the Add Employee option to enter employee details.",
    },
    {
      question: "How can I manage employee leave requests?",
      answer:
        "Open Leave Management to review pending requests and view leave history.",
    },
    {
      question: "Where can I update organization details?",
      answer:
        "Open Settings and use the Organization Details section to update company information.",
    },
    {
      question: "How can I export employee data?",
      answer:
        "Open Settings and find the Data Management section to access the available export option.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-page-banner">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Headphones className="text-blue-600" size={27} />
          Help & Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Find answers and get assistance with your HRMS.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <a
          href="mailto:support@example.com"
          className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 transition hover:bg-slate-50"
        >
          <div className="rounded-lg bg-blue-50 p-3">
            <Mail className="text-blue-600" size={21} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Email Support
            </p>
            <p className="text-xs text-slate-500">
              Contact our support team
            </p>
          </div>
          <ExternalLink className="ml-auto text-slate-400" size={15} />
        </a>

        <a
          href="tel:+910000000000"
          className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 transition hover:bg-slate-50"
        >
          <div className="rounded-lg bg-green-50 p-3">
            <Phone className="text-green-600" size={21} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Phone Support
            </p>
            <p className="text-xs text-slate-500">
              Call our support team
            </p>
          </div>
          <ExternalLink className="ml-auto text-slate-400" size={15} />
        </a>
      </div>

      <div className="mb-3 flex items-center gap-2">
        <BookOpen className="text-blue-600" size={19} />
        <h3 className="text-sm font-bold text-slate-800">
          Frequently Asked Questions
        </h3>
      </div>

      <div className="space-y-2">
        {faqs.map((faq, index) => (
          <div
            key={faq.question}
            className="overflow-hidden rounded-lg border border-slate-200"
          >
            <button
              type="button"
              onClick={() =>
                setOpenFaq(openFaq === index ? null : index)
              }
              className="flex w-full items-center justify-between gap-3 p-4 text-left"
            >
              <span className="text-sm font-medium text-slate-700">
                {faq.question}
              </span>
              <ChevronDown
                size={17}
                className={`shrink-0 text-slate-500 transition ${
                  openFaq === index ? "rotate-180" : ""
                }`}
              />
            </button>

            {openFaq === index && (
              <div className="border-t border-slate-100 px-4 py-3 text-xs leading-5 text-slate-500">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-lg bg-blue-50 p-4">
        <MessageCircle className="mt-0.5 text-blue-600" size={20} />
        <div>
          <p className="text-sm font-semibold text-blue-800">
            Need more help?
          </p>
          <p className="mt-1 text-xs text-blue-700">
            Contact your system administrator for assistance with account
            access and HRMS configuration.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};

export default HelpSupport;
