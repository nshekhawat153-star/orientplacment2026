"use client";

import { useId, type ReactNode } from "react";

type Base = { label: string; error?: string; hint?: string; wide?: boolean; optional?: boolean };

function Shell({ id, label, error, hint, wide, optional, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={`lt-field${wide ? " is-wide" : ""}${error ? " has-error" : ""}`}>
      <label className="lt-label" htmlFor={id}>
        {label}
        {optional && <span className="lt-opt"> (optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="lt-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="lt-error" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}

const describe = (id: string, error?: string, hint?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined);

export function TextField({
  name,
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  maxLength = 120,
  placeholder,
  ...base
}: Base & {
  name: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "email" | "number";
  autoComplete?: string;
  inputMode?: "text" | "numeric" | "email";
  maxLength?: number;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <Shell id={id} {...base}>
      <input
        id={id}
        name={name}
        className="lt-input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={base.error ? true : undefined}
        aria-describedby={describe(id, base.error, base.hint)}
        aria-required={base.optional ? undefined : true}
      />
    </Shell>
  );
}

export function SelectField({
  name,
  value,
  onChange,
  options,
  placeholder,
  ...base
}: Base & {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  const id = useId();
  return (
    <Shell id={id} {...base}>
      <select
        id={id}
        name={name}
        className="lt-input lt-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={base.error ? true : undefined}
        aria-describedby={describe(id, base.error, base.hint)}
        aria-required={base.optional ? undefined : true}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}

/** A short list of choices shown as large tappable pills (native radio inputs). */
export function RadioField({
  name,
  legend,
  value,
  onChange,
  options,
  wide = true,
  error,
}: {
  name: string;
  legend: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  wide?: boolean;
  error?: string;
}) {
  const id = useId();
  return (
    <fieldset className={`lt-field lt-radio${wide ? " is-wide" : ""}${error ? " has-error" : ""}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="lt-label">{legend}</legend>
      <div className="lt-pills">
        {options.map((o) => (
          <label key={o.value} className={`lt-pill${value === o.value ? " is-on" : ""}`}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="lt-error" id={`${id}-err`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Same-size placeholder for the form while the query string is read. `cells` mirrors the real layout (true = full width). */
export function FormSkeleton({ cells }: { cells: boolean[] }) {
  return (
    <div className="lt-form lt-skeleton" aria-hidden="true">
      <div className="lt-grid">
        {cells.map((wide, i) => (
          <div key={i} className={`lt-field${wide ? " is-wide" : ""}`}>
            <span className="lt-sk-label" />
            <span className="lt-sk-input" />
          </div>
        ))}
      </div>
      <span className="lt-sk-btn" />
    </div>
  );
}
