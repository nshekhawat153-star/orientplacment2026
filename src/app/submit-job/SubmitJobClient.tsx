"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./submit-job.css";
import { roles, cities, findBand, fmt, parsePosting, reviews as allReviews } from "@/data";
import { GMark } from "@/components/icons";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";

// Job title dropdown shows titles only; the industry stays in the data for the CRM notes (owner, 9 Dec 2026).
const ROLE_SELECT_OPTIONS = ROLE_OPTIONS.map(({ value, label }) => ({ value, label }));
import { matchEnrichedCandidates, ParsedSeat } from "@/app/find-candidates/candidateData";
import { CandidateDossierCard } from "@/components/CandidateDossierCard";
import { SearchSelect } from "@/components/SearchSelect";
import { OrionApiError, friendlyError, readJobLink, submitJob, type JobLinkRead, type JobSubmissionInput } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { PkHero, PkCheck, PkArrow } from "@/components/PageKit";

const WHEN = [
  { t: "A particular school or training", d: "You need someone from a certain law school, accounting program or leadership background." },
  { t: "A niche specialty", d: "A narrow practice area, a finance specialty like audit or FP&A, or a rare industry." },
  { t: "A specific system or licence", d: "A bar admission, a CPA licence or a system like NetSuite the role can't do without." },
];

const ICON_PROPS = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const WHEN_ICONS = [
  // graduation cap
  <svg key="cap" {...ICON_PROPS}><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" /><path d="M22 9v6" /></svg>,
  // target
  <svg key="target" {...ICON_PROPS}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></svg>,
  // certificate with ribbon
  <svg key="cert" {...ICON_PROPS}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M7 8.5h10M7 12h5" /><path d="M15.5 16l-1 5 2.5-1.6L19.5 21l-1-5" /></svg>,
];

const STEPS = [
  { t: "Share your job description", d: "Tell us exactly what you need, including the details a search can't capture. It's free and stays private.", tag: "Free" },
  { t: "We search for your needs", d: "We reach out to people who match and speak with each of them before you see anyone.", tag: "Screened" },
  { t: "See who fits", d: "We send resumes with names removed, so you can judge the experience first. Seeing them commits you to nothing.", tag: "No commitment" },
  { t: "Hire, then pay", d: "Sign our fee agreement to meet someone. You only pay if you hire and they start, invoiced on their first day and due in 15 days.", tag: "Net 15" },
];

const TERMS: Array<{ t: string; d: React.ReactNode }> = [
  { t: "Contingency basis", d: "No upfront fees or retainer. You only pay if you hire our candidate and they start working for you." },
  { t: "Invoiced on the first day", d: "One placement fee, invoiced on their first day of employment and due in 15 days." },
  {
    t: "90-day replacement guarantee",
    d: (
      <>
        If your hire resigns or is let go within 90 days, we search again at no extra fee. Full conditions are in the <Link href="/fees">fee agreement</Link>.
      </>
    ),
  },
  { t: "Non-exclusive", d: "Keep your own job posts or other recruiters going. You don't have to choose." },
  { t: "Direct hire only", d: "Permanent positions on your team. We don't place temp or contract staff." },
];

const NEXT = [
  "We read your job description and note what matters most.",
  "We find and talk with candidates who match.",
  "You decide who to meet, and when.",
];

const FAQ = [
  {
    q: "When should I use this instead of searching candidates?",
    a: (
      <>
        When you have needs our <Link href="/find-candidates">candidate search</Link> can&apos;t capture, like a particular school, a niche practice area or a certain system. Share the details and we&apos;ll find people who match.
      </>
    ),
  },
  {
    q: "Is my job description shared publicly?",
    a: "No. It stays private. We use it to find candidates who fit, and candidates hear about the position from us directly.",
  },
  {
    q: "Can I keep the job on other job boards?",
    a: "Yes. We're non-exclusive, so keep it on your website, LinkedIn, Indeed or anywhere else. Our fee only applies if you hire a candidate we introduced.",
  },
  {
    q: "What kinds of positions can you help with?",
    a: "Legal, finance and accounting, and senior leadership positions anywhere in the US. Every position is a direct hire: a permanent role on your team.",
  },
  {
    q: "What if our pay is below the market?",
    a: "You can still share the job. We'll tell you honestly how candidates are likely to see the pay, and what might help.",
  },
  {
    q: "What does it cost?",
    a: (
      <>
        Sharing a job description and seeing candidates is free. We work on a contingency basis with no upfront fees, so you only pay if
        you hire, invoiced on the first day of employment and due in 15 days, with our 90-day replacement guarantee.{" "}
        <Link href="/fees">See the fees and fee agreement</Link>.
      </>
    ),
  },
];

