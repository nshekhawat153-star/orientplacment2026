"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./submit-job.css";
import { roles, cities, findBand, fmt } from "@/data";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { matchEnrichedCandidates, ParsedSeat } from "@/app/find-candidates/candidateData";
import { CandidateDossierCard } from "@/components/CandidateDossierCard";
import { SearchSelect } from "@/components/SearchSelect";
import { OrionApiError, friendlyError, readJobLink, submitJob, type JobLinkRead, type JobSubmissionInput } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { PkHero, PkSection, PkSteps, PkTerms, PkFaq, PkCheck, PkArrow } from "@/components/PageKit";

const STEPS = [
  { t: "Post your job", d: "Three short steps, free. Your posting stays private.", tag: "Free" },
  { t: "We talk with candidates", d: "We reach out to people who fit and speak with each of them before you see anyone.", tag: "Screened" },
  { t: "See who fits", d: "We send resumes with names removed, so you can judge the experience first. Seeing them commits you to nothing.", tag: "No commitment" },
  { t: "Hire, then pay", d: "Sign our fee agreement to meet someone. You only pay if you hire and they start, invoiced on their first day and due in 15 days.", tag: "Net 15" },
];

const TERMS = [
  { k: "$0", v: "To post a job or see candidates" },
  { k: "Non-exclusive", v: "Keep your other job posts" },
  { k: "90 days", v: "Replacement guarantee" },
  { k: "Net 15", v: "Invoiced on the first day" },
];

const FAQ = [
  {
    q: "Is my job posted publicly?",
    a: "No. Your posting stays private. We use it to understand the position and find candidates who fit, and candidates hear about it from us directly.",
  },
  {
    q: "Can I keep the job on other job boards?",
    a: "Yes. We're non-exclusive, so keep it on your website, LinkedIn, Indeed or anywhere else. Our fee only applies if you hire a candidate we introduced.",
  },
  {
    q: "What kinds of jobs can I post?",
    a: "Legal, finance and accounting, and senior leadership positions anywhere in the US. Every position is a direct hire: a permanent role on your team.",
  },
  {
    q: "What if our pay is below the market?",
    a: "You can still post the job. We'll tell you honestly how candidates are likely to see the pay, and what might help.",
  },
  {
    q: "What does it cost?",
    a: (
      <>
        Posting a job and seeing candidates is free. We work on a contingency basis with no upfront fees, so you only pay if
        you hire, invoiced on the first day of employment and due in 15 days, with our 90-day replacement guarantee.{" "}
        <Link href="/fees">See the fees and fee agreement</Link>.
      </>
    ),
  },
];

const WORKPLACE = ["On-site", "Hybrid", "Remote"] as const;

const STEP_LABELS = ["The job", "Description and pay", "Your details"] as const;
const STEP_HEADINGS = ["Start with the basics", "Describe the job", "Where should we send candidates?"] as const;

// Live preview only covers legal titles that match an existing `roles` entry (name match, plus a few close aliases).
const ROLE_ALIASES: Record<string, string> = {
  "litigation associate": "litigation-attorney",
  "civil litigation attorney": "litigation-attorney",
  "probate attorney": "estate-planning-attorney",
  "trusts and estates attorney": "estate-planning-attorney",
  "probate paralegal": "estate-planning-paralegal",
};
const PREVIEW_ROLE_BY_TITLE: Record<string, string> = (() => {
  const out: Record<string, string> = {};
  for (const o of ROLE_OPTIONS) {
    if (o.hint !== "Legal") continue;
    const key = o.label.toLowerCase();
    const hit = roles.find((r) => r.name.toLowerCase() === key);
    if (hit) out[o.value] = hit.slug;
    else if (ROLE_ALIASES[key]) out[o.value] = ROLE_ALIASES[key];
  }
  return out;
})();
const CITY_SLUG_BY_LABEL: Record<string, string> = Object.fromEntries(cities.map((c) => [`${c.name}, ${c.state}`, c.slug]));

