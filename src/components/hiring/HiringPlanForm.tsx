"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SearchSelect } from "@/components/SearchSelect";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { sendLeadToCrm } from "@/lib/crm-lead";
import { EMAIL_RE, Field, Select, cityFromParam, parseCity, useLocationParams, phoneOk, roleFromParam } from "./formParts";
import { entryName } from "./entryName";
import { submitLead } from "@/components/leadtool/submitLead";
import {
  FORM_COPY,
  SENIORITY_LABELS,
  pickTop3,
  roleToFamily,
  type Arrangement,
  type Industry,
  type Pick,
  type Seniority,
  type Side,
  type Timeline,
} from "@/data/hiring";

const SENIORITIES: Seniority[] = ["entry", "mid", "senior"];
const ARRANGEMENTS: { value: Arrangement; label: string }[] = [
  { value: "on-site", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];
const TIMELINES: { value: Timeline; label: string }[] = [
  { value: "asap", label: "As soon as possible" },
  { value: "month", label: "Within a month" },
  { value: "planning", label: "Just planning" },
];
const HINT: Record<Industry, string> = { legal: "Legal", finance: "Finance", executive: "Executive" };
type Errors = Partial<Record<"role" | "seniority" | "city" | "arrangement" | "timeline" | "name" | "email" | "firm" | "phone", string>>;

type Result = { picks: Pick[]; role: string; email: string; emailed: boolean | null; side: Side };

/** The industry is fixed by the page (every guide is one industry), so the form has no industry field. */
export function HiringPlanForm({ side, industry }: { side: Side; industry: Industry }) {
  const sp = useLocationParams();
  const cityValues = useMemo(() => new Set(US_CITY_OPTIONS.map((o) => o.value)), []);
  // The role list is the searchable dropdown the site already uses, limited to this page's industry.
  const roles = useMemo(() => ROLE_OPTIONS.filter((o) => o.hint === HINT[industry]).map(({ value, label }) => ({ value, label })), [industry]);
  const initial = useMemo(() => {
    // A prefilled role only counts when it is one of the listed titles (the dropdown has no free text).
    const wanted = roleFromParam(sp.get("role")).toLowerCase();
    const hit = wanted ? roles.find((o) => o.label.toLowerCase() === wanted) : undefined;
    return { role: hit?.value ?? "", city: cityFromParam(sp.get("city"), cityValues) };
  }, [sp, cityValues, roles]);

  const [step, setStep] = useState<1 | 2>(1);
  const [roleSel, setRole] = useState<string | null>(null);
  const role = roleSel ?? initial.role;
  const [seniority, setSeniority] = useState<Seniority | "">("");
  const [citySel, setCity] = useState<string | null>(null);
  const city = citySel ?? initial.city;
  const [arrangement, setArrangement] = useState<Arrangement | "">("");
  const [timeline, setTimeline] = useState<Timeline | "">("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [phone, setPhone] = useState("");
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const uid = useId();
  const copy = FORM_COPY[side];

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // After Continue, move focus to the first field of step 2 once it is on the page.
  const wantFocus = useRef(false);
  useEffect(() => {
    if (step === 2 && wantFocus.current) {
      wantFocus.current = false;
      document.getElementById(`${uid}-name`)?.focus();
    }
  }, [step, uid]);

  const remote = arrangement === "remote";

  const focusFirstInvalid = () =>
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .hp-field.has-error .ss-trigger, .hp-seg.has-error input')?.focus());

  function goToStep2(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (!role.trim()) found.role = "Choose the role.";
    if (!seniority) found.seniority = "Choose a level.";
    if (!remote && !city) found.city = "Choose a location, or pick Remote.";
    if (!arrangement) found.arrangement = "Choose a work mode.";
    if (!timeline) found.timeline = "Choose how soon you need someone.";
    setErrors(found);
    if (Object.keys(found).length) {
      setProblem(`Please fix ${Object.keys(found).length === 1 ? "the field" : "the fields"} marked below.`);
      focusFirstInvalid();
      return;
    }
    setProblem("");
    wantFocus.current = true;
    setStep(2);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !seniority || !arrangement || !timeline) return;
    const found: Errors = {};
    if (!name.trim()) found.name = "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) found.email = "Please enter a valid work email like name@yourfirm.com.";
    if (!firm.trim()) found.firm = "Please enter your firm or company.";
    if (phone.trim() && !phoneOk(phone)) found.phone = "Use 7 to 20 digits, or leave it blank.";
    setErrors(found);
    if (Object.keys(found).length) {
      setProblem(`Please fix ${Object.keys(found).length === 1 ? "the field" : "the fields"} marked below.`);
      focusFirstInvalid();
      return;
    }
    setProblem("");
    setBusy(true);
    const cleanRole = role.replace(/\s+/g, " ").trim();
    const family = roleToFamily(cleanRole, industry);
    const cityValue = city || (remote ? "Remote (US)" : "");
    const details: Record<string, string> = { industry, role: cleanRole, family, seniority, arrangement, timeline };
    if (cityValue) details.city = cityValue;
    if (phone.trim()) details.phone = phone.trim();
    const outcome = await submitLead({
      kind: side === "post" ? "post" : "hire-from",
      name: name.trim(),
      email: email.trim(),
      firm: firm.trim(),
      details,
      website: honey,
      startedAt: startedAt.current || Date.now(),
    });
    if (outcome.status === "rejected") {
      setBusy(false);
      setProblem(outcome.message);
      return;
    }
    // CRM copy: fire and forget, never changes what the visitor sees.
    const st = remote ? null : parseCity(cityValue);
    const cityName = cityValue && cityValue !== "Remote (US)" ? cityValue.replace(/, [A-Z]{2}$/, "") : "";
    void sendLeadToCrm(
      {
        form: side === "post" ? "where_to_post" : "where_to_hire",
        email: email.trim(),
        company: firm.trim(),
        name: name.trim(),
        phone: phone.trim() || undefined,
        role_needed: cleanRole,
        city: cityName || undefined,
        state: st ?? undefined,
        message: Object.entries(details)
          .map(([k, v]) => `${k}: ${v}`)
          .join("; "),
        honeypot: honey,
      },
      { dedupe: false },
    );
    const picks = pickTop3({ side, industry, family, seniority, timeline, arrangement, state: st, city: remote ? null : cityValue || null, role: cleanRole });
    setResult({ picks, role: cleanRole, email: email.trim(), emailed: outcome.status === "sent" ? outcome.emailed : null, side });
    setBusy(false);
    requestAnimationFrame(() => resultHeading.current?.focus());
  }

  function reset() {
    setResult(null);
    setStep(1);
    setErrors({});
    setProblem("");
    startedAt.current = Date.now();
  }

  if (result) {
    return (
      <div className="hp-card" id="hp-form">
        <div className="hp-result" role="region" aria-label="Your top 3">
          <h2 className="hp-result-h" tabIndex={-1} ref={resultHeading}>
            Your top 3 for {result.role}
          </h2>
          <ol className="hp-picks">
            {result.picks.map((p, i) => (
              <li key={p.entry.id} className="hp-pick">
                <span className="hp-pick-n" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <p className="hp-pick-name">{entryName(p.entry)}</p>
                  <p className="hp-pick-why">{p.why}</p>
                  <p className="hp-pick-meta">{result.side === "post" ? (p.entry.price ? p.entry.price.text : p.entry.priceNote) : p.entry.howTo}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="hp-sent" role="status">
            {result.emailed === false
              ? `Our team will email your full guide to ${result.email} soon.`
              : result.emailed === null
                ? `We couldn't send your full guide just now. Please try again in a few minutes.`
                : `Your full guide is on its way to ${result.email}.`}
          </p>
          <div className="hp-result-links">
            <button type="button" className="hp-startover" onClick={reset}>
              Start over
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hp-card" id="hp-form">
      <h2 className="hp-card-h">{copy.heading}</h2>
      <p className="hp-card-sub">{copy.sub}</p>
      <div className="hp-stephead">
        <span>Step {step} of 2: {step === 1 ? "About the opening" : "Where to send it"}</span>
        <span className="hp-pct">{step === 1 ? "50%" : "100%"}</span>
      </div>
      <div className="hp-progress" aria-hidden="true">
        <span style={{ width: step === 1 ? "50%" : "100%" }} />
      </div>
      <form ref={formRef} onSubmit={step === 1 ? goToStep2 : submit} noValidate aria-label={copy.heading}>
        {step === 1 ? (
          <div className="hp-fields hp-grid">
            <Field label="Role" error={errors.role} id={`${uid}-role`} wide>
              <div className="hp-ss">
                <SearchSelect
                  id={`${uid}-role`}
                  options={roles}
                  value={role}
                  onChange={(v) => {
                    setRole(v);
                    setErrors((x) => ({ ...x, role: undefined }));
                  }}
                  placeholder={side === "hire" ? "Who are you looking for?" : "Search for the role you're hiring"}
                  searchPlaceholder="Search roles"
                />
              </div>
            </Field>
            <Field label="Level" error={errors.seniority} id={`${uid}-seniority`}>
              <Select
                id={`${uid}-seniority`}
                value={seniority}
                invalid={!!errors.seniority}
                describedBy={errors.seniority ? `${uid}-seniority-err` : undefined}
                placeholder="Choose a level"
                onChange={(v) => {
                  setSeniority(v as Seniority);
                  setErrors((x) => ({ ...x, seniority: undefined }));
                }}
                options={SENIORITIES.map((s) => ({ value: s, label: SENIORITY_LABELS[industry][s] }))}
              />
            </Field>
            <Field label="Work mode" error={errors.arrangement} id={`${uid}-arr`}>
              <Select
                id={`${uid}-arr`}
                value={arrangement}
                invalid={!!errors.arrangement}
                describedBy={errors.arrangement ? `${uid}-arr-err` : undefined}
                placeholder="Choose one"
                onChange={(v) => {
                  setArrangement(v as Arrangement);
                  setErrors((x) => ({ ...x, arrangement: undefined, city: undefined }));
                }}
                options={ARRANGEMENTS}
              />
            </Field>
            <Field label="Location" error={errors.city} id={`${uid}-city`} wide>
              <div className="hp-ss">
                <SearchSelect
                  id={`${uid}-city`}
                  options={US_CITY_OPTIONS}
                  value={city}
                  onChange={(v) => {
                    setCity(v);
                    setErrors((x) => ({ ...x, city: undefined }));
                  }}
                  placeholder="City or Remote (US)"
                  searchPlaceholder="Search cities"
                  clearable
                />
              </div>
            </Field>
            <Field label="How soon" error={errors.timeline} id={`${uid}-timeline`} wide>
              <Select
                id={`${uid}-timeline`}
                value={timeline}
                invalid={!!errors.timeline}
                describedBy={errors.timeline ? `${uid}-timeline-err` : undefined}
                placeholder="Choose one"
                onChange={(v) => {
                  setTimeline(v as Timeline);
                  setErrors((x) => ({ ...x, timeline: undefined }));
                }}
                options={TIMELINES}
              />
            </Field>
          </div>
        ) : (
          <div className="hp-fields">
            <Field label="Name" error={errors.name} id={`${uid}-name`}>
              <input id={`${uid}-name`} className="hp-input" placeholder="Your full name" value={name} autoComplete="name" maxLength={120} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Work email" error={errors.email} id={`${uid}-email`}>
              <input id={`${uid}-email`} className="hp-input" placeholder="name@yourfirm.com" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-err` : undefined} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Firm or company" error={errors.firm} id={`${uid}-firm`}>
              <input id={`${uid}-firm`} className="hp-input" placeholder="Your firm or company" autoComplete="organization" maxLength={120} value={firm} aria-invalid={!!errors.firm} aria-describedby={errors.firm ? `${uid}-firm-err` : undefined} onChange={(e) => setFirm(e.target.value)} />
            </Field>
            <Field label="Phone" error={errors.phone} id={`${uid}-phone`}>
              <input id={`${uid}-phone`} className="hp-input" placeholder="e.g. (305) 555-0123" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} value={phone} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${uid}-phone-err` : undefined} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <div className="hp-hp" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
              </label>
            </div>
          </div>
        )}
        {problem && (
          <p className="hp-problem" role="alert">
            {problem}
          </p>
        )}
        <div className="hp-actions">
          {step === 2 && (
            <button type="button" className="hp-btn hp-btn-back" onClick={() => { setStep(1); setProblem(""); setErrors({}); }}>
              Back
            </button>
          )}
          <button type="submit" className="hp-btn hp-btn-main" disabled={busy} aria-busy={busy}>
            {busy ? "Sending…" : step === 1 ? "Continue" : "Show my top 3"}
          </button>
        </div>
        <p className="hp-note">We&apos;ll use your details to send your guide and follow up. No spam.</p>
        <p className="hp-sr" role="status" aria-live="polite">
          {busy ? "Sending" : ""}
        </p>
      </form>
    </div>
  );
}

export { phoneOk };
