"use client";
// Two-step form for the salary guide and the hiring kit (same shell and step 2 as HiringPlanForm).
// Results are computed on the server (server actions), so no pay or kit data ships to the browser.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SearchSelect } from "@/components/SearchSelect";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { sendLeadToCrm } from "@/lib/crm-lead";
import { submitLead } from "@/components/leadtool/submitLead";
import { SENIORITY_LABELS, roleToFamily } from "@/data/hiring/families";
import type { Arrangement, Industry, Seniority } from "@/data/hiring/types";
import { FORM_COPY, RESULT_COPY } from "@/data/pay/formCopy";
import type { SalaryResult } from "@/data/pay/result";
import { BLS_CAPTION } from "@/data/pay/caption";
import { getSalaryResult } from "@/app/salaries/actions";
import { getKitPreview, type KitPreview } from "@/app/hiring-kit/actions";
import { EMAIL_RE, Field, Select, cityFromParam, parseCity, useLocationParams, phoneOk, roleFromParam } from "./formParts";

export type Tool = "salary" | "kit";
const SENIORITIES: Seniority[] = ["entry", "mid", "senior"];
const ARRANGEMENTS: { value: Arrangement; label: string }[] = [
  { value: "on-site", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];
const HINT: Record<Industry, string> = { legal: "Legal", finance: "Finance", executive: "Executive" };

type Errors = Partial<Record<"audience" | "role" | "seniority" | "city" | "arrangement" | "name" | "email" | "firm" | "phone" | "base", string>>;
type Outcome = { email: string; emailed: boolean | null };
type View =
  | { tool: "salary"; result: SalaryResult | null; out: Outcome }
  | { tool: "kit"; preview: KitPreview | null; out: Outcome };

function sentLine(tool: Tool, o: Outcome): string {
  const what = tool === "salary" ? "salary report" : "kit";
  if (o.emailed === null) return `We couldn't send your full ${what} just now. Please try again in a few minutes.`;
  if (o.emailed === false) return `Our team will email your full ${what} to ${o.email} soon.`;
  return tool === "salary" ? RESULT_COPY.salary.sent(o.email) : RESULT_COPY.kit.sent(o.email);
}

/** The industry is fixed by the page (every guide is one industry), so the form has no industry field. */
export function ToolForm({ tool, industry, formId = "hp-form" }: { tool: Tool; industry: Industry; formId?: string }) {
  const sp = useLocationParams();
  const cityValues = useMemo(() => new Set(US_CITY_OPTIONS.map((o) => o.value)), []);
  // The role list is the searchable dropdown the site already uses, limited to this page's industry.
  const roles = useMemo(() => ROLE_OPTIONS.filter((o) => o.hint === HINT[industry]).map(({ value, label }) => ({ value, label })), [industry]);
  const initial = useMemo(() => {
    // A prefilled role only counts when it is one of the listed titles (the dropdown has no free text).
    const wanted = roleFromParam(sp.get("role")).toLowerCase();
    const hit = wanted ? roles.find((o) => o.label.toLowerCase() === wanted) : undefined;
    return { role: hit?.value ?? "", city: cityFromParam(sp.get("city"), cityValues), self: sp.get("for") === "me" };
  }, [sp, cityValues, roles]);

  const [step, setStep] = useState<1 | 2>(1);
  const [audienceSel, setAudience] = useState<"hiring" | "self" | "" | null>(null);
  const audience = audienceSel ?? (tool === "salary" && initial.self ? "self" : "");
  const [roleSel, setRole] = useState<string | null>(null);
  const role = roleSel ?? initial.role;
  const [seniority, setSeniority] = useState<Seniority | "">("");
  const [citySel, setCity] = useState<string | null>(null);
  const city = citySel ?? initial.city;
  const [arrangement, setArrangement] = useState<Arrangement | "">("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [base, setBase] = useState("");
  const [phone, setPhone] = useState("");
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<View | null>(null);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const uid = useId();
  const copy = FORM_COPY[tool];
  const self = tool === "salary" && audience === "self";

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const wantFocus = useRef(false);
  useEffect(() => {
    if (step === 2 && wantFocus.current) {
      wantFocus.current = false;
      document.getElementById(`${uid}-name`)?.focus();
    }
  }, [step, uid]);

  const clear = (k: keyof Errors) => setErrors((x) => ({ ...x, [k]: undefined }));
  const focusFirstInvalid = () => requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .hp-field.has-error .ss-trigger, .hp-seg.has-error input')?.focus());

  function goToStep2(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (tool === "salary" && !audience) found.audience = "Choose one.";
    if (!role.trim()) found.role = "Choose the role.";
    if (!seniority) found.seniority = "Choose a level.";
    if (tool === "salary" && !city) found.city = "Choose a location, or pick Remote (US).";
    if (tool === "kit" && !arrangement) found.arrangement = "Choose a work mode.";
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
    if (busy || !seniority) return;
    const found: Errors = {};
    if (!name.trim()) found.name = "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) found.email = "Please enter a valid email like name@yourfirm.com.";
    if (!self && !firm.trim()) found.firm = "Please enter your firm or company.";
    if (phone.trim() && !phoneOk(phone)) found.phone = "Use 7 to 20 digits, or leave it blank.";
    let baseNum: number | undefined;
    if (self && base.trim()) {
      const n = Number(base.replace(/[$,\s]/g, ""));
      if (!Number.isFinite(n) || n <= 0 || n > 5_000_000) found.base = "Enter your yearly base pay as a number, or leave it blank.";
      else baseNum = Math.round(n);
    }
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
    const details: Record<string, string | number> = { industry, role: cleanRole, family, seniority };
    if (city) details.city = city;
    if (tool === "salary") {
      details.audience = audience as string;
      if (baseNum) details.currentBase = baseNum;
    } else {
      details.arrangement = arrangement as string;
    }
    if (phone.trim()) details.phone = phone.trim();
    const outcome = await submitLead({
      kind: tool,
      name: name.trim(),
      email: email.trim(),
      firm: firm.trim() || undefined,
      details,
      website: honey,
      startedAt: startedAt.current || Date.now(),
    });
    if (outcome.status === "rejected") {
      setBusy(false);
      setProblem(outcome.message);
      return;
    }
    const st = city && city !== "Remote (US)" ? parseCity(city) : null;
    const cityName = city && city !== "Remote (US)" ? city.replace(/, [A-Z]{2}$/, "") : "";
    void sendLeadToCrm(
      {
        form: tool === "salary" ? "salary_guide" : "hiring_kit",
        email: email.trim(),
        company: firm.trim() || undefined,
        name: name.trim(),
        phone: phone.trim() || undefined,
        role_needed: cleanRole,
        city: cityName || undefined,
        state: st ?? undefined,
        message: Object.entries(details).map(([k, v]) => `${k}: ${v}`).join("; "),
        honeypot: honey,
      },
      { dedupe: false },
    );
    const out: Outcome = { email: email.trim(), emailed: outcome.status === "sent" ? outcome.emailed : null };
    try {
      if (tool === "salary") setView({ tool, result: await getSalaryResult({ audience, industry, role: cleanRole, seniority, city, currentBase: baseNum }), out });
      else setView({ tool, preview: await getKitPreview({ industry, role: cleanRole, seniority, arrangement, city: city || undefined }), out });
    } catch (err) {
      console.warn("[tool] could not build the result", err instanceof Error ? err.message : err);
      setView(tool === "salary" ? { tool, result: null, out } : { tool, preview: null, out });
    }
    setBusy(false);
    requestAnimationFrame(() => resultHeading.current?.focus());
  }

  function reset() {
    setView(null);
    setStep(1);
    setErrors({});
    setProblem("");
    startedAt.current = Date.now();
  }

  if (view) {
    return (
      <div className="hp-card" id={formId}>
        <div className="hp-result" role="region" aria-label={tool === "salary" ? "Your pay range" : "Your hiring kit"}>
          {view.tool === "salary" ? <SalaryBoxes result={view.result} role={role.trim()} headingRef={resultHeading} /> : <KitBox preview={view.preview} role={role.trim()} headingRef={resultHeading} />}
          <p className="hp-sent" role="status">
            {sentLine(tool, view.out)}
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
    <div className="hp-card" id={formId}>
      <h2 className="hp-card-h">{copy.heading}</h2>
      <p className="hp-card-sub">{copy.sub}</p>
      <div className="hp-stephead">
        <span>Step {step} of 2: {step === 1 ? "About the role" : "Where to send it"}</span>
        <span className="hp-pct">{step === 1 ? "50%" : "100%"}</span>
      </div>
      <div className="hp-progress" aria-hidden="true">
        <span style={{ width: step === 1 ? "50%" : "100%" }} />
      </div>
      <form ref={formRef} onSubmit={step === 1 ? goToStep2 : submit} noValidate aria-label={copy.heading}>
        {step === 1 ? (
          <div className="hp-fields hp-grid">
            {tool === "salary" && (
              <Field label="I'm" error={errors.audience} id={`${uid}-aud`} wide>
                <Select
                  id={`${uid}-aud`}
                  value={audience}
                  invalid={!!errors.audience}
                  describedBy={errors.audience ? `${uid}-aud-err` : undefined}
                  placeholder="Choose one"
                  onChange={(v) => {
                    setAudience(v as "hiring" | "self");
                    clear("audience");
                  }}
                  options={[
                    { value: "hiring", label: FORM_COPY.salary.audience[0] },
                    { value: "self", label: FORM_COPY.salary.audience[1] },
                  ]}
                />
              </Field>
            )}
            <Field label="Role" error={errors.role} id={`${uid}-role`} wide>
              <div className="hp-ss">
                <SearchSelect
                  id={`${uid}-role`}
                  options={roles}
                  value={role}
                  onChange={(v) => {
                    setRole(v);
                    clear("role");
                  }}
                  placeholder={tool === "kit" ? "Search for the role you're hiring" : "Search for the role"}
                  searchPlaceholder="Search roles"
                />
              </div>
            </Field>
            <Field label="Level" error={errors.seniority} id={`${uid}-seniority`} wide>
              <Select
                id={`${uid}-seniority`}
                value={seniority}
                invalid={!!errors.seniority}
                describedBy={errors.seniority ? `${uid}-seniority-err` : undefined}
                placeholder="Choose a level"
                onChange={(v) => {
                  setSeniority(v as Seniority);
                  clear("seniority");
                }}
                options={SENIORITIES.map((s) => ({ value: s, label: SENIORITY_LABELS[industry][s] }))}
              />
            </Field>
            {tool === "kit" && (
              <Field label="Work mode" error={errors.arrangement} id={`${uid}-arr`} wide>
                <Select
                  id={`${uid}-arr`}
                  value={arrangement}
                  invalid={!!errors.arrangement}
                  describedBy={errors.arrangement ? `${uid}-arr-err` : undefined}
                  placeholder="Choose one"
                  onChange={(v) => {
                    setArrangement(v as Arrangement);
                    clear("arrangement");
                  }}
                  options={ARRANGEMENTS}
                />
              </Field>
            )}
            <Field label="Location" error={errors.city} id={`${uid}-city`} wide>
              <div className="hp-ss">
                <SearchSelect
                  id={`${uid}-city`}
                  options={US_CITY_OPTIONS}
                  value={city}
                  onChange={(v) => {
                    setCity(v);
                    clear("city");
                  }}
                  placeholder="City or Remote (US)"
                  searchPlaceholder="Search cities"
                  clearable
                />
              </div>
            </Field>
          </div>
        ) : (
          <div className="hp-fields">
            <Field label="Name" error={errors.name} id={`${uid}-name`}>
              <input id={`${uid}-name`} className="hp-input" placeholder="Your full name" value={name} autoComplete="name" maxLength={120} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label={self ? "Email" : "Work email"} error={errors.email} id={`${uid}-email`}>
              <input id={`${uid}-email`} className="hp-input" placeholder="name@yourfirm.com" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-err` : undefined} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label={self ? FORM_COPY.salary.firmSelfLabel : "Firm or company"} error={errors.firm} id={`${uid}-firm`}>
              <input id={`${uid}-firm`} className="hp-input" placeholder="Your firm or company" autoComplete="organization" maxLength={120} value={firm} aria-invalid={!!errors.firm} aria-describedby={errors.firm ? `${uid}-firm-err` : undefined} onChange={(e) => setFirm(e.target.value)} />
            </Field>
            {self && (
              <Field label={FORM_COPY.salary.baseLabel} error={errors.base} id={`${uid}-base`}>
                <input id={`${uid}-base`} className="hp-input" inputMode="numeric" autoComplete="off" placeholder="For example 85000" maxLength={12} value={base} aria-invalid={!!errors.base} aria-describedby={errors.base ? `${uid}-base-err` : undefined} onChange={(e) => setBase(e.target.value)} />
              </Field>
            )}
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
              {FORM_COPY.back}
            </button>
          )}
          <button type="submit" className="hp-btn hp-btn-main" disabled={busy} aria-busy={busy}>
            {busy ? "Sending…" : step === 1 ? FORM_COPY.next : copy.submit}
          </button>
        </div>
        <p className="hp-note">We&apos;ll use your details to send your {tool === "salary" ? "report" : "kit"} and follow up. No spam.</p>
        <p className="hp-sr" role="status" aria-live="polite">
          {busy ? "Sending" : ""}
        </p>
      </form>
    </div>
  );
}

function SalaryBoxes({ result, role, headingRef }: { result: SalaryResult | null; role: string; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  if (!result) {
    return (
      <>
        <h2 className="hp-result-h" tabIndex={-1} ref={headingRef}>
          {role} pay
        </h2>
        <p className="hp-pick-why">{RESULT_COPY.salary.noSource}</p>
      </>
    );
  }
  const r = result;
  return (
    <>
      <h2 className="hp-result-h" tabIndex={-1} ref={headingRef}>
        {RESULT_COPY.salary.heading(r.role, r.place)}
      </h2>
      <div className="hp-boxes">
        {r.industry && (
          <section className="hp-box" aria-label={r.industry.heading}>
            <h3>{r.industry.heading}</h3>
            <p className="hp-box-src">{r.industry.title}</p>
            <ul>
              {r.industry.figures.map((f) => (
                <li key={f.label}>
                  <span>{f.label}</span>
                  <b>{f.value}</b>
                </li>
              ))}
            </ul>
            <p className="hp-src-note">
              <a href={r.industry.url} target="_blank" rel="nofollow noopener noreferrer">
                {r.industry.source}
                <span className="hp-sr"> (opens in a new tab)</span>
              </a>
              {r.industry.framing ? `. ${r.industry.framing}` : "."}
            </p>
          </section>
        )}
        {r.bls && (
          <section className="hp-box" aria-label={r.bls.heading}>
            <h3>{r.bls.heading}</h3>
            <p className="hp-box-src">
              {r.bls.occupation}, {r.bls.scope === "metro" ? r.bls.area : "national"}
            </p>
            <ul>
              <li>
                <span>25th to 75th percentile</span>
                <b>{r.bls.p25 && r.bls.p75 ? `${r.bls.p25} to ${r.bls.p75}` : "\u2013"}</b>
              </li>
              <li>
                <span>Median</span>
                <b>{r.bls.median ?? "\u2013"}</b>
              </li>
            </ul>
            <p className="hp-src-note">
              <a href={r.bls.url} target="_blank" rel="nofollow noopener noreferrer">
                {BLS_CAPTION}
                <span className="hp-sr"> (opens in a new tab)</span>
              </a>
              .
            </p>
          </section>
        )}
      </div>
      {!r.industry && !r.bls && <p className="hp-pick-why">{RESULT_COPY.salary.noSource}</p>}
      {r.ownPay && (
        <p className="hp-own">
          {r.ownPay.line} <span>Figures used: {r.ownPay.usedSource}, {r.ownPay.usedRange}.</span>
        </p>
      )}
    </>
  );
}

function KitBox({ preview, role, headingRef }: { preview: KitPreview | null; role: string; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  if (!preview) {
    return (
      <h2 className="hp-result-h" tabIndex={-1} ref={headingRef}>
        {RESULT_COPY.kit.heading(role)}
      </h2>
    );
  }
  return (
    <>
      <h2 className="hp-result-h" tabIndex={-1} ref={headingRef}>
        {RESULT_COPY.kit.heading(preview.role)}
      </h2>
      <div className="hp-kitprev">
        <p>{preview.summary}</p>
        <h3>First duties</h3>
        <ul>
          {preview.duties.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <h3>Sample interview questions</h3>
        <ol>
          {preview.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <h3>Scorecard criteria</h3>
        <p>{preview.criteria.join(", ")}</p>
      </div>
    </>
  );
}
