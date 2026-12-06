"use client";

import React, { useState } from "react";
import { PkCheck, PkArrow } from "@/components/PageKit";
import { sendLeadToCrmDetailed, leadFailureMessage, isLeadEmail } from "@/lib/crm-lead";

/* Request the full profile for one candidate (work email + firm). */
export function RequestProfile({ headline }: { headline: string }) {
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [honey, setHoney] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!isLeadEmail(email)) {
      setProblem("Please enter a valid work email.");
      return;
    }
    setBusy(true);
    setProblem("");
    const res = await sendLeadToCrmDetailed(
      {
        form: "request_profile",
        email,
        company: firm,
        message: `Requested the full profile: ${headline}`,
        honeypot: honey,
      },
      { dedupe: false },
    );
    setBusy(false);
    if (res.status === "failed") setProblem(leadFailureMessage(res, "We couldn't send your request. Please try again."));
    else setSent(true);
  }

  if (sent) {
    return (
      <div className="pk-form-done" role="status">
        <span className="pk-form-done-ico" aria-hidden="true">
          <PkCheck size={28} />
        </span>
        <h3>Request received.</h3>
        <p>
          Jon will send the redacted resume to <b>{email}</b>, with no commitment. If you&apos;d like to go further, Justin, the owner, sends the
          fee agreement before any details, and the name and contact follow with the candidate&apos;s approval.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <span className="pk-form-k">Free · no commitment</span>
      <h2 className="pk-form-h">Get the full profile</h2>
      <p className="cp-form-sub">{headline}</p>
      <ul className="cp-bullets">
        <li>
          <PkCheck /> Redacted resume first, with no commitment
        </li>
        <li>
          <PkCheck /> Name shared after the fee agreement and the candidate’s approval
        </li>
        <li>
          <PkCheck /> No fee unless you hire
        </li>
      </ul>
      <div className="pk-fields">
        <label className="pk-field">
          <span>Work email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourfirm.com" autoComplete="email" />
        </label>
        <label className="pk-field">
          <span>
            Firm <em>optional</em>
          </span>
          <input type="text" value={firm} onChange={(e) => setFirm(e.target.value)} placeholder="Firm name" autoComplete="organization" />
        </label>
      </div>
      <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honey} onChange={(e) => setHoney(e.target.value)} style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {problem && (
        <p role="alert" style={{ color: "#B42318", fontSize: 14, margin: "0 0 12px" }}>
          {problem}
        </p>
      )}
      <button type="submit" className="pk-btn is-primary cp-send" disabled={busy} aria-busy={busy}>
        {busy ? "Sending..." : "Request the redacted resume"} {!busy && <PkArrow />}
      </button>
      <p className="pk-form-fine">The candidate’s current employer is never contacted.</p>
    </form>
  );
}
