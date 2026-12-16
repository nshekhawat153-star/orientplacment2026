"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/app/jobs/jobs-redesign.css";
import "./salary-check.css";
import { SearchSelect } from "@/components/SearchSelect";
import { JobListCard } from "@/app/jobs/components/JobListCard";
import { getJobs } from "@/lib/orion-api";
import { apiJobToView, type JobView } from "@/lib/job-view";
import {
  EXPERIENCE_OPTIONS,
  HEADLINE,
  INDUSTRY_OPTIONS,
  NEXT_STEP,
  POSITION_TEXT,
  STATE_OPTIONS,
  TICK_POSITIONS,
  alsoPublished,
  computeResult,
  loadSoc,
  metrosForState,
  money,
  parseBase,
  roleById,
  rolesFor,
  stateName,
  type CheckResult,
} from "@/data/pay/salaryCheck";
import type { SocData } from "@/data/pay/salaryCheckTypes";

/*
  /salary-check: compare your base pay with BLS OEWS May 2025 pay for your role, state and metro area.
  The comparison runs in the browser; the BLS figures for the chosen occupation load as one small file when you press Continue.
  Open positions come from the live jobs board (GET /jobs), never from sample data.
*/

const Arrow = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Check = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

const TRUST = ["Legal, finance and executive roles", "Latest BLS pay data", "No sign-up to see your result"];

/** "Associate attorney" -> "associate attorney"; "CFO" and "HR leader" keep their capitals. */
const lcFirst = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

type Errors = Partial<Record<"industry" | "role" | "state" | "exp" | "base", string>>;
const ERROR_ORDER: (keyof Errors)[] = ["industry", "role", "state", "exp", "base"];