/** Match the free-text location from a job link to a city in the list ("Austin, TX" or "Austin, Texas"). Null when none fits. */
function matchCity(location: string): string | null {
  const low = location.toLowerCase();
  for (const o of US_CITY_OPTIONS) {
    if (o.value === "Remote (US)") continue;
    if (low.includes(o.label.toLowerCase())) return o.value;
  }
  for (const o of US_CITY_OPTIONS) {
    if (o.value === "Remote (US)") continue;
    const [name] = o.label.split(", ");
    const state = (o.hint || "").toLowerCase();
    if (state && low.includes(name.toLowerCase()) && low.includes(state)) return o.value;
  }
  return null;
}

export function SubmitJobClient() {
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [text, setText] = useState("");
  const [payLo, setPayLo] = useState("");
  const [payHi, setPayHi] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState("");
  const stepHead = useRef<HTMLHeadingElement>(null);
  const stepChanged = useRef(false);

  // Job link helper: "Fetch details" reads the posting (POST /job-links/read) and prefills the form; nothing is saved by it
  const [linkOpen, setLinkOpen] = useState(false);
  const [jobLink, setJobLink] = useState("");
  const [fetching, setFetching] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [fetched, setFetched] = useState<{ job: JobLinkRead["job"] } | null>(null);
  // True while Company holds the company read from the link (so a new link may replace it, but never what the visitor typed)
  const companyAuto = useRef(false);
  const [payEdited, setPayEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const fetchCtrl = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  // Latest visitor choices, so an in-flight link read never overwrites something chosen while it was loading
  const latest = useRef({ role: "", city: "", payLo: "", payHi: "" });
  useEffect(() => {
    latest.current = { role, city, payLo, payHi };
  }, [role, city, payLo, payHi]);
  useEffect(() => () => fetchCtrl.current?.abort(), []);

  const roleOpt = ROLE_OPTIONS.find((o) => o.value === role);

  // Live preview: only for a legal title that maps to an existing role
  const previewRoleSlug = role ? PREVIEW_ROLE_BY_TITLE[role] ?? null : null;
  const previewCitySlug = city ? CITY_SLUG_BY_LABEL[city] ?? null : null;
  const previewRole = previewRoleSlug ? roles.find((r) => r.slug === previewRoleSlug) : undefined;
  const previewCity = previewCitySlug ? cities.find((c) => c.slug === previewCitySlug) : undefined;
  const matches = useMemo(() => {
    if (!previewRoleSlug) return [];
    const seat: ParsedSeat = { role: previewRoleSlug, city: previewCitySlug, years: "any", mode: "any", pay: null };
    return matchEnrichedCandidates(seat);
  }, [previewRoleSlug, previewCitySlug]);
  const query = [previewRole?.name, previewCity ? `in ${previewCity.name}` : ""].filter(Boolean).join(" ");
  const band = previewRoleSlug && previewCitySlug ? findBand(previewCitySlug, previewRoleSlug) : undefined;
  const lo = Number(payLo);
  const hi = Number(payHi);
  let verdict: { tone: "ok" | "low" | "high"; text: string } | null = null;
  if (band && (lo || hi)) {
    const top = hi || lo;
    if (top < band.b2[0]) verdict = { tone: "low", text: `Below the middle of the market. Mid-level candidates here expect ${fmt.range(band.b2)}.` };
    else if (top > band.b3[0]) verdict = { tone: "high", text: "Above market. Expect strong interest, including senior candidates." };
    else verdict = { tone: "ok", text: "In line with the market. Most candidates at this level will take the call." };
  }

  // Step focus and scroll: runs after the step changes (not on first render)
  useEffect(() => {
    if (!stepChanged.current) return;
    stepHead.current?.focus({ preventScroll: true });
    const card = document.getElementById("intake");
    if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
  }, [step]);

  const goTo = (n: 1 | 2 | 3) => {
    stepChanged.current = true;
    setStepError("");
    setSubmitError("");
    setStep(n);
  };
  const goBack = () => goTo(step === 3 ? 2 : 1);

  const goNext1 = () => {
    if (!role) return setStepError("Choose a job title.");
    if (!city) return setStepError("Choose a location.");
    if (!workplace) return setStepError("Choose a workplace type.");
    goTo(2);
  };

  const goNext2 = () => {
    if (fetching || busyRef.current) return;
    if (text.replace(/\s/g, "").length < 20) return setStepError("Add the job description, or fill it in from a job link.");
    if (!(lo > 0) || !(hi > 0)) return setStepError("Add the pay range.");
    if (lo > hi) return setStepError("The 'from' pay should be lower than the 'to' pay.");
    goTo(3);
  };

  const summary = `${role} · ${city} · ${workplace} · $${lo}k–$${hi}k`;

  const fetchDetails = async () => {
    const link = jobLink.trim();
    if (!link || busyRef.current) return;
    if (!/^https?:\/\/\S+$/i.test(link)) {
      setLinkError("Please paste a full link that starts with http:// or https://");
      return;
    }
    busyRef.current = true;
    setFetching(true);
    setLinkError("");
    const ctrl = new AbortController();
    fetchCtrl.current = ctrl;
    try {
      const res = await readJobLink(link, ctrl.signal);
      const j = res.job || {};
      setFetched({ job: j });
      if (j.company?.trim() && (!company.trim() || companyAuto.current)) {
        setCompany(j.company.trim());
        companyAuto.current = true;
      }
      if (j.description?.trim()) setText(j.description.trim());
      // Pay, location and title: only where the visitor has not chosen yet, and only with values from our lists
      const cur = latest.current;
      const isYear = !j.salary_period || j.salary_period === "year";
      if (isYear) {
        if (j.salary_min && !cur.payLo) setPayLo(String(Math.round(j.salary_min / 1000)));
        if (j.salary_max && !cur.payHi) setPayHi(String(Math.round(j.salary_max / 1000)));
        if (!cur.payLo && !cur.payHi) setPayEdited(false);
      }
      if (j.location && !cur.city) {
        const hit = matchCity(j.location);
        if (hit) setCity(hit);
      }
      if (j.job_title && !cur.role) {
        const t = j.job_title.trim().toLowerCase();
        const hit = ROLE_OPTIONS.find((o) => o.label.toLowerCase() === t);
        if (hit) setRole(hit.value);
      }
    } catch (err) {
      if (ctrl.signal.aborted && !(err instanceof OrionApiError)) {
        setLinkError("That took too long. Paste the posting below instead.");
      } else if (err instanceof OrionApiError && err.code === "unreadable_link") {
        setLinkError("We couldn't read that link. Paste the posting below.");
      } else if (err instanceof OrionApiError && err.code === "invalid_job_link") {
        setLinkError("That doesn't look like a link we can open. Please paste the full address of the posting.");
      } else if (err instanceof OrionApiError && err.status === 429) {
        setLinkError(friendlyError(err, "form"));
      } else if (err instanceof TypeError || (err instanceof DOMException && err.name === "AbortError")) {
        setLinkError("We couldn't read that link. Paste the posting below.");
      } else {
        setLinkError(friendlyError(err, "form"));
      }
    } finally {
      busyRef.current = false;
      setFetching(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      goNext1();
      return;
    }
    if (step === 2) {
      goNext2();
      return;
    }
    if (busyRef.current) return;
    if (!name.trim()) {
      setStepError("Please add your name.");
      return;
    }
    if (!isLeadEmail(email)) {
      setStepError("Please add a valid work email (e.g. name@yourfirm.com).");
      return;
    }
    if (!company.trim()) {
      setStepError("Please add your company name.");
      return;
    }
    setStepError("");
    busyRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const j = fetched?.job;
      const body: JobSubmissionInput = {
        email: email.trim(),
        company: company.trim(),
        name: name.trim(),
        job_link: jobLink.trim() || undefined,
        job_title: role,
        location: city,
        remote: workplace === "Remote" || city === "Remote (US)",
        experience: j?.experience || undefined,
        description: text.trim(),
        notes: [`Workplace: ${workplace}`, roleOpt?.hint ? `Industry: ${roleOpt.hint}` : ""].filter(Boolean).join("\n"),
        honeypot,
      };
      if (j && !payEdited && j.salary_period && j.salary_period !== "year" && (j.salary_min || j.salary_max)) {
        body.salary_min = j.salary_min ?? undefined;
        body.salary_max = j.salary_max ?? undefined;
        body.salary_period = j.salary_period as "month" | "hour";
      } else {
        body.salary_min = lo * 1000;
        body.salary_max = hi * 1000;
        body.salary_period = "year";
      }
      await submitJob(body);
      setSent(true); // 201 for "saved" and "pending" alike
    } catch (err) {
      if (err instanceof OrionApiError && err.status === 429) setSubmitError(friendlyError(err, "form"));
      else if (err instanceof OrionApiError && err.code === "invalid_job_link") setSubmitError("That job link doesn't look right. Please check it, or clear it and paste the posting.");
      else if (err instanceof OrionApiError && (err.code === "invalid_job" || err.code === "invalid_lead" || err.status === 400)) setSubmitError("Please check the details and try again.");
      else if (err instanceof OrionApiError && err.code === "unreadable_link") setSubmitError("We couldn't read that link. Please paste the posting in the box instead.");
      else if (err instanceof TypeError || (err instanceof DOMException && err.name === "AbortError")) setSubmitError("Couldn't send. Try again.");
      else setSubmitError(friendlyError(err, "form"));
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  };

  const pct = step === 1 ? "33%" : step === 2 ? "67%" : "100%";
  const shownError = stepError || (step === 3 ? submitError : "");

  const form = (
    <div className="pk-form sj-form" id="intake">
      {sent ? (
        <div className="pk-form-done" role="status">
          <span className="pk-form-done-ico" aria-hidden="true">
            <PkCheck size={28} />
          </span>
          <h3>Your job is posted with us.</h3>
          <p>
            <span>Thanks, {name.trim().split(/\s+/)[0]}. We have your {role} position in {city}, and we&apos;ll reply to {email.trim()} with candidates who fit.</span>
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <span className="pk-form-k">Free · Private · Non-exclusive</span>
          <h2 className="pk-form-h" tabIndex={-1} ref={stepHead} key={`h${step}`}>
            {STEP_HEADINGS[step - 1]}
          </h2>
          <div className="sj-step">
            <div className="sj-step-row">
              <span>Step {step} of 3: {STEP_LABELS[step - 1]}</span>
              <span className="sj-step-pct">{pct}</span>
            </div>
            <div className="sj-bar" aria-hidden="true">
              <i style={{ width: pct }} />
            </div>
          </div>

          <fieldset className="sj-lock" disabled={fetching || submitting}>
            <div className="sj-body">
              {step === 1 ? (
                <div className="sj-fields" key="step1">
                  <div className="pk-field">
                    <label htmlFor="sj-role">Job title</label>
                    <SearchSelect
                      id="sj-role"
                      options={ROLE_OPTIONS}
                      value={role}
                      onChange={(v) => {
                        setRole(v);
                        setStepError("");
                      }}
                      placeholder="Choose a job title"
                      searchPlaceholder="Search job titles"
                      required
                    />
                  </div>
                  <div className="pk-field">
                    <label htmlFor="sj-city">Location</label>
                    <SearchSelect
                      id="sj-city"
                      options={US_CITY_OPTIONS}
                      value={city}
                      onChange={(v) => {
                        setCity(v);
                        setStepError("");
                      }}
                      placeholder="Choose a city"
                      searchPlaceholder="Search US cities"
                      required
                    />
                  </div>
                  <div className="pk-field">
                    <label htmlFor="sj-workplace">Workplace type</label>
                    <select
                      id="sj-workplace"
                      className={workplace ? "" : "is-placeholder"}
                      value={workplace}
                      onChange={(e) => {
                        setWorkplace(e.target.value);
                        setStepError("");
                      }}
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
                </div>
              ) : step === 2 ? (
                <div className="sj-fields" key="step2">
                  <div className="pk-field">
                    <label htmlFor="sj-desc">Job description</label>
                    <button type="button" className="sj-linkbtn" aria-expanded={linkOpen} aria-controls="sj-linkrow" onClick={() => setLinkOpen((v) => !v)}>
                      Fill this in from a job link
                    </button>
                    {linkOpen && (
                      <div id="sj-linkrow" className="sj-linkwrap">
                        <div className="sj-link-row">
                          <input
                            id="sj-link"
                            type="url"
                            inputMode="url"
                            aria-label="Job link"
                            value={jobLink}
                            onChange={(e) => {
                              setJobLink(e.target.value);
                              setLinkError("");
                              setStepError("");
                            }}
                            placeholder="https://yourcompany.com/careers/job"
                          />
                          <button type="button" className="sj-fetch" onClick={fetchDetails} disabled={!jobLink.trim() || fetching}>
                            {fetching && <span className="sj-spin" aria-hidden="true" />}
                            Fetch details
                          </button>
                        </div>
                        {fetching && (
                          <p className="sj-reading" role="status">
                            Reading your posting, this can take up to 40 seconds
                          </p>
                        )}
                        {linkError && (
                          <p className="sj-error" role="alert">
                            {linkError}
                          </p>
                        )}
                      </div>
                    )}
                    <textarea
                      id="sj-desc"
                      value={text}
                      onChange={(e) => {
                        setText(e.target.value);
                        setStepError("");
                      }}
                      placeholder="Paste the job description, or describe the role in a few lines: experience, key duties, must-haves."
                      rows={4}
                    />
                  </div>
                  <div className="pk-field">
                    <label htmlFor="sj-lo">Base pay from ($k a year)</label>
                    <input
                      id="sj-lo"
                      inputMode="numeric"
                      placeholder="e.g. 90"
                      value={payLo}
                      onChange={(e) => {
                        setPayEdited(true);
                        setStepError("");
                        setPayLo(e.target.value.replace(/\D/g, ""));
                      }}
                    />
                  </div>
                  <div className="pk-field">
                    <label htmlFor="sj-hi">Base pay to ($k a year)</label>
                    <input
                      id="sj-hi"
                      inputMode="numeric"
                      placeholder="e.g. 120"
                      value={payHi}
                      onChange={(e) => {
                        setPayEdited(true);
                        setStepError("");
                        setPayHi(e.target.value.replace(/\D/g, ""));
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div key="step3">
                  <p className="sj-summary">
                    Your job: {summary}{" "}
                    <button type="button" className="sj-edit" onClick={() => goTo(1)}>
                      Edit
                    </button>
                  </p>
                  <div className="sj-fields">
                    <div className="pk-field">
                      <label htmlFor="sj-name">Full name</label>
                      <input id="sj-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setStepError(""); }} placeholder="Full name" autoComplete="name" />
                    </div>
                    <div className="pk-field">
                      <label htmlFor="sj-email">Work email</label>
                      <input id="sj-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setStepError(""); }} placeholder="you@yourcompany.com" autoComplete="email" />
                    </div>
                    <div className="pk-field">
                      <label htmlFor="sj-company">Company name</label>
                      <input
                        id="sj-company"
                        type="text"
                        value={company}
                        onChange={(e) => {
                          companyAuto.current = false;
                          setCompany(e.target.value);
                          setStepError("");
                        }}
                        placeholder="Company name"
                        autoComplete="organization"
                      />
                    </div>
                  </div>
                </div>
              )}
              <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
              {shownError && (
                <p className="sj-error sj-msg" role="alert">
                  {shownError}
                </p>
              )}
            </div>

            <div className="sj-foot">
              {step === 1 ? (
                <div className="sj-actions-1" key="foot1">
                  <button type="submit" className="sj-next">
                    <span>Continue</span>
                    <span aria-hidden="true" style={{ fontSize: 18 }}>→</span>
                  </button>
                </div>
              ) : (
                <div className="sj-actions" key={`foot${step}`}>
                  <button type="button" className="sj-back" onClick={goBack}>
                    ← Back
                  </button>
                  <button type="submit" className="sj-next" disabled={submitting || fetching} aria-busy={submitting}>
                    <span>{step === 2 ? "Continue" : submitting ? "Sending…" : "Post your job"}</span>
                    {!submitting && <span aria-hidden="true" style={{ fontSize: 15 }}>→</span>}
                  </button>
                </div>
              )}
              {step === 3 && <p className="pk-form-fine sj-reassure">No upfront fees. You only pay if you hire.</p>}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );

  return (
    <div className="sj">
      <PkHero
        eyebrow="Post a job · Free"
        title="Post a free job."
        accent="We'll find people who fit."
        lead="Tell us about the position in three short steps. We speak with candidates who match and send you their resumes. Posting is free, and you only pay if you hire."
        trustItems={["No upfront fees", "Non-exclusive", "You only pay if you hire", "90-day replacement guarantee"]}
        side={form}
      />

      {/* MATCHES + MARKET PAY: only for a legal title that maps to an existing role */}
      {previewRole && (
        <PkSection
          tone="light"
          kicker="Live preview"
          title={`${matches.length} ${matches.length === 1 ? "candidate matches" : "candidates match"}`}
          accent="your job right now."
          lead={`Based on ${previewRole.name.toLowerCase()} in ${previewCity?.name || "the US"}. Updates as you fill in the form.`}
        >
          <div className="sj-preview">
            <aside className="sj-market">
              <span className="sj-market-k">Market base pay</span>
              <p className="sj-market-t">{previewCity ? `${previewRole.name} · ${previewCity.name}` : previewRole.name}</p>
              {band && previewCitySlug ? (
                <>
                  <ul>
                    <li>
                      <span>1–3 years</span>
                      <b>{fmt.range(band.b1)}</b>
                    </li>
                    <li>
                      <span>4–7 years</span>
                      <b>{fmt.range(band.b2)}</b>
                    </li>
                    <li>
                      <span>8+ years</span>
                      <b>{fmt.range(band.b3)}</b>
                    </li>
                  </ul>
                  <p className="sj-market-med">
                    Median <b>{fmt.k(band.median)}</b>
                  </p>
                  {verdict ? (
                    <p className={`sj-verdict is-${verdict.tone}`}>{verdict.text}</p>
                  ) : (
                    <p className="sj-verdict">Add your pay range in the form to see where it sits.</p>
                  )}
                  <Link href={`/salaries?role=${previewRoleSlug}&city=${previewCitySlug}`} className="sj-market-link">
                    Full salary guide <PkArrow size={14} />
                  </Link>
                </>
              ) : (
                <p className="sj-verdict">We don&apos;t publish a band for this role and city yet. We&apos;ll share what we see.</p>
              )}
            </aside>

            <div className="sj-matches">
              {matches.length > 0 ? (
                <>
                  <div className="sj-cards">
                    {matches.slice(0, 4).map(({ candidate, notes, warn }) => (
                      <CandidateDossierCard
                        key={candidate.id}
                        c={candidate}
                        notes={notes}
                        warn={warn}
                        actionLabel="See resume"
                        action={{ href: `/find-candidates?q=${encodeURIComponent(query)}&c=${candidate.id}` }}
                      />
                    ))}
                  </div>
                  {matches.length > 2 && (
                    <Link href={`/find-candidates?q=${encodeURIComponent(query)}`} className="sj-all">
                      See all {matches.length} on Find candidates <PkArrow size={14} />
                    </Link>
                  )}
                </>
              ) : (
                <div className="sj-none">
                  <h3>No exact match right now. We may still have someone for you.</h3>
                  <p>We often find candidates beyond what&apos;s listed here. Post your job and we&apos;ll look through our network. We reply quickly.</p>
                  <a href="#intake" className="pk-btn is-dark">
                    Post your job
                  </a>
                </div>
              )}
            </div>
          </div>
        </PkSection>
      )}

      {/* PROCESS + TERMS */}
      <PkSection tone="dark" kicker="How it works" title="From posting to start date," accent="in four steps.">
        <PkSteps steps={STEPS} />
        <PkTerms items={TERMS} link={{ label: "Fees and fee agreement", href: "/fees" }} />
      </PkSection>

      {/* FAQ */}
      <PkSection tone="light">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Questions
            </span>
            <h2 className="pk-h2">
              Before you <em>post.</em>
            </h2>
            <p className="pk-sec-lead">
              No job description yet? Start from a <Link href="/hiring-kit">hiring kit</Link>, or describe the role in your own words in step 2.
            </p>
          </div>
          <PkFaq items={FAQ} />
        </div>
      </PkSection>
    </div>
  );
}
