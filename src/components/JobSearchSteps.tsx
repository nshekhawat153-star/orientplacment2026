"use client";

// Form pieces shared by /submit-job (steps 2 and 3) and the find-candidates "Custom search" modal.
// Markup and classes are the /submit-job form's, so both places look and behave the same.
import React from "react";
import "./page-kit.css";
import "@/app/submit-job/submit-job.css";
import { SearchSelect } from "@/components/SearchSelect";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { ROLE_SELECT_OPTIONS, WORKPLACE, type ContactValues, type JobDetailsValues } from "@/lib/job-prefill";

/** Heading plus "Step N of M: label" row and progress bar. */
export function StepHead({
  step,
  total,
  label,
  heading,
  headRef,
}: {
  step: number;
  total: number;
  label: string;
  heading: string;
  headRef?: React.Ref<HTMLHeadingElement>;
}) {
  const pct = `${Math.round((step / total) * 100)}%`;
  return (
    <>
      <h2 className="pk-form-h" tabIndex={-1} ref={headRef} key={`h${step}`}>
        {heading}
      </h2>
      <div className="sj-step">
        <div className="sj-step-row">
          <span>
            Step {step} of {total}: {label}
          </span>
          <span className="sj-step-pct">{pct}</span>
        </div>
        <div className="sj-bar" aria-hidden="true">
          <i style={{ width: pct }} />
        </div>
      </div>
    </>
  );
}

/** Job title, location, workplace type and pay range. */
export function JobDetailsFields({
  idPrefix,
  values,
  onChange,
}: {
  idPrefix: string;
  values: JobDetailsValues;
  onChange: (patch: Partial<JobDetailsValues>) => void;
}) {
  const { role, city, workplace, payLo, payHi } = values;
  return (
    <div className="sj-fields sj-fields-2" key="step2">
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-role`}>Job title</label>
        <SearchSelect
          id={`${idPrefix}-role`}
          options={ROLE_SELECT_OPTIONS}
          value={role}
          onChange={(v) => onChange({ role: v })}
          placeholder="Choose a job title"
          searchPlaceholder="Search job titles"
          required
        />
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-city`}>Location</label>
        <SearchSelect
          id={`${idPrefix}-city`}
          options={US_CITY_OPTIONS}
          value={city}
          onChange={(v) => onChange({ city: v })}
          placeholder="Choose a city"
          searchPlaceholder="Search US cities"
          required
        />
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-workplace`}>Workplace type</label>
        <select
          id={`${idPrefix}-workplace`}
          className={workplace ? "" : "is-placeholder"}
          value={workplace}
          onChange={(e) => onChange({ workplace: e.target.value })}
          required
        >
          <option value="">Choose workplace type</option>
          {WORKPLACE.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-lo`}>Pay range ($k a year)</label>
        <div className="sj-payrow">
          <input
            id={`${idPrefix}-lo`}
            inputMode="numeric"
            placeholder="From"
            aria-label="Pay from, in thousands of dollars a year"
            value={payLo}
            onChange={(e) => onChange({ payLo: e.target.value.replace(/\D/g, "") })}
          />
          <span aria-hidden="true">–</span>
          <input
            id={`${idPrefix}-hi`}
            inputMode="numeric"
            placeholder="To"
            aria-label="Pay to, in thousands of dollars a year"
            value={payHi}
            onChange={(e) => onChange({ payHi: e.target.value.replace(/\D/g, "") })}
          />
        </div>
      </div>
    </div>
  );
}

/** Full name, work email, phone number and company name. */
export function ContactFields({
  idPrefix,
  values,
  onChange,
}: {
  idPrefix: string;
  values: ContactValues;
  onChange: (patch: Partial<ContactValues>) => void;
}) {
  return (
    <div className="sj-step3" key="step3">
      <div className="sj-fields sj-fields-3">
        <div className="pk-field">
          <label htmlFor={`${idPrefix}-name`}>Full name</label>
          <input id={`${idPrefix}-name`} type="text" value={values.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="Full name" autoComplete="name" />
        </div>
        <div className="pk-field">
          <label htmlFor={`${idPrefix}-email`}>Work email</label>
          <input id={`${idPrefix}-email`} type="email" value={values.email} onChange={(e) => onChange({ email: e.target.value })} placeholder="you@yourcompany.com" autoComplete="email" />
        </div>
        <div className="pk-field">
          <label htmlFor={`${idPrefix}-phone`}>Phone number</label>
          <input id={`${idPrefix}-phone`} type="tel" value={values.phone} onChange={(e) => onChange({ phone: e.target.value })} placeholder="e.g. (305) 555-0123" autoComplete="tel" />
        </div>
        <div className="pk-field">
          <label htmlFor={`${idPrefix}-company`}>Company name</label>
          <input
            id={`${idPrefix}-company`}
            type="text"
            value={values.company}
            onChange={(e) => onChange({ company: e.target.value })}
            placeholder="Company name"
            autoComplete="organization"
          />
        </div>
      </div>
    </div>
  );
}

export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      name="honeypot"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
    />
  );
}

export function FormMessage({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="sj-msg" role="alert">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

/** Back plus the main button (steps after the first). */
export function StepActions({ onBack, label, busy, arrowSize }: { onBack: () => void; label: string; busy: boolean; arrowSize: number }) {
  return (
    <div className="sj-actions">
      <button type="button" className="sj-back" onClick={onBack}>
        ← Back
      </button>
      <button type="submit" className="sj-next" disabled={busy} aria-busy={busy}>
        <span>{label}</span>
        {!busy && (
          <span aria-hidden="true" style={{ fontSize: arrowSize }}>
            →
          </span>
        )}
      </button>
    </div>
  );
}

export function LockLine() {
  return (
    <p className="pk-form-fine sj-reassure">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
      <span>No upfront fees. You only pay if you hire.</span>
    </p>
  );
}
