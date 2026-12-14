"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import "./custom-search-modal.css";
import { OrionApiError, friendlyError, submitJob } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { GMark } from "@/components/icons";

export type CustomSearchTrigger = "resumes-viewed" | "paged" | "few-results";

interface CustomSearchModalProps {
  trigger: CustomSearchTrigger;
  /** The visitor's last search text ("" when they only browsed) */
  searchText: string;
  /** Known lead, used to prefill name, email and company */
  lead: { name: string; email: string; firm: string } | null;
  onClose: () => void;
  /** Called once after the request was accepted (used to stop auto-opening in this session) */
  onSent: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const REASSURE = ["No upfront fees", "You only pay if you hire", "Non-exclusive", "90-day replacement guarantee"];

export function CustomSearchModal({ trigger, searchText, lead, onClose, onSent }: CustomSearchModalProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const downOnBackdrop = useRef(false);
  const doneBtnRef = useRef<HTMLButtonElement>(null);

  const [want, setWant] = useState(searchText);
  const [name, setName] = useState(lead?.name ?? "");
  const [email, setEmail] = useState(lead?.email ?? "");
  const [company, setCompany] = useState(lead?.firm ?? "");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ first: string; email: string } | null>(null);

  // Focus in, lock page scroll, restore both on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // First empty required field, else the textarea
    const first = [textRef.current, nameRef.current, emailRef.current, companyRef.current].find(
      (el) => el && !el.value.trim(),
    );
    (first ?? textRef.current)?.focus();
    return () => {
      document.body.style.overflow = prev;
      if (opener && typeof opener.focus === "function" && document.contains(opener)) opener.focus();
    };
  }, []);

  // Esc and the Tab trap listen on the document, so they work in every state (the focused button can unmount or be disabled)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    if (want.replace(/\s/g, "").length < 20) return setError("Tell us a little more about the role.");
    if (!name.trim()) return setError("Please add your name.");
    if (!isLeadEmail(email)) return setError("Please add a valid work email (e.g. name@yourfirm.com).");
    if (!company.trim()) return setError("Please add your company name.");
    setError("");
    sendingRef.current = true;
    setSending(true);
    try {
      await submitJob({
        email: email.trim(),
        company: company.trim(),
        name: name.trim(),
        description: want.trim(),
        notes: `Source: find-candidates modal (${trigger})` + (searchText ? `\nSearch: ${searchText}` : ""),
        honeypot,
      });
      onSent();
      setDone({ first: name.trim().split(/\s+/)[0], email: email.trim() });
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
          <span className="cs-k cs-k-side">Custom search</span>
          <h2 id={titleId} className="cs-h2">
            Don&apos;t see your <em>ideal candidate</em> here?
          </h2>
          <p className="cs-sub">
            Tell us exactly what you&apos;re looking for, and we&apos;ll send you candidates who fit your role.
          </p>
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
                Back to candidates
              </button>
            </div>
          ) : (
            <form className="cs-form" onSubmit={submit} noValidate>
              <label className="cs-label" htmlFor="cs-want">
                What are you looking for?
              </label>
              <textarea
                id="cs-want"
                ref={textRef}
                className="cs-input cs-textarea"
                rows={4}
                maxLength={2000}
                value={want}
                onChange={(e) => {
                  setWant(e.target.value);
                  setError("");
                }}
                placeholder="Role, location, years of experience and anything specific: practice area, schools, certifications, systems."
                required
              />
              <div className="cs-row">
                <div>
                  <label className="cs-label" htmlFor="cs-name">
                    Full name
                  </label>
                  <input
                    id="cs-name"
                    ref={nameRef}
                    className="cs-input"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                    }}
                    required
                  />
                </div>
                <div>
                  <label className="cs-label" htmlFor="cs-company">
                    Company name
                  </label>
                  <input
                    id="cs-company"
                    ref={companyRef}
                    className="cs-input"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      setError("");
                    }}
                    required
                  />
                </div>
              </div>
              <label className="cs-label" htmlFor="cs-email">
                Work email
              </label>
              <input
                id="cs-email"
                ref={emailRef}
                className="cs-input"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
              />
              <input
                type="text"
                name="honeypot"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="cs-hp"
              />
              <p className="cs-error" role="alert" aria-live="assertive">
                {error}
              </p>
              <button type="submit" className="cs-btn" disabled={sending}>
                {sending ? "Sending…" : "Request a Candidate"}
              </button>
              <p className="cs-fine">No upfront fees. You only pay if you hire.</p>
              <p className="cs-alt">
                Prefer to share a job link or more detail? <Link href="/submit-job">Use the full custom search</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
