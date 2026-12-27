"use client";

// Form pieces shared by /submit-job (job details, about the role, contact) and the find-candidates "Custom search" modal.
// Markup and classes are the /submit-job form's, so both places look and behave the same.
import React from "react";
import "./page-kit.css";
import "@/app/submit-job/submit-job.css";
import { SearchSelect } from "@/components/SearchSelect";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { ROLE_SELECT_OPTIONS, WORKPLACE, EXPERIENCE_OPTIONS, START_OPTIONS, formatDollars, type AboutRoleValues, type ContactValues, type JobDetailsValues } from "@/lib/job-prefill";

const WORKPLACE_OPTIONS = WORKPLACE.map((w) => ({ value: w, label: w }));
const EXPERIENCE_SELECT = EXPERIENCE_OPTIONS.map((o) => ({ value: o, label: o }));
const START_SELECT = START_OPTIONS.map((o) => ({ value: o, label: o }));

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

/** Job title, location, work mode and yearly base salary (full dollars). */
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
          className="sj-nohint"
          required
        />
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-workplace`}>Work mode</label>
        <SearchSelect
          id={`${idPrefix}-workplace`}
          options={WORKPLACE_OPTIONS}
          value={workplace}
          onChange={(v) => onChange({ workplace: v })}
          placeholder="Choose work mode"
          searchable={false}
          required
        />
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-lo`}>Yearly base salary</label>
        <div className="sj-payrow">
          <div className="sj-money">
            <i aria-hidden="true">$</i>
            <input
              id={`${idPrefix}-lo`}
              inputMode="numeric"
              autoComplete="off"
              placeholder="90,000"
              aria-label="Yearly base salary, from, in dollars"
              value={formatDollars(payLo)}
              onChange={(e) => onChange({ payLo: e.target.value.replace(/\D/g, "").slice(0, 7) })}
            />
          </div>
          <span aria-hidden="true">to</span>
          <div className="sj-money">
            <i aria-hidden="true">$</i>
            <input
              id={`${idPrefix}-hi`}
              inputMode="numeric"
              autoComplete="off"
              placeholder="120,000"
              aria-label="Yearly base salary, to, in dollars"
              value={formatDollars(payHi)}
              onChange={(e) => onChange({ payHi: e.target.value.replace(/\D/g, "").slice(0, 7) })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Years of experience, must-haves and start timeline: one field per row, no required stars. */
export function AboutRoleFields({
  idPrefix,
  values,
  onChange,
}: {
  idPrefix: string;
  values: AboutRoleValues;
  onChange: (patch: Partial<AboutRoleValues>) => void;
}) {
  const { experience, mustHaves, start } = values;
  return (
    <div className="sj-fields-opt" key="step2">
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-exp`}>Years of experience</label>
        <SearchSelect
          id={`${idPrefix}-exp`}
          options={EXPERIENCE_SELECT}
          value={experience}
          onChange={(v) => onChange({ experience: v })}
          placeholder="Choose a range"
          searchable={false}
        />
      </div>
      <div className="pk-field">
        <label htmlFor={`${idPrefix}-start`}>When should they start?</label>
        <SearchSelect
          id={`${idPrefix}-start`}
          options={START_SELECT}
          value={start}
          onChange={(v) => onChange({ start: v })}
          placeholder="Choose a timeline"
          searchable={false}
        />
      </div>
      <div className="pk-field sj-grow">
        <label htmlFor={`${idPrefix}-must`}>Must-haves</label>
        <textarea
          id={`${idPrefix}-must`}
          rows={6}
          maxLength={600}
          value={mustHaves}
          onChange={(e) => onChange({ mustHaves: e.target.value })}
          placeholder="Licenses, bar admission, certifications, software, practice area"
        />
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