export function SalaryCheckClient({ children }: { children?: React.ReactNode }) {
  const uid = useId();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [industry, setIndustry] = useState("");
  const [roleId, setRoleId] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [exp, setExp] = useState("");
  const [area, setArea] = useState("");
  const [baseText, setBaseText] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<SocData | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const resultRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const role = roleById(roleId);
  const roleOptions = rolesFor(industry).map((r) => ({ value: r.id, label: r.label }));
  const metroOptions = data && stateCode ? metrosForState(data, stateCode) : [];

  const firstError = (e: Errors) => ERROR_ORDER.map((k) => e[k]).find(Boolean) ?? "";
  const focusInvalid = () => requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], .slc-ss.is-invalid .ss-trigger')?.focus());
  const clearError = (k: keyof Errors) => {
    setErrors((e) => {
      if (!e[k]) return e;
      const n = { ...e };
      delete n[k];
      setProblem(firstError(n));
      return n;
    });
  };

  const onContinue = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    const e: Errors = {};
    if (!industry) e.industry = "Choose your industry.";
    if (!role) e.role = "Choose your role.";
    if (!stateCode) e.state = "Choose your state.";
    if (!exp) e.exp = "Choose your years of experience.";
    setErrors(e);
    setProblem(firstError(e));
    if (Object.keys(e).length) {
      focusInvalid();
      return;
    }
    setBusy(true);
    try {
      setData(await loadSoc(role!.soc));
      setArea("");
      setStep(2);
    } catch {
      setProblem("We couldn't load the pay data. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const onCheck = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!role || !data) return;
    const { value, error } = parseBase(baseText);
    if (error || value === null) {
      setErrors({ base: error ?? "Add your yearly base pay." });
      setProblem(error ?? "Add your yearly base pay.");
      focusInvalid();
      return;
    }
    setErrors({});
    setProblem("");
    setResult(computeResult({ role, stateCode, areaCode: area, base: value, data }));
  };

  useEffect(() => {
    if (!result) return;
    const t = requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(t);
  }, [result]);

  const another = () => {
    setResult(null);
    setRoleId("");
    setBaseText("");
    setArea("");
    setErrors({});
    setProblem("");
    setStep(1);
    requestAnimationFrame(() => document.getElementById(`${uid}-card`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  const pct = step === 1 ? "50%" : "100%";

  return (
    <main className="slc">
      <section className="slc-hero">
        <div className="slc-hero-wrap">
          <div className="slc-hero-copy">
            <p className="slc-eyebrow">
              <span aria-hidden="true" />
              Salary check
            </p>
            <h1 className="slc-h1">
              Am I being underpaid? <em>Check your salary.</em>
            </h1>
            <p className="slc-lead">Compare your base pay with what employers pay people in your role and state, using the latest government pay data. It takes about a minute.</p>
            <ul className="slc-under">
              {TRUST.map((t) => (
                <li key={t}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="slc-card" id={`${uid}-card`}>
            <div className="slc-card-head">
              <h2 className="slc-card-h">Check your salary</h2>
              <p className="slc-card-sub">Two quick steps. Your result appears right away.</p>
            </div>
            <div className="slc-step">
              <div className="slc-step-row">
                <span>Step {step} of 2: {step === 1 ? "Your role" : "Your pay"}</span>
                <span>{pct}</span>
              </div>
              <div className="slc-bar" aria-hidden="true">
                <div style={{ width: pct }} />
              </div>
            </div>

            <form className="slc-form" ref={formRef} noValidate onSubmit={step === 1 ? onContinue : onCheck}>
              <div className="slc-fields">
                {step === 1 ? (
                  <>
                    <div className="slc-field">
                      <label htmlFor={`${uid}-industry`} className="slc-label">Industry *</label>
                      <select
                        id={`${uid}-industry`}
                        className={`slc-select${industry ? "" : " is-empty"}`}
                        value={industry}
                        aria-invalid={errors.industry ? true : undefined}
                        onChange={(e) => {
                          setIndustry(e.target.value);
                          if (!rolesFor(e.target.value).some((r) => r.id === roleId)) setRoleId("");
                          clearError("industry");
                        }}
                      >
                        <option value="" disabled>Choose an industry</option>
                        {INDUSTRY_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="slc-field">
                      <label htmlFor={`${uid}-role`} className="slc-label">Role *</label>
                      <SearchSelect
                        key={industry || "none"}
                        id={`${uid}-role`}
                        className={`slc-ss${errors.role ? " is-invalid" : ""}`}
                        options={roleOptions}
                        value={roleId}
                        onChange={(v) => {
                          setRoleId(v);
                          clearError("role");
                        }}
                        placeholder="Choose a role"
                        searchPlaceholder="Search roles"
                        disabled={!industry}
                        required
                      />
                    </div>
                    <div className="slc-field">
                      <label htmlFor={`${uid}-state`} className="slc-label">State *</label>
                      <SearchSelect
                        id={`${uid}-state`}
                        className={`slc-ss${errors.state ? " is-invalid" : ""}`}
                        options={STATE_OPTIONS}
                        value={stateCode}
                        onChange={(v) => {
                          setStateCode(v);
                          clearError("state");
                        }}
                        placeholder="Choose a state"
                        searchPlaceholder="Search states"
                        required
                      />
                    </div>
                    <div className="slc-field is-last">
                      <label htmlFor={`${uid}-exp`} className="slc-label">Years of experience *</label>
                      <select
                        id={`${uid}-exp`}
                        className={`slc-select${exp ? "" : " is-empty"}`}
                        value={exp}
                        aria-invalid={errors.exp ? true : undefined}
                        onChange={(e) => {
                          setExp(e.target.value);
                          clearError("exp");
                        }}
                      >
                        <option value="" disabled>Choose years of experience</option>
                        {EXPERIENCE_OPTIONS.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="slc-field">
                      <span className="slc-label">Role *</span>
                      <div className="slc-static" title={role?.label}>{role?.label}</div>
                    </div>
                    <div className="slc-field">
                      <span className="slc-label">State *</span>
                      <div className="slc-static">{stateName(stateCode)}</div>
                    </div>
                    <div className="slc-field">
                      <label htmlFor={`${uid}-area`} className="slc-label">Area *</label>
                      <select id={`${uid}-area`} className="slc-select" value={area} onChange={(e) => setArea(e.target.value)}>
                        <option value="">All of {stateName(stateCode)}</option>
                        {metroOptions.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="slc-field is-last">
                      <label htmlFor={`${uid}-base`} className="slc-label">Current base pay ($ a year) *</label>
                      <input
                        id={`${uid}-base`}
                        className="slc-input"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="e.g. 85000"
                        maxLength={9}
                        value={baseText}
                        aria-invalid={errors.base ? true : undefined}
                        aria-describedby={`${uid}-base-help`}
                        onChange={(e) => {
                          setBaseText(e.target.value.replace(/\D/g, ""));
                          clearError("base");
                        }}
                      />
                      <p className="slc-help" id={`${uid}-base-help`}>Your yearly base salary before tax, without bonus or benefits.</p>
                    </div>
                  </>
                )}
              </div>

              <div className="slc-foot">
                {problem && (
                  <div className="slc-alert" role="alert">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{problem}</span>
                  </div>
                )}
                {step === 1 ? (
                  <button type="submit" className="slc-main" disabled={busy} aria-busy={busy}>
                    <span>Continue</span>
                    <span aria-hidden="true" style={{ fontSize: 18 }}>→</span>
                  </button>
                ) : (
                  <div className="slc-actions">
                    <button
                      type="button"
                      className="slc-back"
                      onClick={() => {
                        setProblem("");
                        setErrors({});
                        setStep(1);
                      }}
                    >
                      ← Back
                    </button>
                    <button type="submit" className="slc-main">
                      <span>Check my pay</span>
                      <span aria-hidden="true" style={{ fontSize: 15 }}>→</span>
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      {result && (
        <>
          <ResultSection result={result} sectionRef={resultRef} headingRef={headingRef} onAnother={another} />
          <JobsSection result={result} onOpen={(j) => router.push(`/jobs?job=${encodeURIComponent(j.id)}`)} />
        </>
      )}

      {children}
    </main>
  );
}

/* ---------------- result ---------------- */
function ResultSection({ result: r, sectionRef, headingRef, onAnother }: { result: CheckResult; sectionRef: React.RefObject<HTMLElement | null>; headingRef: React.RefObject<HTMLHeadingElement | null>; onAnother: () => void }) {
  const h = HEADLINE[r.status];
  const median = r.pctls[2];
  const also = alsoPublished(r.role.also);
  const labels = ["10th", "25th", "Median", "75th", "90th"];
  const placeName = r.level === "national" ? "the United States" : r.areaLabel;
  return (
    <section className="slc-sec is-white slc-result" id="salary-result" ref={sectionRef} aria-labelledby="slc-result-h">
      <div className="slc-wrap">
        <div className="slc-head" style={{ marginBottom: 28 }}>
          <span className="slc-kicker">
            <span aria-hidden="true" />
            Your result
          </span>
          <h2 className="slc-h2" id="slc-result-h" tabIndex={-1} ref={headingRef} data-status={r.status}>
            {h.a} <em>{h.accent}</em>
          </h2>
        </div>
        <p className="slc-sentence" data-testid="position">
          Your base pay of <b>{money(r.base)}</b> is {POSITION_TEXT[r.position]} for {r.blsTitle} in {placeName}.
        </p>
        <p className="slc-sentence" data-testid="diff">
          {r.diffDir === "at" ? `That's right at the median of ${money(median)}.` : `That's about ${r.diffPct}% ${r.diffDir} the median of ${money(median)}.`}
        </p>

        <div className="slc-meter" role="img" aria-label={`Percentile bar: ${labels.map((l, i) => `${l} ${money(r.pctls[i])}`).join(", ")}. Your pay ${money(r.base)}.`}>
          <div className="slc-track">
            {TICK_POSITIONS.map((p) => (
              <span key={p} className="slc-tick" style={{ left: `${p}%` }} />
            ))}
            <span className={`slc-you${r.markerPct < 12 ? " at-start" : r.markerPct > 88 ? " at-end" : ""}`} style={{ left: `${r.markerPct}%` }} data-marker={r.markerPct.toFixed(1)}>
              <i>You: {money(r.base)}</i>
            </span>
          </div>
          <div className="slc-marks" aria-hidden="true">
            {TICK_POSITIONS.map((p, i) => (
              <span key={p} className="slc-mark" style={{ left: `${p}%` }}>
                <b>{labels[i]}</b>
                <span>{money(r.pctls[i])}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="slc-tablewrap">
          <table className="slc-table">
            <caption className="slc-sr">Annual wages by percentile for {r.blsTitle}</caption>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: "left" }}><span className="slc-sr">Area</span></th>
                {labels.map((l) => (
                  <th key={l} scope="col">{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={i}>{money(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="slc-source">
          Source: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics, May 2025. BLS groups {lcFirst(r.role.label)} under {r.blsTitle}.
          {r.fallback ? ` ${r.fallback}` : ""}
        </p>
        <p className="slc-note">Base pay only. BLS figures cover all experience levels and don&apos;t include bonus, equity or benefits.</p>
        <p className="slc-note">BLS doesn&apos;t split pay by experience, so early in your career compare yourself with the lower part of the range, and with the upper part as you gain experience.</p>

        {also && (
          <div className="slc-also">
            <p>
              {also.text}
              <small>
                Source:{" "}
                <a href={also.url} target="_blank" rel="nofollow noopener noreferrer">
                  {also.source}
                </a>
                .
              </small>
            </p>
          </div>
        )}

        <p className="slc-next">{NEXT_STEP[r.status]}</p>

        <div className="slc-actions-row">
          <Link href={`/jobs?l=${encodeURIComponent(r.stateName)}`} className="slc-btn">
            See open jobs <Arrow />
          </Link>
          <button type="button" className="slc-btn is-line" onClick={onAnother}>
            Check another role
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- open jobs ---------------- */
type JobsState = { key: string; jobs: JobView[]; failed: boolean } | null;

function JobsSection({ result: r, onOpen }: { result: CheckResult; onOpen: (j: JobView) => void }) {
  const [state, setState] = useState<JobsState>(null);
  const salaryMin = r.status === "above" ? undefined : r.base;
  const stateCode = STATE_OPTIONS.find((s) => s.label === r.stateName)?.value ?? "";
  const key = `${r.role.id}|${stateCode}|${salaryMin ?? ""}`;
  const seq = useRef(0);

  useEffect(() => {
    const id = ++seq.current;
    const ctrl = new AbortController();
    const common = { q: r.role.jobsQ, salary_min: salaryMin, sort: salaryMin ? ("salary" as const) : undefined, page_size: 6 };
    const run = async () => {
      try {
        let res = await getJobs({ ...common, state: stateCode }, ctrl.signal);
        if (res.jobs.length === 0) res = await getJobs(common, ctrl.signal);
        if (id === seq.current) setState({ key, jobs: res.jobs.map(apiJobToView), failed: false });
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        if (id === seq.current) setState({ key, jobs: [], failed: true });
      }
    };
    void run();
    return () => ctrl.abort();
  }, [r.role.jobsQ, stateCode, salaryMin, key]);

  const loading = !state || state.key !== key;

  return (
    <section className="slc-sec is-blue" id="salary-jobs" aria-labelledby="slc-jobs-h">
      <div className="slc-wrap">
        <div className="slc-head" style={{ marginBottom: 32 }}>
          <span className="slc-kicker">
            <span aria-hidden="true" />
            Open jobs
          </span>
          <h2 className="slc-h2" id="slc-jobs-h">
            Open positions <em>for your role.</em>
          </h2>
        </div>
        {loading ? (
          <div className="slc-jobs" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="slc-job-skel" aria-hidden="true">
                <span className="fc-skel-bar" style={{ width: "40%" }} />
                <span className="fc-skel-bar" style={{ width: "85%", height: 20 }} />
                <span className="fc-skel-bar" style={{ width: "55%" }} />
                <span className="fc-skel-bar" style={{ width: "35%", marginTop: "auto" }} />
              </div>
            ))}
          </div>
        ) : state.jobs.length === 0 ? (
          <div className="slc-nojobs">
            <p>{state.failed ? "We couldn't load open positions just now." : "No matching open positions right now."}</p>
          </div>
        ) : (
          <div className="slc-jobs">
            {state.jobs.slice(0, 3).map((j) => (
              <JobListCard key={j.id} job={j} selected={false} onSelect={onOpen} />
            ))}
          </div>
        )}
        <Link href="/jobs" className="slc-alljobs">
          See all open jobs <Arrow size={14} />
        </Link>
      </div>
    </section>
  );
}
