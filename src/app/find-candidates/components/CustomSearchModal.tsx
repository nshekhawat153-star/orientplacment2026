"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import "./custom-search-modal.css";
import { OrionApiError, friendlyError, submitJob, type JobSubmissionInput } from "@/lib/orion-api";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { detailsFromText, jobNotes, validateContact, validateJobDetails, type AboutRoleValues, type ContactValues, type JobDetailsValues } from "@/lib/job-prefill";
import { AboutRoleFields, ContactFields, FormMessage, Honeypot, JobDetailsFields, LockLine, StepActions, StepHead } from "@/components/JobSearchSteps";
import { GMark } from "@/components/icons";

export type CustomSearchTrigger = "resumes-viewed" | "paged" | "few-results" | "submit-job-cta";

interface CustomSearchModalProps {
  trigger: CustomSearchTrigger;
  /** The visitor's last search text ("" when they only browsed) */
  searchText: string;
  /** Known lead, used to prefill name, email and company */
  lead: { name: string; email: string; firm: string } | null;
  onClose: () => void;
  /** Called once after the request was accepted (used to stop auto-opening in this session) */
  onSent: () => void;
  /** Values to start from (the /submit-job pop-up passes what the visitor already typed in the hero form) */
  initial?: { details: JobDetailsValues; about: AboutRoleValues; contact: ContactValues };
  /** Left-panel and success-button text (defaults are the find-candidates ones) */
  copy?: { kicker: string; title: React.ReactNode; sub: string; doneButton: string };
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const REASSURE = ["No upfront fees", "You only pay if you hire", "Non-exclusive", "90-day replacement guarantee"];

const STEP_LABELS = ["Job details", "About the role", "Your details"] as const;
const STEP_HEADINGS = ["Tell us about the role", "Help us write the job description", "Where should we send candidates?"] as const;
const EMPTY_ABOUT: AboutRoleValues = { experience: "", mustHaves: "", start: "" };
const EMPTY_DETAILS: JobDetailsValues = { role: "", city: "", workplace: "", payLo: "", payHi: "" };

export function CustomSearchModal({ trigger, searchText, lead, onClose, onSent, initial, copy }: CustomSearchModalProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);
  const downOnBackdrop = useRef(false);
  const doneBtnRef = useRef<HTMLButtonElement>(null);
  const stepHead = useRef<HTMLHeadingElement>(null);
  const stepChanged = useRef(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  // Step 1 is prefilled from the visitor's search with the same parser /submit-job uses for pasted text
  const [details, setDetails] = useState<JobDetailsValues>(() => initial?.details ?? (searchText.trim() ? detailsFromText(searchText) : EMPTY_DETAILS));
  const [about, setAbout] = useState<AboutRoleValues>(initial?.about ?? EMPTY_ABOUT);
  const [contact, setContact] = useState<ContactValues>(
    initial?.contact ?? {
      name: lead?.name ?? "",
      email: lead?.email ?? "",
      phone: "",
      company: lead?.firm ?? "",
    },
  );
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ first: string; email: string } | null>(null);

  // Focus in, lock page scroll, restore both on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // First empty field of step 1 (the form is rendered by now), else the first field
    const empty = (id: string, v: string) => (v ? null : document.getElementById(id));
    const first =
      empty("cs-role", details.role) ?? empty("cs-city", details.city) ?? empty("cs-workplace", details.workplace) ?? empty("cs-lo", details.payLo) ?? empty("cs-hi", details.payHi) ?? document.getElementById("cs-role");
    first?.focus();
    return () => {
      document.body.style.overflow = prev;
      if (opener && typeof opener.focus === "function" && document.contains(opener)) opener.focus();
    };
    // Runs once on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On step change, focus the step heading (as /submit-job does)
  useEffect(() => {
    if (stepChanged.current) stepHead.current?.focus({ preventScroll: true });
  }, [step]);

