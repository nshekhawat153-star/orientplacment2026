"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./submit-job.css";
import { roles, cities, findBand, findRole, findCity, fmt, samplePosting, parsePosting, trust } from "@/data";
import { matchEnrichedCandidates, ParsedSeat } from "@/app/find-candidates/candidateData";
import { CandidateDossierCard } from "@/components/CandidateDossierCard";
import { OrionApiError, friendlyError, readJobLink, submitJob, type JobLinkRead, type JobSubmissionInput } from "@/lib/orion-api";
import { isLeadEmail } from "@/lib/crm-lead";
import { PkHero, PkSection, PkSteps, PkTerms, PkFaq, PkCallCard, PkCheck, PkArrow } from "@/components/PageKit";

const STEPS = [
  { t: "Submit an open position", d: "Paste the posting or a few lines. It stays private and is never published.", tag: "Free" },
  { t: "Review redacted resumes", d: "Jon sends screened candidates with redacted resumes that fit the open role and the pay.", tag: "Redacted resumes" },
  { t: "Interview who you like", d: "We set up the calls with your partners. We share the candidate's details once the fee agreement is in place, and only with the candidate's approval.", tag: "We schedule" },
  { t: "Pay only if you hire", d: "One fee, invoiced on the first day of employment and due in 15 days. 90-day replacement guarantee.", tag: "Net 15" },
];

const TERMS = [
  { k: "$0", v: "To submit or review redacted resumes" },
  { k: "Non-exclusive", v: "Keep your other channels" },
  { k: "90 days", v: "Replacement guarantee" },
  { k: "Net 15", v: "Invoiced on first day" },
];

const FAQ = [
  {
    q: "Is our posting published anywhere?",
    a: "No. We keep it confidential and never publish it. We only use it to understand what you need, so we can match candidates well. Candidates only see a general practice summary until the fee agreement is in place.",
  },
  {
    q: "Can we keep the job on other boards?",
    a: "Yes, of course. We're non-exclusive, so keep your listing on your firm's website, LinkedIn, Indeed or state bar boards. Our fee only applies if you hire a candidate we introduced.",
  },
  {
    q: "What if our pay is below the market?",
    a: "You can still send us your open role. We'll look at the Texas market for your role and give you honest guidance on which candidates might consider it, plus small tweaks or bonuses that could help.",
  },
  {
    q: "What are Orion's fees, and how does the fee agreement work?",
    a: (
      <>
        There&apos;s no fee to submit a job or to read redacted resumes. We work on a contingency basis, with no upfront
        fees. You only pay if you hire, invoiced on the first day of employment and due in 15 days, with our 90-day
        replacement guarantee. <Link href="/fees">See the fees and fee agreement</Link>.
      </>
    ),
  },
];

const YEARS_LABEL: Record<ParsedSeat["years"], string> = { any: "", "1-3": "1–3 yrs", "3-6": "4–7 yrs", "6+": "8+ yrs" };

