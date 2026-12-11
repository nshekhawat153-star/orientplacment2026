"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import "./fc-modals.css";
import type { CandidateSummary } from "./candidateSummary";

interface WorkEmailGateModalProps {
  candidate: CandidateSummary;
  onClose: () => void;
  onSuccess: (lead: { email: string; firm: string; guessName: string }) => void;
}

export function WorkEmailGateModal({ candidate, onClose, onSuccess }: WorkEmailGateModalProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [firm, setFirm] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [token, setToken] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  // Escape closes, page behind does not scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleEmailChange = (val: string) => {
    setEmail(val);
    setError("");
  };

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (step === 2) codeRef.current?.focus();
  }, [step]);

  // Requests a code. Returns true when the code was sent.
  const requestCode = async (): Promise<boolean> => {
    setSending(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), firm: firm.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.token) {
        setToken(data.token);
        setCooldown(30);
        return true;
      }
      const msg =
        res.status === 429
          ? (data.retryAfter ?? 30) > 90
            ? `Please wait about ${Math.ceil((data.retryAfter as number) / 60)} minutes before asking for another code.`
            : `Please wait ${data.retryAfter ?? 30} seconds before asking for another code.`
          : res.status === 400 && data.message
            ? data.message
            : "We couldn't send the code. Please try again.";
      if (step === 2) setCodeError(msg);
      else setError(msg);
      if (res.status === 429 && typeof data.retryAfter === "number" && data.retryAfter <= 60) {
        setCooldown(data.retryAfter);
      }
      return false;
    } catch {
      const msg = "We couldn't send the code. Please try again.";
      if (step === 2) setCodeError(msg);
      else setError(msg);
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setError("Please enter a work email like name@yourfirm.com");
      return;
    }
    setError("");
    if (await requestCode()) {
      setCode("");
      setCodeError("");
      setStep(2);
    }
  };

  const submitCode = useCallback(
    async (value: string) => {
      if (verifying || !/^\d{6}$/.test(value)) return;
      setVerifying(true);
      setCodeError("");
      try {
        const res = await fetch("/api/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            code: value,
            token,
            name: name.trim(),
            firm: firm.trim(),
            candidateId: candidate.id,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          onSuccess({ email: email.trim(), firm: firm.trim(), guessName: name.trim() });
          return;
        }
        setCodeError(
          res.status === 502 || res.status === 500
            ? "We couldn't verify that just now. Please try again."
            : data.message || "That code doesn't look right. Please check and try again."
        );
        setCode("");
      } catch {
        setCodeError("We couldn't verify that just now. Please try again.");
      } finally {
        setVerifying(false);
      }
    },
    [verifying, email, token, name, firm, candidate.id, onSuccess]
  );

  const handleCodeChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    setCodeError("");
    if (digits.length === 6) void submitCode(digits);
  };

  const handleResend = async () => {
    if (cooldown > 0 || sending) return;
    setCodeError("");
    if (await requestCode()) setCode("");
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) {
      setCodeError("Please enter the 6-digit code.");
      return;
    }
    void submitCode(code);
  };

  const backToStep1 = () => {
    setStep(1);
    setCode("");
    setCodeError("");
    setToken("");
  };

  return (
    <div className="fm-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="gate-modal-title">
      <div className="fm-card fm-gate" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fm-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <aside className="fm-side">
          <span className="fm-side-k">The candidate</span>
          <p className="fm-side-title">{candidate.headline}</p>
          {candidate.pay && (
            <p className="fm-side-pay">
              ${candidate.pay[0]}k–${candidate.pay[1]}k<small>base</small>
            </p>
          )}
          <div className="fm-side-chips">
            {candidate.years != null && <span>{candidate.years} years</span>}
            <span>{candidate.area}</span>
          </div>
          <figure className="fm-quote">
            <span aria-hidden="true">★★★★★</span>
            <blockquote>“Jon did an amazing job finding me a perfect candidate for my company.”</blockquote>
            <figcaption>Brett Zimmerman · Google review</figcaption>
          </figure>
        </aside>

        <div className="fm-main">
          {step === 1 ? (
            <>
              <h2 id="gate-modal-title" className="fm-h2">
                Get the <em>full resume.</em>
              </h2>
              <p className="fm-sub-lead">Tell us who you are and we&apos;ll email a 6-digit code to unlock this candidate&apos;s redacted resume.</p>
              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="fc-gate-name" className="fm-label">
                  Name
                </label>
                <input
                  id="fc-gate-name"
                  className="fm-input"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
                <label htmlFor="fc-gate-email" className="fm-label">
                  Work email
                </label>
                <input
                  id="fc-gate-email"
                  className={`fm-input${error ? " is-error" : ""}`}
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@yourfirm.com"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                />
                {error && (
                  <p className="fm-msg is-error" role="alert">
                    {error}
                  </p>
                )}
                <label htmlFor="fc-gate-firm" className="fm-label">
                  Firm
                </label>
                <input
                  id="fc-gate-firm"
                  className="fm-input"
                  type="text"
                  required
                  autoComplete="organization"
                  placeholder="Your firm's name"
                  value={firm}
                  onChange={(e) => setFirm(e.target.value)}
                />
                <button type="submit" className="fm-btn fc-card-cta-btn" disabled={sending}>
                  {sending ? "Sending your code…" : "Send the code"}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 id="gate-modal-title" className="fm-h2">
                Check your <em>email.</em>
              </h2>
              <p className="fm-fine">
                We sent a 6-digit code to <b>{email.trim()}</b>.
              </p>

              <form onSubmit={handleCodeSubmit} noValidate>
                <label htmlFor="fc-gate-code" className="fm-label">
                  6-digit code
                </label>
                <input
                  id="fc-gate-code"
                  ref={codeRef}
                  className={`fm-input${codeError ? " is-error" : ""}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  disabled={verifying}
                />
                {codeError && (
                  <p className="fm-msg is-error" role="alert">
                    {codeError}
                  </p>
                )}
                <button type="submit" className="fm-btn fc-card-cta-btn" disabled={verifying}>
                  {verifying ? "Checking…" : "Show the full resume"}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
                </button>
                <p className="fm-fine">
                  <button type="button" className="fm-link" onClick={handleResend} disabled={cooldown > 0 || sending}>
                    {sending ? "Sending…" : cooldown > 0 ? `Resend code (${cooldown}s)` : "Resend code"}
                  </button>
                  {" · "}
                  <button type="button" className="fm-link" onClick={backToStep1}>
                    Use a different email
                  </button>
                </p>
              </form>
            </>
          )}
          <p className="fm-fine">
            No fee agreement needed to read resumes. 
          </p>
        </div>
      </div>
    </div>
  );
}