const WORKPLACE = ["On-site", "Hybrid", "Remote"] as const;

const STEP_LABELS = ["Your job description", "Job details", "Your details"] as const;
const STEP_HEADINGS = ["Share your job description", "Check the job details", "Where should we send candidates?"] as const;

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

/** Longest role title (never a catch-all "Other ...") that appears as whole words in the text. */
const ROLE_BY_LENGTH = ROLE_OPTIONS.filter((o) => !/^other\b/i.test(o.label)).sort((a, b) => b.label.length - a.label.length);
function roleFromText(text: string): string {
  const low = ` ${text.toLowerCase().replace(/[^a-z0-9&/+.' -]+/g, " ")} `;
  for (const o of ROLE_BY_LENGTH) {
    const l = o.label.toLowerCase();
    let i = low.indexOf(l);
    while (i !== -1) {
      const before = low[i - 1];
      const after = low[i + l.length];
      if (!/[a-z0-9]/.test(before || " ") && !/[a-z0-9]/.test(after || " ")) return o.value;
      i = low.indexOf(l, i + 1);
    }
  }
  return "";
}

function matchRole(title: string | null | undefined, slug?: string): string {
  const t = (title || "").trim().toLowerCase();
  if (t) {
    const hit = ROLE_OPTIONS.find((o) => o.label.toLowerCase() === t);
    if (hit) return hit.value;
  }
  if (slug) {
    const r = roles.find((x) => x.slug === slug);
    const hit = r && ROLE_OPTIONS.find((o) => o.label.toLowerCase() === r.name.toLowerCase());
    if (hit) return hit.value;
  }
  return "";
}


// Employer reviews shown on this page (verbatim from src/data reviews; names match across sources).
const REVIEW_ITEMS = [
  { id: "travis-bowen", byline: "Bowen Law Group", initials: "TB", highlights: ["successfully placed 2 new team members", "excellent at follow-up"] },
  { id: "brett-zimmerman", byline: "Zimmerman Law Firm", initials: "BZ", highlights: ["finding me a perfect candidate", "above and beyond with his follow up"] },
  { id: "daffner-law", byline: "Google review", initials: "DL", highlights: ["highly recommended"] },
];

