"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { TextField } from "./Fields";
import { validateContact, type Contact } from "./validate";
import { submitLead, type LeadOutcome, type LeadPayload } from "./submitLead";
import { sendLeadToCrm } from "@/lib/crm-lead";

/** CRM form name per tool. "firms" (best-law-firms) is not an employer lead, so it is not sent. Salary is sent for the firm audience only. */
function crmFormFor(kind: LeadPayload["kind"], details: Record<string, string | number>): string | null {
  if (kind === "salary") return details.audience === "firm" ? "salary_guide" : null;
  if (kind === "kit") return "hiring_kit";
  if (kind === "kit-request") return "hiring_kit_request";
  if (kind === "post") return "where_to_post";
  if (kind === "hire-from") return "where_to_hire";
  return null;
}

type Details = Record<string, string | number | undefined>;

type Props = {
  kind: LeadPayload["kind"];
  label: string; // accessible name of the form
  submitLabel: string;
  emailLabel?: string;
  showFirm?: boolean;
  doneMessage: string; // announced (aria-live) after a successful submit
  /** Errors for the tool's own fields, keyed by field name. Empty object when everything is fine. */
  validate: () => Record<string, string>;
  getDetails: () => Details;
  onDone: (contact: Contact, outcome: LeadOutcome) => void;
  children: (api: { errors: Record<string, string>; clear: (key: string) => void }) => ReactNode;
};

/**
 * Shared form shell: the tool's own fields (children), then Name, Email and optional Firm, a hidden honeypot,
 * the consent line and a submit button with a spinner. It validates, posts to /api/lead and calls onDone so the
 * tool can show its result. The result is shown even when the API is unavailable (see submitLead).
 */
export function LeadForm({ kind, label, submitLabel, emailLabel = "Work email", showFirm = true, doneMessage, validate, getDetails, onDone, children }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef<number | null>(null);
  const [contact, setContact] = useState<Contact>({ name: "", email: "", firm: "" });
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const statusId = useId();

  // The clock starts when the form is on screen, not when the server rendered it.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const clear = (key: string) => setErrors((e) => (key in e ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== key)) : e));
  const setField = (key: keyof Contact) => (v: string) => {
    setContact((c) => ({ ...c, [key]: v }));
    clear(key);
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (busy) return;
    const found = { ...validate(), ...validateContact(contact, { emailLabel, showFirm }) };
    setErrors(found);
    setProblem("");
    if (Object.keys(found).length > 0) {
      const n = Object.keys(found).length;
      setStatus("");
      setProblem(`Please fix ${n === 1 ? "the field" : `${n} fields`} marked below.`);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset.has-error input')?.focus());
      return;
    }
    setBusy(true);
    setStatus("Sending...");
    const details: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(getDetails())) if (v !== undefined && v !== "") details[k] = v;
    const outcome = await submitLead({
      kind,
      name: contact.name.trim(),
      email: contact.email.trim(),
      firm: showFirm ? contact.firm.trim() : undefined,
      details,
      website: honey,
      startedAt: startedAt.current ?? Date.now(),
    });
    setBusy(false);
    if (outcome.status === "rejected") {
      setStatus("");
      setProblem(outcome.message);
      return;
    }
    // CRM copy: fire and forget, never changes what the visitor sees.
    const crmForm = crmFormFor(kind, details);
    if (crmForm) {
      const role = String(details.role ?? details.roleText ?? details.roleType ?? "");
      const summary = Object.entries(details)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; ");
      void sendLeadToCrm({
        form: crmForm,
        email: contact.email,
        company: contact.firm,
        name: contact.name,
        role_needed: role || undefined,
        message: summary || undefined,
        honeypot: honey,
      });
    }
    setStatus(doneMessage);
    onDone({ name: contact.name.trim(), email: contact.email.trim(), firm: contact.firm.trim() }, outcome);
  }

  return (
    <form ref={formRef} className="lt-form" onSubmit={onSubmit} noValidate aria-label={label}>
      <div className="lt-grid">
        {children({ errors, clear })}
        <TextField name="name" label="Name" value={contact.name} onChange={setField("name")} autoComplete="name" error={errors.name} />
        <TextField name="email" label={emailLabel} value={contact.email} onChange={setField("email")} type="email" autoComplete="email" inputMode="email" maxLength={254} error={errors.email} />
        {showFirm && <TextField name="firm" label="Firm" optional wide value={contact.firm} onChange={setField("firm")} autoComplete="organization" error={errors.firm} />}
      </div>

      {/* Honeypot: people never see or reach this field, bots tend to fill it. */}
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
      <button type="submit" className="rs-btn lt-submit" disabled={busy} aria-busy={busy} aria-describedby={statusId}>
        {busy && <span className="lt-spin" aria-hidden="true" />}
        {busy ? "Sending..." : submitLabel}
      </button>
      <p className="lt-consent">We&apos;ll use your details to send your results and follow up. No spam.</p>
      <p className="lt-sr" id={statusId} role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