export function SubmitJobClient() {
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [payLo, setPayLo] = useState("");
  const [payHi, setPayHi] = useState("");
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  // Job link: "Fetch details" reads the posting (POST /job-links/read) and prefills the form; nothing is saved by it
  const [jobLink, setJobLink] = useState("");
  const [fetching, setFetching] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [fetched, setFetched] = useState<{ chips: string[]; job: JobLinkRead["job"] } | null>(null);
  const [payEdited, setPayEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const fetchCtrl = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  useEffect(() => () => fetchCtrl.current?.abort(), []);

  // Read the posting as the user types; explicit selects win over what we read.
  // parsePosting is built for job postings (it reads "4 to 7 years", "$120,000 – $140,000", etc.)
  const parsed = useMemo(() => {
    const p = parsePosting(text);
    const years: ParsedSeat["years"] = !p.found.years ? "any" : p.years === "b1" ? "1-3" : p.years === "b2" ? "3-6" : "6+";
    return {
      role: p.found.role ? p.role || null : null,
      city: p.found.city ? p.city || null : null,
      years,
      mode: (p.mode || "any") as ParsedSeat["mode"],
      pay: p.found.pay ? p.hi ?? null : null,
      lo: p.found.pay ? p.lo ?? null : null,
    };
  }, [text]);
  const seat: ParsedSeat = {
    role: role || parsed.role,
    city: city || parsed.city,
    years: parsed.years,
    mode: parsed.mode,
    pay: payHi ? Number(payHi) : parsed.pay,
  };

  const roleObj = findRole(seat.role || "");
  const cityObj = findCity(seat.city || "");
  const chips = [
    roleObj?.name,
    cityObj ? `${cityObj.name}, ${cityObj.state}` : null,
    YEARS_LABEL[seat.years] || null,
    seat.pay ? (parsed.lo && parsed.lo !== seat.pay && !payHi ? `$${parsed.lo}k–$${seat.pay}k` : `≤ $${seat.pay}k`) : null,
    seat.mode !== "any" ? (seat.mode === "on-site" ? "On-site" : seat.mode === "hybrid" ? "Hybrid" : "Remote") : null,
  ].filter(Boolean) as string[];

  // Preview: who is open for this open position right now
  const previewSeat: ParsedSeat = { ...seat, role: seat.role || "estate-planning-attorney", city: seat.city || "houston-tx" };
  const matches = useMemo(
    () => matchEnrichedCandidates(previewSeat),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [previewSeat.role, previewSeat.city, previewSeat.years, previewSeat.mode, previewSeat.pay]
  );
  const previewRole = findRole(previewSeat.role!);
  const previewCity = findCity(previewSeat.city!);
  const query = [previewRole?.name, previewCity ? `in ${previewCity.name}` : "", seat.pay ? `up to $${seat.pay}k` : ""]
    .filter(Boolean)
    .join(" ");

  // Market pay for the open position
  const band = findBand(previewSeat.city!, previewSeat.role!);
  const lo = payLo ? Number(payLo) : parsed.lo;
  const hi = payHi ? Number(payHi) : seat.pay;
  let verdict: { tone: "ok" | "low" | "high"; text: string } | null = null;
  if (band && (lo || hi)) {
    const top = hi || lo!;
    if (top < band.b2[0]) verdict = { tone: "low", text: `Below the middle of the market. Mid-level candidates here expect ${fmt.range(band.b2)}.` };
    else if (top > band.b3[0]) verdict = { tone: "high", text: "Above market. Expect strong interest, including senior candidates." };
    else verdict = { tone: "ok", text: "In line with the market. Most candidates at this level will take the call." };
  }

  const canSend = !!(isLeadEmail(email) && firm.trim() && (text.trim() || role || jobLink.trim()));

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
      const chips: string[] = [];
      if (j.job_title) chips.push(j.job_title);
      if (j.company) chips.push(j.company);
      if (j.location) chips.push(j.location);
      if (j.workplace_type) chips.push(j.workplace_type);
      else if (typeof j.remote === "boolean") chips.push(j.remote ? "Remote" : "On-site or hybrid");
      if (j.salary_text) chips.push(j.salary_text);
      else if (j.salary_min || j.salary_max) {
        const per = j.salary_period === "hour" ? "/hr" : j.salary_period === "month" ? "/mo" : "";
        const f = (n: number) => (j.salary_period === "hour" ? `$${n}` : `$${Math.round(n / 1000)}k`);
        chips.push([j.salary_min ? f(j.salary_min) : "", j.salary_max ? f(j.salary_max) : ""].filter(Boolean).join("–") + per);
      }
      if (j.experience) chips.push(j.experience);
      setFetched({ chips, job: j });
      if (j.description?.trim()) setText(j.description.trim());
      const isYear = !j.salary_period || j.salary_period === "year";
      if (isYear) {
        if (j.salary_min) setPayLo(String(Math.round(j.salary_min / 1000)));
        if (j.salary_max) setPayHi(String(Math.round(j.salary_max / 1000)));
        setPayEdited(false);
      }
      if (j.location) {
        const low = j.location.toLowerCase();
        const hit = cities.find((c) => low.includes(c.name.toLowerCase()));
        if (hit) setCity(hit.slug);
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
    if (!canSend || busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const j = fetched?.job;
      const firstLine = text.trim().split(/\r?\n/).find((x) => x.trim())?.trim().slice(0, 120);
      const jobTitle = j?.job_title?.trim() || roleObj?.name || firstLine || undefined;
      const lo = Number(payLo);
      const hi = Number(payHi);
      const body: JobSubmissionInput = {
        email: email.trim(),
        company: firm.trim(),
        name: name.trim() || undefined,
        job_link: jobLink.trim() || undefined,
        job_title: jobTitle,
        location: cityObj ? `${cityObj.name}, ${cityObj.state}` : j?.location || undefined,
        remote: typeof j?.remote === "boolean" ? j.remote : undefined,
        experience: j?.experience || YEARS_LABEL[seat.years] || undefined,
        description: text.trim() || undefined,
        notes: seat.mode !== "any" ? `Office: ${seat.mode}` : undefined,
        honeypot,
      };
      if (j && !payEdited && j.salary_period && j.salary_period !== "year" && (j.salary_min || j.salary_max)) {
        body.salary_min = j.salary_min ?? undefined;
        body.salary_max = j.salary_max ?? undefined;
        body.salary_period = j.salary_period as "month" | "hour";
      } else if (lo > 0 || hi > 0) {
        if (lo > 0) body.salary_min = lo * 1000;
        if (hi > 0) body.salary_max = hi * 1000;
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

  const form = (
    <div className="pk-form sj-form" id="intake">
      {sent ? (
        <div className="pk-form-done" role="status">
          <span className="pk-form-done-ico" aria-hidden="true">
            <PkCheck size={28} />
          </span>
          <h3>Open position received.</h3>
          <p>
            Justin will reply to <b>{email}</b> with matching candidates. We reply quickly.
          </p>
          <a href={trust.calendly} target="_blank" rel="noopener noreferrer" className="pk-btn is-line">
            Or book a call with Justin
          </a>
        </div>
      ) : (
        <form onSubmit={submit}>
          <span className="pk-form-k">Free · Confidential · Non-exclusive</span>
          <h2 className="pk-form-h">Tell us about your open position</h2>

          <fieldset className="sj-lock" disabled={fetching || submitting}>
          <div className="pk-fields">
            <div className="pk-field is-wide">
              <label htmlFor="sj-link">
                <span>
                  Job link <em>optional</em>
                </span>
              </label>
              <div className="sj-link-row">
                <input
                  id="sj-link"
                  type="url"
                  inputMode="url"
                  value={jobLink}
                  onChange={(e) => {
                    setJobLink(e.target.value);
                    setLinkError("");
                  }}
                  placeholder="https://yourfirm.com/careers/associate-attorney"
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
              {fetched && fetched.chips.length > 0 && (
                <div className="sj-chips" aria-live="polite" style={{ marginTop: 8 }}>
                  <span>We read:</span>
                  {fetched.chips.map((c, i) => (
                    <i key={`${c}-${i}`}>{c}</i>
                  ))}
                </div>
              )}
            </div>
            <label className="pk-field is-wide">
              <span>
                Job posting or a few lines <em>paste anything</em>
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="e.g. Estate planning associate in Houston, 4–7 years, $120k–$140k, on-site"
                rows={4}
              />
            </label>
            {text.trim() && chips.length > 0 && (
              <div className="sj-chips is-wide" aria-live="polite">
                <span>
                  We found {chips.length} {chips.length === 1 ? "detail" : "details"} in your posting:
                </span>
                {chips.map((c) => (
                  <i key={c}>{c}</i>
                ))}
              </div>
            )}
            <label className="pk-field">
              <span>Role</span>
              <select value={role || parsed.role || ""} onChange={(e) => setRole(e.target.value)}>
                <option value="">Select role</option>
                {roles.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="pk-field">
              <span>City</span>
              <select value={city || parsed.city || ""} onChange={(e) => setCity(e.target.value)}>
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </label>
            <label className="pk-field">
              <span>
                Base pay <em>$k, optional</em>
              </span>
              <span className="sj-pay">
                <input inputMode="numeric" placeholder="From" value={payLo} onChange={(e) => { setPayEdited(true); setPayLo(e.target.value.replace(/\D/g, "")); }} aria-label="Pay from, in thousands" />
                <b>–</b>
                <input inputMode="numeric" placeholder="To" value={payHi} onChange={(e) => { setPayEdited(true); setPayHi(e.target.value.replace(/\D/g, "")); }} aria-label="Pay to, in thousands" />
              </span>
            </label>
            <label className="pk-field">
              <span>Firm</span>
              <input type="text" required value={firm} onChange={(e) => setFirm(e.target.value)} placeholder="Firm name" autoComplete="organization" />
            </label>
            <label className="pk-field">
              <span>
                Your name <em>optional</em>
              </span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" />
            </label>
            <label className="pk-field">
              <span>Work email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourfirm.com" autoComplete="email" />
            </label>
          </div>
          <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />

          {submitError && (
            <p className="sj-error" role="alert">
              {submitError}
            </p>
          )}
          <div className="pk-form-foot">
            <button type="button" className="sj-sample" onClick={() => setText(samplePosting)}>
              Try a sample posting
            </button>
            <button type="submit" className="pk-btn is-primary" disabled={!canSend || submitting} aria-busy={submitting}>
              {submitting ? (jobLink.trim() && !text.trim() && !role ? "Reading your posting…" : "Sending…") : "Submit an Open Position"} {!submitting && <PkArrow />}
            </button>
          </div>
          </fieldset>
          <p className="pk-form-fine">Never published. You only pay if you hire.</p>
        </form>
      )}
    </div>
  );

  return (
    <div className="sj">
      <PkHero
        eyebrow="For law firms · Free to submit"
        title="Submit an open position."
        accent="Meet your matching candidates."
        lead="Paste your posting or a few lines. We read it, check the pay against the market and send screened lateral attorneys who fit, with redacted resumes."
        trustItems={["No upfront fees", "Non-exclusive", "You only pay if you hire", "90-day replacement guarantee"]}
        side={form}
      />

      {/* MATCHES + MARKET PAY */}
      <PkSection
        tone="light"
        kicker="Live preview"
        title={`${matches.length} ${matches.length === 1 ? "candidate matches" : "candidates match"}`}
        accent={`your open position right now.`}
        lead={`Based on ${previewRole?.name.toLowerCase() || "the role"} in ${previewCity?.name || "Texas"}${seat.pay ? `, up to $${seat.pay}k` : ""}. Updates as you fill in the form.`}
      >
        <div className="sj-preview">
          <aside className="sj-market">
            <span className="sj-market-k">Market base pay</span>
            <p className="sj-market-t">
              {previewRole?.name} · {previewCity?.name}
            </p>
            {band ? (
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
                <Link href={`/salaries?role=${previewSeat.role}&city=${previewSeat.city}`} className="sj-market-link">
                  Full salary guide <PkArrow size={14} />
                </Link>
              </>
            ) : (
              <p className="sj-verdict">We don’t publish a band for this role and city yet. We’ll share what we see.</p>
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
                      actionLabel="See redacted resume"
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
                <p>We often find confidential lateral candidates beyond what&apos;s listed here. Send us your open position and we&apos;ll look through our network. We reply quickly.</p>
                <a href="#intake" className="pk-btn is-dark">
                  Request candidates for this open position
                </a>
              </div>
            )}
          </div>
        </div>
      </PkSection>

      {/* PROCESS + TERMS */}
      <PkSection tone="dark" kicker="How it works" title="From posting to start date," accent="in four steps.">
        <PkSteps steps={STEPS} />
        <PkTerms items={TERMS} link={{ label: "Fees and fee agreement", href: "/fees" }} />
      </PkSection>

      {/* FAQ + CALL */}
      <PkSection tone="light">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Questions
            </span>
            <h2 className="pk-h2">
              Before you <em>submit.</em>
            </h2>
            <p className="pk-sec-lead">
              No posting written yet? Start from a <Link href="/hiring-kit">hiring kit</Link> or talk
              it through with Justin, our owner. Happy to chat anytime.
            </p>
          </div>
          <PkFaq items={FAQ} />
        </div>
        <div className="sj-call">
          <PkCallCard title="Rather talk your open position" accentWords="through first?" />
        </div>
      </PkSection>
    </div>
  );
}