function MarkedQuote({ text, phrases }: { text: string; phrases: string[] }) {
  const usable = phrases.filter((p) => text.includes(p));
  if (!usable.length) return <>{text}</>;
  const re = new RegExp(`(${usable.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return (
    <>
      {text.split(re).map((part, i) =>
        usable.includes(part) ? <mark key={i} className="sj-rv-mark">{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>
      )}
    </>
  );
}

function Reviews() {
  const items = REVIEW_ITEMS.map((it) => ({ it, rv: allReviews.find((x) => x.id === it.id) })).filter(
    (x): x is { it: (typeof REVIEW_ITEMS)[number]; rv: NonNullable<typeof x.rv> } => Boolean(x.rv)
  );
  return (
    <section className="sj-rv-sec">
      <div className="sj-rv-wrap">
        <div className="sj-rv-head">
          <h2 className="sj-h2">What employers <em>say about us.</em></h2>
          <p className="sj-rv-sub">Kind words from employers who hired through Orion.</p>
          <div className="sj-rv-pill">
            <GMark />
            <span className="sj-rv-stars-sm" aria-hidden="true">★★★★★</span>
            <b>5.0 Rating</b>
            <span className="sj-rv-count">(60 Google reviews)</span>
          </div>
        </div>
        <div className="sj-rv-grid">
          {items.map(({ it, rv }) => (
            <figure key={rv.id} className="sj-rv-card">
              <div className="sj-rv-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote className="sj-rv-quote">
                “<MarkedQuote text={rv.quote} phrases={it.highlights} />”
              </blockquote>
              <figcaption className="sj-rv-attr">
                <span className="sj-rv-avatar" aria-hidden="true">{it.initials}</span>
                <div className="sj-rv-who">
                  <div className="sj-rv-name">{rv.name}</div>
                  <div className="sj-rv-byline">{it.byline}</div>
                </div>
                <span className="sj-rv-g" title="Google review"><GMark /></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SubmitJobClient() {
  // Step 1: the posting (link or pasted description)
  const [jobLink, setJobLink] = useState("");
  const [pasted, setPasted] = useState("");
  const [fetching, setFetching] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [fetched, setFetched] = useState<{ job: JobLinkRead["job"] } | null>(null);
  // Key of the input that step 2 was last prefilled from, so Back then Continue does not wipe the visitor's edits
  const prefilledFrom = useRef("");
  const [description, setDescription] = useState("");

  // Step 2: job details
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [payLo, setPayLo] = useState("");
  const [payHi, setPayHi] = useState("");

  // Step 3: contact
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // True while Company holds the company read from the link (so a new link may replace it, but never what the visitor typed)
  const companyAuto = useRef(false);

  const [sent, setSent] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState("");
  const stepHead = useRef<HTMLHeadingElement>(null);
  const stepChanged = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const fetchCtrl = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  useEffect(() => () => fetchCtrl.current?.abort(), []);

  const roleOpt = ROLE_OPTIONS.find((o) => o.value === role);

  const lo = Number(payLo) || 0;
  const hi = Number(payHi) || 0;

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

  /** Fill step 2 from what step 1 produced. Only values that match our lists are used; the rest stay empty. */
  const prefillFromLink = (j: JobLinkRead["job"]) => {
    setDescription((j.description || "").trim());
    setRole(matchRole(j.job_title) || roleFromText(`${j.job_title || ""}. ${j.description || ""}`));
    let c = j.location ? matchCity(j.location) : null;
    if (!c && (j.remote === true || /\bremote\b/i.test(j.location || ""))) c = "Remote (US)";
    setCity(c || "");
    const wt = (j.workplace_type || "").toLowerCase();
    setWorkplace(
      wt.includes("hybrid") ? "Hybrid" : wt.includes("remote") ? "Remote" : /on-?site|in-?office|in-?person/.test(wt) ? "On-site" : j.remote === true ? "Remote" : "",
    );
    // Only a yearly range is prefilled; hourly or monthly pay is left for the visitor to enter
    const isYear = !j.salary_period || j.salary_period === "year";
    setPayLo(isYear && j.salary_min ? String(Math.round(j.salary_min / 1000)) : "");
    setPayHi(isYear && j.salary_max ? String(Math.round(j.salary_max / 1000)) : "");
    if (j.company?.trim() && (!company.trim() || companyAuto.current)) {
      setCompany(j.company.trim());
      companyAuto.current = true;
    }
  };

  const prefillFromText = (text: string) => {
    const p = parsePosting(text);
    setDescription(text.trim());
    const slugCity = p.city ? cities.find((c) => c.slug === p.city) : undefined;
    const cityLabel = slugCity ? `${slugCity.name}, ${slugCity.state}` : "";
    setCity(US_CITY_OPTIONS.some((o) => o.value === cityLabel) ? cityLabel : "");
    setRole(matchRole(null, p.role) || roleFromText(text));
    const low = text.toLowerCase();
    setWorkplace(
      p.mode === "hybrid" ? (/hybrid/.test(low) || !/\bremote\b/.test(low) ? "Hybrid" : "Remote") : p.mode === "on-site" ? "On-site" : "",
    );
    setPayLo(p.lo ? String(p.lo) : "");
    setPayHi(p.hi ? String(p.hi) : "");
    setFetched(null);
  };

  const goNext1 = async () => {
    if (fetching || busyRef.current) return;
    const link = jobLink.trim();
    const text = pasted.trim();
    if (!link && !text) return setStepError("Add a job link or paste the job description.");
    if (link && !/^https?:\/\/\S+$/i.test(link)) return setStepError("Please paste a full link that starts with http:// or https://");
    if (text) {
      if (text.replace(/\s/g, "").length < 20) return setStepError("Paste the job description (a few lines is fine).");
      const key = `paste:${text}`;
      if (prefilledFrom.current !== key) {
        prefillFromText(text);
        prefilledFrom.current = key;
      }
      return goTo(2);
    }
    const key = `link:${link}`;
    if (prefilledFrom.current === key) return goTo(2);
    busyRef.current = true;
    setFetching(true);
    setLinkError("");
    setStepError("");
    const ctrl = new AbortController();
    fetchCtrl.current = ctrl;
    try {
      const res = await readJobLink(link, ctrl.signal);
      const j = res.job || {};
      setFetched({ job: j });
      prefillFromLink(j);
      prefilledFrom.current = key;
      goTo(2);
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

  const goNext2 = () => {
    if (!role) return setStepError("Choose a job title.");
    if (!city) return setStepError("Choose a location.");
    if (!workplace) return setStepError("Choose a workplace type.");
    if (!(lo > 0) || !(hi > 0)) return setStepError("Add the pay range.");
    if (lo > hi) return setStepError("The 'from' pay should be lower than the 'to' pay.");
    goTo(3);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      void goNext1();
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
    if (phone.replace(/\D/g, "").length < 10) {
      setStepError("Please add a valid phone number.");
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
        phone: phone.trim(),
        job_link: jobLink.trim() || undefined,
        job_title: role,
        location: city,
        remote: workplace === "Remote" || city === "Remote (US)",
        experience: j?.experience || undefined,
        description: description.trim() || undefined,
        notes: [`Workplace: ${workplace}`, roleOpt?.hint ? `Industry: ${roleOpt.hint}` : ""].filter(Boolean).join("\n"),
        honeypot,
      };
      body.salary_min = lo * 1000;
      body.salary_max = hi * 1000;
      body.salary_period = "year";
      await submitJob(body);
      setSent(true); // 201 for "saved" and "pending" alike
    } catch (err) {
      if (err instanceof OrionApiError && err.status === 429) setSubmitError(friendlyError(err, "form"));
      else if (err instanceof OrionApiError && err.code === "invalid_job_link") setSubmitError("That job link doesn't look right. Please check it, or clear it and paste the description.");
      else if (err instanceof OrionApiError && (err.code === "invalid_job" || err.code === "invalid_lead" || err.status === 400)) setSubmitError("Please check the details and try again.");
      else if (err instanceof OrionApiError && err.code === "unreadable_link") setSubmitError("We couldn't read that link. Please go back and paste the description in the box instead.");
      else if (err instanceof TypeError || (err instanceof DOMException && err.name === "AbortError")) setSubmitError("Couldn't send. Try again.");
      else setSubmitError(friendlyError(err, "form"));
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  };

  const goToForm = () => {
    const card = document.getElementById("intake");
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      const first = card.querySelector<HTMLElement>("input:not([name=honeypot]), textarea, select, .ss-trigger");
      first?.focus({ preventScroll: true });
    }, 450);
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
          <h3>We&apos;re on it.</h3>
          <p>
            Thanks, {name.trim().split(/\s+/)[0]}. We&apos;ll look for <span>{role}</span> candidates in <span>{city}</span> who match what you need, and reply to <span>{email.trim()}</span> with the ones who fit.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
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
                <div className="sj-fields sj-fields-1" key="step1">
                  <div className="pk-field">
                    <label htmlFor="sj-link">Job link</label>
                    <input
                      id="sj-link"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      value={jobLink}
                      onChange={(e) => {
                        setJobLink(e.target.value);
                        setLinkError("");
                        setStepError("");
                      }}
                      placeholder="https://yourcompany.com/careers/job-title"
                    />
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
                  <div className="sj-or" aria-hidden="true">
                    <span>or</span>
                  </div>
                  <div className="pk-field sj-grow">
                    <label htmlFor="sj-paste">Job description</label>
                    <textarea
                      id="sj-paste"
                      value={pasted}
                      onChange={(e) => {
                        setPasted(e.target.value);
                        setStepError("");
                      }}
                      placeholder="Paste the job description, including anything specific: schools, certifications, systems, practice areas."
                    />
                  </div>
                </div>
              ) : step === 2 ? (
                <div className="sj-fields sj-fields-2" key="step2">
                  <div className="pk-field">
                    <label htmlFor="sj-role">Job title</label>
                    <SearchSelect
                      id="sj-role"
                      options={ROLE_SELECT_OPTIONS}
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
                  <div className="pk-field">
                    <label htmlFor="sj-lo">Pay range ($k a year)</label>
                    <div className="sj-payrow">
                      <input
                        id="sj-lo"
                        inputMode="numeric"
                        placeholder="From"
                        aria-label="Pay from, in thousands of dollars a year"
                        value={payLo}
                        onChange={(e) => {
                          setPayLo(e.target.value.replace(/\D/g, ""));
                          setStepError("");
                        }}
                      />
                      <span aria-hidden="true">–</span>
                      <input
                        id="sj-hi"
                        inputMode="numeric"
                        placeholder="To"
                        aria-label="Pay to, in thousands of dollars a year"
                        value={payHi}
                        onChange={(e) => {
                          setPayHi(e.target.value.replace(/\D/g, ""));
                          setStepError("");
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="sj-step3" key="step3">
                  <div className="sj-fields sj-fields-3">
                    <div className="pk-field">
                      <label htmlFor="sj-name">Full name</label>
                      <input id="sj-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setStepError(""); }} placeholder="Full name" autoComplete="name" />
                    </div>
                    <div className="pk-field">
                      <label htmlFor="sj-email">Work email</label>
                      <input id="sj-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setStepError(""); }} placeholder="you@yourcompany.com" autoComplete="email" />
                    </div>
                    <div className="pk-field">
                      <label htmlFor="sj-phone">Phone number</label>
                      <input id="sj-phone" type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setStepError(""); }} placeholder="e.g. (305) 555-0123" autoComplete="tel" />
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
                <p className="sj-msg" role="alert">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{shownError}</span>
                </p>
              )}
            </div>

            <div className="sj-foot">
              {step === 1 ? (
                <div className="sj-actions-1" key="foot1">
                  <button type="submit" className="sj-next" disabled={fetching} aria-busy={fetching}>
                    {fetching && <span className="sj-spin" aria-hidden="true" />}
                    <span>Continue</span>
                    {!fetching && <span aria-hidden="true" style={{ fontSize: 18 }}>→</span>}
                  </button>
                </div>
              ) : (
                <div className="sj-actions" key={`foot${step}`}>
                  <button type="button" className="sj-back" onClick={goBack}>
                    ← Back
                  </button>
                  <button type="submit" className="sj-next" disabled={submitting} aria-busy={submitting}>
                    <span>{step === 2 ? "Continue" : submitting ? "Sending…" : "Get my candidates"}</span>
                    {!submitting && <span aria-hidden="true" style={{ fontSize: 15 }}>→</span>}
                  </button>
                </div>
              )}
              {step === 3 && (
                <p className="pk-form-fine sj-reassure">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>No upfront fees. You only pay if you hire.</span>
                </p>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );

  return (
    <div className="sj">
      <PkHero
        eyebrow="For hard-to-fill positions"
        title="Need someone specific?"
        accent="We'll find them for you."
        lead={
          <>
            If our candidate search doesn&apos;t show the right fit, tell us about the job. A particular school, a niche practice area, a specific system: <b className="sj-hl">share the details</b> and we&apos;ll find <b className="sj-hl">candidates who match</b>. <b className="sj-hl">You only pay if you hire</b>.
          </>
        }
        trustItems={["No upfront fees", "Non-exclusive", "You only pay if you hire", "90-day replacement guarantee"]}
        side={form}
      />

      {/* WHEN TO USE THIS */}
      <section className="sj-sec is-paper">
        <div className="sj-wrap">
          <div className="sj-when">
            <div className="sj-when-copy">
              <div className="sj-head">
                <span className="sj-kicker"><span aria-hidden="true" />When to use this</span>
                <h2 className="sj-h2">For the hire a search <em>can&apos;t capture.</em></h2>
                <p className="sj-lead">Our candidate search works well for most roles. When the details matter more, tell us here.</p>
              </div>
              <Link href="/find-candidates" className="sj-textlink">
                Prefer to look yourself? Search our candidates <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="sj-when-list">
              {WHEN.map((w, i) => (
                <li key={w.t} className="sj-when-row">
                  <span className="sj-when-ico" aria-hidden="true">{WHEN_ICONS[i]}</span>
                  <div>
                    <h3>{w.t}</h3>
                    <p>{w.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* MATCHES + MARKET PAY: only for a legal title that maps to an existing role */}
      {previewRole && (
        <section className="sj-sec is-white">
          <div className="sj-wrap">
            <div className="sj-head">
              <span className="sj-kicker"><span aria-hidden="true" />Live preview</span>
              <h2 className="sj-h2">
                {matches.length} {matches.length === 1 ? "candidate matches" : "candidates match"} <em>your job right now.</em>
              </h2>
              <p className="sj-lead">{`Based on ${role} in ${previewCity?.name || "the US"}. Updates as you fill in the form.`}</p>
            </div>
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
                  <p>We often find candidates beyond what&apos;s listed here. Share your job description and we&apos;ll look through our network. We reply quickly.</p>
                  <a href="#intake" className="pk-btn is-dark">
                    Get my candidates
                  </a>
                </div>
              )}
            </div>
          </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="sj-sec is-blue">
        <div className="sj-wrap">
          <div className="sj-head">
            <span className="sj-kicker"><span aria-hidden="true" />How it works</span>
            <h2 className="sj-h2">From job description to start date, <em>in four steps.</em></h2>
          </div>
          <ol className="sj-steps">
            {STEPS.map((st, i) => (
              <li key={st.t} className="sj-stepcard">
                <span className="sj-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{st.t}</h3>
                <p>{st.d}</p>
                <span className="sj-tag">{st.tag}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* REVIEWS */}
      <Reviews />

      {/* OUR TERMS */}
      <section className="sj-sec is-dark">
        <div className="sj-wrap">
          <div className="sj-head">
            <span className="sj-kicker"><span aria-hidden="true" />Our terms</span>
            <h2 className="sj-h2">Clear terms, <em>before you meet anyone.</em></h2>
            <p className="sj-lead">No surprises. Here&apos;s how working with us is set up.</p>
          </div>
          <ul className="sj-terms">
            {TERMS.map((t) => (
              <li key={t.t} className="sj-tile">
                <h3>{t.t}</h3>
                <p>{t.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="sj-sec is-white">
        <div className="sj-wrap">
          <div className="sj-faq-wrap">
            <div className="sj-head sj-faq-head">
              <span className="sj-kicker"><span aria-hidden="true" />Questions</span>
              <h2 className="sj-h2">Before you <em>start.</em></h2>
              <p className="sj-lead">
                Not sure what to include? Start from a <Link href="/hiring-kit">hiring kit</Link>, or describe the role in your own words.
              </p>
            </div>
            <div className="sj-faq">
              {FAQ.map((f, i) => (
                <details key={f.q} className="sj-faq-item" open={i === 0}>
                  <summary>
                    <h3>{f.q}</h3>
                    <span className="sj-faq-ico" aria-hidden="true" />
                  </summary>
                  <div className="sj-faq-a">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="sj-closing">
        <div className="sj-wrap sj-closing-wrap">
          <div className="sj-closing-copy">
            <span className="sj-kicker"><span aria-hidden="true" />Ready when you are</span>
            <h2 className="sj-h2">Tell us exactly <em>who you need.</em></h2>
            <p className="sj-lead">Share the job description and we&apos;ll take it from there. We reply quickly, and you only pay if you hire.</p>
            <ul className="sj-checks">
              {["No upfront fees", "90-day replacement guarantee", "Non-exclusive", "Direct hire only"].map((t) => (
                <li key={t}>
                  <PkCheck /> {t}
                </li>
              ))}
            </ul>
            <button type="button" className="sj-cta" onClick={goToForm}>
              Share your job description <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="sj-next-card">
            <h3>What happens next</h3>
            <ol>
              {NEXT.map((n, i) => (
                <li key={n}>
                  <span>{i + 1}</span>
                  <p>{n}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
