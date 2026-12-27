"use client";
// Pieces shared by the two-step forms (where-to pages, salary guide, hiring kit). Moved out of HiringPlanForm.tsx unchanged.
import { useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** 7 to 20 digits after removing spaces, dashes, dots, parentheses and a leading +. */
export function phoneOk(v: string): boolean {
  const digits = v.trim().replace(/[\s\-.()]/g, "").replace(/^\+/, "");
  return /^\d{7,20}$/.test(digits);
}

export function parseCity(city: string): string | null {
  const m = /, ([A-Z]{2})$/.exec(city);
  return m ? m[1] : null;
}

export function Field({ label, error, id, group, wide, children }: { label: string; error?: string; id: string; group?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`hp-field${error ? " has-error" : ""}${wide ? " is-wide" : ""}`}>
      {group ? (
        <span className="hp-label" aria-hidden="true">
          {label}
        </span>
      ) : (
        <label className="hp-label" htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="hp-err" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Seg({ name, legend, value, onChange, options, invalid }: { name: string; legend: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; invalid: boolean }) {
  return (
    <fieldset className={`hp-seg${invalid ? " has-error" : ""}`}>
      <legend className="hp-sr">{legend}</legend>
      {options.map((o, i) => (
        <label key={o.value} className={value === o.value ? "is-on" : ""}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} aria-invalid={invalid && i === 0 ? true : undefined} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** A native select styled like the /hire-attorneys form selects (class hp-select). */
export function Select({ id, value, onChange, placeholder, options, invalid, describedBy }: { id: string; value: string; onChange: (v: string) => void; placeholder: string; options: { value: string; label: string }[]; invalid?: boolean; describedBy?: string }) {
  return (
    <select id={id} className="hp-select" value={value} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

const SLUG_STATE = /^(.+)-([a-z]{2})$/;
const title = (w: string) => w.replace(/(^|\s)([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase());
/** Old prefill links carry slugs (role=estate-planning-attorney, city=houston-tx). Turn them into the text the form shows; unknown values are dropped by the caller. */
export function roleFromParam(v: string | null): string {
  const t = (v ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  return /^[a-z0-9]+(-[a-z0-9]+)+$/.test(t) ? title(t.replace(/-/g, " ")) : t;
}
export function cityFromParam(v: string | null, valid: Set<string>): string {
  const t = (v ?? "").trim();
  if (valid.has(t)) return t;
  const m = SLUG_STATE.exec(t.toLowerCase());
  const guess = m ? `${title(m[1].replace(/-/g, " "))}, ${m[2].toUpperCase()}` : "";
  return valid.has(guess) ? guess : "";
}

const noSubscribe = () => () => {};
/** The page's query string, read in the browser after hydration ("" on the server). Used instead of useSearchParams so the form
 *  renders on the server (no Suspense boundary, no blank card with JavaScript off); the prefill is applied once the page loads. */
export function useLocationParams(): URLSearchParams {
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  return useMemo(() => new URLSearchParams(search), [search]);
}
