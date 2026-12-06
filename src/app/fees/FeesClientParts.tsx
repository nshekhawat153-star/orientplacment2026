"use client";

import React, { useState } from "react";
import { PkCheck, PkArrow } from "@/components/PageKit";
import { sendLeadToCrmDetailed, leadFailureMessage, isLeadEmail } from "@/lib/crm-lead";

/* Copy the recruiter questions to the clipboard. */
export function CopyQuestions({ questions }: { questions: string[] }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const text = "Questions to ask a legal recruiter\n" + questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      },
      () => undefined
    );
  };
  return (
    <button type="button" className={`fe-copy${copied ? " is-done" : ""}`} onClick={copy}>
      {copied ? (
        <>
          <PkCheck /> Copied
        </>
      ) : (
        `Copy the ${questions.length} questions`
      )}
    </button>
  );
}

/* Email me how our fee works. */
export function TermsEmail() {
  const [email, setEmail] = useState("");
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
      { form: "fee_terms_email", email, message: "Asked for the fee agreement by email", honeypot: honey },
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
        <h3>On its way.</h3>
        <p>
          How our fee works is going to <b>{email}</b>. Nothing to sign. Justin, the owner, is happy to talk your
          open position through.
        </p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <span className="pk-form-k">In writing</span>
      <h2 className="pk-form-h">Email me how our fee works</h2>
      <ul className="fe-bullets">
        <li>
          <PkCheck /> Fee, guarantee and payment terms on one page
        </li>
        <li>
          <PkCheck /> The recruiter questions, with Orion’s answers
        </li>
        <li>
          <PkCheck /> Ready to forward to a partner
        </li>
      </ul>
      <label className="pk-field">
        <span>Work email</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourfirm.com" autoComplete="email" />
      </label>
      <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honey} onChange={(e) => setHoney(e.target.value)} style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {problem && (
        <p role="alert" style={{ color: "#B42318", fontSize: 14, margin: "0 0 12px" }}>
          {problem}
        </p>
      )}
      <button type="submit" className="pk-btn is-primary fe-send" disabled={busy} aria-busy={busy}>
        {busy ? "Sending..." : "Request the fee agreement"} {!busy && <PkArrow />}
      </button>
      <p className="pk-form-fine">One email with the fee agreement. You are not added to a list.</p>
    </form>
  );
}
