"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isLeadEmail, leadFailureMessage, sendLeadToCrmDetailed } from "@/lib/crm-lead";

const INDUSTRY_OPTIONS = ["Legal", "Finance and accounting", "Executive", "Other"];

/** The last card in the library grid: "Request a resource". The button opens a small popup that posts the request to the CRM. */
export function ResourceRequestCard({ candidate }: { candidate: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rh-card rh-request">
      <div className="rh-body">
        <span className="rh-req-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <h3>Need something we don&apos;t have yet?</h3>
        <p>{candidate ? "Tell us what would help with your next move, and we'll be in touch." : "Tell us what would help with your next hire, and we'll be in touch."}</p>
        <button type="button" className="rh-get is-outline-dark" onClick={() => setOpen(true)} aria-haspopup="dialog">
          Request a resource
        </button>
      </div>
      {open && createPortal(<RequestModal candidate={candidate} onClose={() => setOpen(false)} />, document.body)}
    </li>
  );
}

function RequestModal({ candidate, onClose }: { candidate: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [industry, setIndustry] = useState("");
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    opener.current = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("input, textarea, select, button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([type=hidden]):not([tabindex="-1"]), select, textarea')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const er: Record<string, string> = {};
    if (!isLeadEmail(email)) er.email = candidate ? "Please enter a valid email." : "Please enter a valid work email.";
    if (!text.trim()) er.text = "Please tell us what would help.";
    if (!industry) er.industry = "Please choose an industry.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setProblem("");
    const res = await sendLeadToCrmDetailed(
      { form: candidate ? "resource_request_candidate" : "resource_request", email, message: `${industry}: ${text.trim()}`, honeypot: honey },
      { dedupe: false },
    );
    setBusy(false);
    if (res.status === "failed") setProblem(leadFailureMessage(res, "We couldn't send your request. Please try again."));
    else setSent(true);
  }

  const field = (k: string) => `lt-field is-wide${errors[k] ? " has-error" : ""}`;
  return (
    <div className="rm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rm-box" role="dialog" aria-modal="true" aria-labelledby="rq-title" ref={box}>
        <button type="button" className="rm-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className="rm-head">
          <p className="rm-kicker">Resource request</p>
          <h2 className="rm-title" id="rq-title">
            Request a resource
          </h2>
          <p className="rm-lead">{candidate ? "Tell us what would help with your next move, and we'll be in touch." : "Tell us what would help with your next hire, and we'll be in touch."}</p>
        </div>
        {sent ? (
          <div className="rr-sent" role="status" aria-live="polite">
            <p className="rr-sent-p">Thanks. We&apos;ve got your request and we&apos;ll be in touch.</p>
            <div className="rr-sent-actions">
              <button type="button" className="rh-get" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form className="rr rq-form" onSubmit={submit} noValidate>
            <div className="lt-grid">
              <div className={field("email")}>
                <label className="lt-label" htmlFor="rq-email">
                  {candidate ? "Email" : "Work email"}
                </label>
                <input id="rq-email" className="lt-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" maxLength={254} aria-required="true" aria-invalid={errors.email ? true : undefined} />
                {errors.email && <p className="lt-error">{errors.email}</p>}
              </div>
              <div className={field("text")}>
                <label className="lt-label" htmlFor="rq-text">
                  What would help?
                </label>
                <textarea id="rq-text" className="lt-input rq-text" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} aria-required="true" aria-invalid={errors.text ? true : undefined} />
                {errors.text && <p className="lt-error">{errors.text}</p>}
              </div>
              <div className={field("industry")}>
                <label className="lt-label" htmlFor="rq-industry">
                  Industry
                </label>
                <select id="rq-industry" className="lt-input lt-select" value={industry} onChange={(e) => setIndustry(e.target.value)} aria-required="true" aria-invalid={errors.industry ? true : undefined}>
                  <option value="">Choose one</option>
                  {INDUSTRY_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                {errors.industry && <p className="lt-error">{errors.industry}</p>}
              </div>
            </div>
            <div className="lt-hp" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
              </label>
            </div>
            {problem && (
              <p className="lt-problem" role="alert">
                {problem}
              </p>
            )}
            <button type="submit" className="rs-btn lt-submit" disabled={busy} aria-busy={busy}>
              {busy ? "Sending..." : "Send request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