  // Esc and the Tab trap listen on the document, so they work in every state (the focused button can unmount or be disabled)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // An open dropdown inside the form handles Escape itself (it calls preventDefault): only that list closes.
        if (e.defaultPrevented) return;
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !cardRef.current) return;
      const items = Array.from(cardRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      const active = document.activeElement;
      if (!cardRef.current.contains(active)) {
        e.preventDefault();
        firstEl.focus();
      } else if (e.shiftKey && active === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && active === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // When the form is replaced by the thank-you view, keep focus inside the dialog
  useEffect(() => {
    if (done) doneBtnRef.current?.focus();
  }, [done]);

  const goTo = (n: 1 | 2 | 3) => {
    stepChanged.current = true;
    setError("");
    setStep(n);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    if (step === 1) {
      const err = validateJobDetails(details);
      if (err) return setError(err);
      return goTo(2);
    }
    if (step === 2) return goTo(3);
    const err = validateContact(contact);
    if (err) return setError(err);
    setError("");
    sendingRef.current = true;
    setSending(true);
    try {
      const roleOpt = ROLE_OPTIONS.find((o) => o.value === details.role);
      const body: JobSubmissionInput = {
        email: contact.email.trim(),
        company: contact.company.trim(),
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        job_title: details.role,
        location: details.city,
        remote: details.workplace === "Remote" || details.city === "Remote (US)",
        description: searchText.trim() || undefined,
        experience: about.experience || undefined,
        notes: jobNotes(details.workplace, roleOpt?.hint, about, [
          trigger === "submit-job-cta" ? "Source: submit-job page pop-up" : `Source: find-candidates modal (${trigger})`,
          searchText.trim() ? `Search: ${searchText.trim()}` : "",
        ]),
        honeypot,
        salary_min: Number(details.payLo) || 0,
        salary_max: Number(details.payHi) || 0,
        salary_period: "year",
      };
      await submitJob(body);
      onSent();
      setDone({ first: contact.name.trim().split(/\s+/)[0], email: contact.email.trim() });
    } catch (err) {
      if (err instanceof OrionApiError && err.status === 400) setError("Please check the details and try again.");
      else if (err instanceof OrionApiError) setError(friendlyError(err, "form"));
      else if (err instanceof TypeError || (err instanceof DOMException && err.name === "AbortError"))
        setError("Couldn't send. Try again.");
      else setError(friendlyError(err, "form"));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <div
      className="cs-overlay"
      onMouseDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Close on a full click that started and ended on the backdrop (not when a text selection drag ends there)
        if (downOnBackdrop.current && e.target === e.currentTarget) onClose();
        downOnBackdrop.current = false;
      }}
    >
      <div ref={cardRef} className="cs-card" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="cs-close" aria-label="Close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <aside className="cs-side">
          <span className="cs-k cs-k-side">{copy?.kicker ?? "Custom search"}</span>
          <h2 id={titleId} className="cs-h2">
            {copy?.title ?? (
              <>
                Don&apos;t see your <em>ideal candidate</em>?
              </>
            )}
          </h2>
          <p className="cs-sub">{copy?.sub ?? "Tell us exactly what you're looking for, and we'll send you candidates who fit your role."}</p>
          <ul className="cs-points">
            {REASSURE.map((t) => (
              <li key={t}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="7.25" stroke="#93C5FD" strokeWidth="1.2" />
                  <path d="M4.8 8.2l2.2 2.2 4.2-4.6" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
          <p className="cs-rating">
            <GMark />
            <span>5.0 from 60 Google reviews</span>
          </p>
        </aside>

        <div className="cs-main">
          {done ? (
            <div className="cs-done" role="status">
              <span className="cs-done-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                  <path d="M6 13.5l5 5L20.5 8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3>We&apos;re on it.</h3>
              <p>
                Thanks, {done.first}. We&apos;ll look for candidates who match and reply to <b>{done.email}</b> with the ones who fit.
              </p>
              <button ref={doneBtnRef} type="button" className="cs-btn" onClick={onClose}>
                {copy?.doneButton ?? "Back to candidates"}
              </button>
            </div>
          ) : (
            <div className="sj-form cs-sj">
              <form onSubmit={submit} noValidate>
                <StepHead step={step} total={3} label={STEP_LABELS[step - 1]} heading={STEP_HEADINGS[step - 1]} headRef={stepHead} />
                <fieldset className="sj-lock" disabled={sending}>
                  <div className="sj-body">
                    {step === 1 ? (
                      <JobDetailsFields
                        idPrefix="cs"
                        values={details}
                        onChange={(patch) => {
                          setDetails((d) => ({ ...d, ...patch }));
                          setError("");
                        }}
                      />
                    ) : step === 2 ? (
                      <AboutRoleFields idPrefix="cs" values={about} onChange={(patch) => setAbout((a) => ({ ...a, ...patch }))} />
                    ) : (
                      <ContactFields
                        idPrefix="cs"
                        values={contact}
                        onChange={(patch) => {
                          setContact((c) => ({ ...c, ...patch }));
                          setError("");
                        }}
                      />
                    )}
                    <Honeypot value={honeypot} onChange={setHoneypot} />
                    <FormMessage text={error} />
                  </div>
                  <div className="sj-foot">
                    {step === 1 ? (
                      <div className="sj-actions-1" key="foot1">
                        <button type="submit" className="sj-next">
                          <span>Continue</span>
                          <span aria-hidden="true" style={{ fontSize: 18 }}>→</span>
                        </button>
                      </div>
                    ) : (
                      <StepActions
                        key={`foot${step}`}
                        onBack={() => goTo(step === 3 ? 2 : 1)}
                        label={step === 2 ? "Continue" : sending ? "Sending…" : "Get my candidates"}
                        busy={sending}
                        arrowSize={15}
                      />
                    )}
                    {step === 3 && <LockLine />}
                  </div>
                </fieldset>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
