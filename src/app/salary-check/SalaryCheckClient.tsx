"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/app/jobs/jobs-redesign.css";
import "./salary-check.css";
import { roles, cities, expBands, bonusNorms, findCity, findRole, findBand, fmt, toK, salaryPosition, asOf } from "@/data";
import { SalaryBandBar } from "@/components/SalaryBand";
import { JobListCard } from "@/app/jobs/components/JobListCard";
import { getJobs } from "@/lib/orion-api";
import { apiJobToView, roleCityQuery, type JobView } from "@/lib/job-view";
import { PkHero, PkSection, PkFaq, PkCallCard, PkArrow, PkCheck } from "@/components/PageKit";

/*
  /salary-check: a candidate compares their own base with the band for their role, city and experience.
  Runs entirely in the browser (nothing typed is sent anywhere). Open positions paying more come from the live
  jobs board (GET /jobs), never from sample data.
*/

const FAQ = [
  {
    q: "Is what I enter saved or shared?",
    a: "No. The check runs in your browser. Your salary is never sent to us, stored or tracked.",
  },
  {
    q: "Where do the numbers come from?",
    a: `Orion placement data and verified market records from small and mid-size firms, last updated ${asOf}. The bands show base pay only; bonuses are separate.`,
  },
  {
    q: "How should I read the range?",
    a: "Each bar is the usual base pay for that experience level in your city. Most people at your level sit inside it; the marker shows where you are.",
  },
  {
    q: "What if I'm below the range?",
    a: "It often means several years at one firm without a move. Raises inside a firm tend to trail what firms pay to hire. You can take these numbers to your next review, or see the open positions below that pay more.",
  },
];

type Result = { base: number; bonus: number | null; role: string; city: string; exp: string };
type Tone = "below" | "in" | "above";

const TONE_LABEL: Record<Tone, string> = { below: "Below the range", in: "Inside the range", above: "Above the range" };

export function SalaryCheckClient() {
  const router = useRouter();
  const availableRoles = useMemo(() => roles.filter((r) => cities.some((c) => findBand(c.slug, r.slug))), []);
  const [role, setRole] = useState("estate-planning-attorney");
  const [city, setCity] = useState("houston-tx");
  const [exp, setExp] = useState("b2");
  const [baseInput, setBaseInput] = useState("");
  const [bonusInput, setBonusInput] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const availableCities = useMemo(() => cities.filter((c) => findBand(c.slug, role)), [role]);
  // The market shown is always the one in the form; the verdict belongs to the last check
  const roleObj = findRole(role) || roles[0];
  const cityObj = findCity(city) || cities[0];
  const band = findBand(city, role);
  const expObj = expBands.find((e) => e.key === exp) || expBands[1];
  const range = band ? (band[exp as "b1" | "b2" | "b3"] as [number, number]) : null;
  const current = result && result.role === role && result.city === city && result.exp === exp ? result : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const kb = toK(baseInput);
    if (!kb || kb < 20 || kb > 2000) {
      setError("Enter your yearly base salary, for example 118000.");
      return;
    }
    setError("");
    setResult({ base: kb, bonus: toK(bonusInput), role, city, exp });
    window.setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const verdict = (() => {
    if (!current || !range) return null;
    const p = salaryPosition(city, role, exp, current.base);
    const tone = p.where as Tone;
    const pct = p.pct ?? 50;
    const who = `${roleObj.short}s with ${expObj.label} of experience in ${cityObj.name}`;
    const mid = (range[0] + range[1]) / 2;
    if (tone === "below")
      return {
        tone,
        head: `You're paid less than most ${who}.`,
        body: `The usual range is ${fmt.range(range)}. Moving to the middle of it would be about ${fmt.k(mid - current.base)} more a year.`,
        pct: `About ${100 - pct}% at your level earn more.`,
      };
    if (tone === "above")
      return {
        tone,
        head: `You're paid more than most ${who}.`,
        body: `The usual range is ${fmt.range(range)}. Bigger moves from here usually come with a book of business or a partnership track.`,
        pct: `You out-earn about ${pct}% at your level.`,
      };
    return {
      tone,
      head: `You're paid in line with ${who}.`,
      body: `The range runs ${fmt.range(range)}. The top of it pays ${fmt.k(Math.max(0, range[1] - current.base))} more than you do now.`,
      pct: `You earn more than about ${pct}% at your level.`,
    };
  })();

  const bonusText = bonusNorms[roleObj.kind] || bonusNorms.attorney;

  /* ---------------- form ---------------- */
  const form = (
    <form className="pk-form slc-form" onSubmit={submit} noValidate>
      <span className="pk-form-k">Private · runs in your browser</span>
      <h2 className="pk-form-h">Your pay today</h2>
      <div className="pk-fields">
        <label className="pk-field is-wide">
          <span>Practice area</span>
          <select
            value={role}
            onChange={(e) => {
              const r = e.target.value;
              setRole(r);
              if (!findBand(city, r)) {
                const first = cities.find((c) => findBand(c.slug, r));
                if (first) setCity(first.slug);
              }
            }}
          >
            {availableRoles.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="pk-field is-wide">
          <span>City</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {availableCities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}, {c.state}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="pk-field is-wide slc-exp">
          <legend>Years of experience</legend>
          <div className="slc-pills">
            {expBands.map((b) => (
              <label key={b.key} className={`slc-pill${exp === b.key ? " is-on" : ""}`}>
                <input type="radio" name="exp" value={b.key} checked={exp === b.key} onChange={() => setExp(b.key)} />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="pk-field">
          <span>Current base</span>
          <span className="slc-money">
            <i aria-hidden="true">$</i>
            <input
              inputMode="numeric"
              placeholder="118,000"
              value={baseInput}
              onChange={(e) => {
                setBaseInput(e.target.value);
                setError("");
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "slc-err" : undefined}
            />
          </span>
        </label>
        <label className="pk-field">
          <span>
            Bonus <em>optional</em>
          </span>
          <span className="slc-money">
            <i aria-hidden="true">$</i>
            <input inputMode="numeric" placeholder="8,000" value={bonusInput} onChange={(e) => setBonusInput(e.target.value)} />
          </span>
        </label>
      </div>
      {error && (
        <p className="slc-err" id="slc-err" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="pk-btn is-primary slc-go">
        Check my pay <PkArrow />
      </button>
      <p className="pk-form-fine">Yearly base, before bonus. Nothing is saved or sent anywhere.</p>
    </form>
  );

  return (
    <div className="slc">
      <PkHero
        eyebrow="Salary check · Free and private"
        title="Is your legal salary "
        accent="in line with the market?"
        lead="Put your base next to what firms in your city pay at your level. It takes ten seconds, and nothing you type leaves your browser."
        trustItems={["Runs in your browser", "Free to use", "Nothing is saved"]}
        side={form}
      />

      {/* ---------------- result ---------------- */}
      <PkSection
        tone="light"
        id="result"
        kicker={`${roleObj.name} · ${cityObj.name}, ${cityObj.state}`}
        title={current ? "Here's where your pay" : "What firms pay"}
        accent={current ? "sits." : "at each level."}
        lead={current ? `Compared with ${roleObj.short}s who have ${expObj.label} of experience.` : "Base pay by years of experience. Add your base above to see where you sit."}
      >
        <div className="slc-grid">
          {/* verdict */}
          <div className={`slc-card slc-verdict is-${verdict?.tone || "none"}`}>
            {verdict && current && range ? (
              <>
                <div className="slc-v-top">
                  <span className="slc-k">Your base</span>
                  <span className={`slc-tag is-${verdict.tone}`}>{TONE_LABEL[verdict.tone]}</span>
                </div>
                <p className="slc-big">{fmt.k(current.base)}</p>
                <Gauge range={range} value={current.base} />
                <h3>{verdict.head}</h3>
                <p>{verdict.body}</p>
                <p className="slc-pct">{verdict.pct}</p>
                {current.bonus ? (
                  <p className="slc-bonus">
                    With a {fmt.k(current.bonus)} bonus, your total cash is <b>{fmt.k(current.base + current.bonus)}</b>. {bonusText}
                  </p>
                ) : null}
              </>
            ) : (
              <div className="slc-empty">
                <span className="slc-k">Your result</span>
                <h3>Add your base to see where you sit.</h3>
                <p>It takes ten seconds. You&apos;ll see:</p>
                <ul className="slc-will">
                  <li>
                    <PkCheck /> Where you sit on the {expObj.label} range
                  </li>
                  <li>
                    <PkCheck /> About how many at your level earn more
                  </li>
                  <li>
                    <PkCheck /> Your total cash with bonus
                  </li>
                  <li>
                    <PkCheck /> Open positions that pay more than you earn now
                  </li>
                </ul>
                <a href="#top" className="pk-btn is-line" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Enter my pay
                </a>
              </div>
            )}
          </div>

          {/* market */}
          <div className="slc-card slc-market">
            <div className="slc-stats">
              <div>
                <span>Range, {expObj.label}</span>
                <b>{range ? fmt.range(range) : "—"}</b>
              </div>
              <div>
                <span>Median, all levels</span>
                <b>{band ? fmt.k(band.median) : "—"}</b>
              </div>
              <div>
                <span>Typical experience</span>
                <b>{band ? band.typical : "—"}</b>
              </div>
            </div>
            <SalaryBandBar citySlug={city} roleSlug={role} highlight={exp} marker={current ? current.base : null} />
            <div className="slc-market-foot">
              <span>
                Base pay only. Orion placement data, {asOf}.
              </span>
              <Link href={`/salaries?role=${role}&city=${city}&exp=${exp}&for=me`}>
                Email me this guide <PkArrow size={14} />
              </Link>
            </div>
          </div>
        </div>
      </PkSection>

      {/* ---------------- open positions ---------------- */}
      <PkSection
        tone="white"
        id="paying-more"
        kicker="From our job board"
        title={current ? `Open positions paying more than ${fmt.k(current.base)}` : "Open positions for your role"}
        lead={current ? "Live positions whose pay range reaches above your base. Your name stays private until you say yes." : "Live positions near you. Check your pay above to see only the ones that pay more."}
      >
        <PayingMore role={role} citySlug={city} baseK={current ? current.base : null} onOpen={(j) => router.push(`/jobs?job=${encodeURIComponent(j.id)}`)} />
      </PkSection>

      {/* ---------------- about the data ---------------- */}
      <PkSection tone="dark" id="faq">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              About the data
            </span>
            <h2 className="pk-h2">
              How the numbers <em>work.</em>
            </h2>
            <p className="pk-sec-lead">Built from placements at small and mid-size firms, not self-reported surveys or big-firm lockstep scales.</p>
            <ul className="slc-proof">
              <li>
                <PkCheck /> Base pay by city and experience level
              </li>
              <li>
                <PkCheck /> Updated {asOf}
              </li>
              <li>
                <PkCheck /> Nothing you type is stored
              </li>
            </ul>
          </div>
          <PkFaq items={FAQ} />
        </div>
      </PkSection>

      <PkSection tone="light">
        <PkCallCard
          audience="candidate"
          title="Ready for open positions that pay"
          accentWords="what you're worth?"
          text="Submit your resume in confidence. Your current firm never knows you're looking."
          secondary={{ label: "Submit your resume in confidence", href: "/upload-resume" }}
        />
      </PkSection>
    </div>
  );
}

/* One level's range with the median of the range and your marker. The track runs a little past both ends. */
function Gauge({ range, value }: { range: [number, number]; value: number }) {
  const span = range[1] - range[0];
  const lo = Math.min(range[0] - span * 0.45, value - span * 0.1);
  const hi = Math.max(range[1] + span * 0.45, value + span * 0.1);
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const mid = (range[0] + range[1]) / 2;
  return (
    <div className="slc-gauge" role="img" aria-label={`Your base ${fmt.k(value)} against the usual range ${fmt.range(range)}`}>
      <div className="slc-g-track">
        <span className="slc-g-range" style={{ left: `${x(range[0])}%`, width: `${x(range[1]) - x(range[0])}%` }} />
        <span className="slc-g-mid" style={{ left: `${x(mid)}%` }} />
        <span className="slc-g-you" style={{ left: `${x(value)}%` }}>
          <i>You</i>
        </span>
      </div>
      <div className="slc-g-labels">
        <span style={{ left: `${x(range[0])}%` }}>{fmt.k(range[0])}</span>
        <span style={{ left: `${x(range[1])}%` }}>{fmt.k(range[1])}</span>
      </div>
    </div>
  );
}

/* Live open positions for the role and city (then the state) whose pay reaches above the base */
function PayingMore({ role, citySlug, baseK, onOpen }: { role: string; citySlug: string; baseK: number | null; onOpen: (j: JobView) => void }) {
  const [state, setState] = useState<{ key: string; jobs: JobView[]; failed: boolean } | null>(null);
  const key = `${role}|${citySlug}|${baseK ?? ""}`;
  const seq = useRef(0);

  useEffect(() => {
    const id = ++seq.current;
    const ctrl = new AbortController();
    const base = roleCityQuery(role, citySlug);
    const min = baseK ? Math.round(baseK * 1000) + 1 : undefined;
    const run = async () => {
      try {
        let res = await getJobs({ ...base, salary_min: min, sort: baseK ? "salary" : undefined, page_size: 6 }, ctrl.signal);
        if (res.jobs.length === 0 && base.city) {
          const { city: _drop, ...wider } = base;
          void _drop;
          res = await getJobs({ ...wider, salary_min: min, sort: baseK ? "salary" : undefined, page_size: 6 }, ctrl.signal);
        }
        if (id === seq.current) setState({ key, jobs: res.jobs.map(apiJobToView), failed: false });
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        if (id === seq.current) setState({ key, jobs: [], failed: true });
      }
    };
    void run();
    return () => ctrl.abort();
  }, [role, citySlug, baseK, key]);

  const cityName = findCity(citySlug)?.name ?? "";
  const loading = !state || state.key !== key;

  if (loading) {
    return (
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
    );
  }

  if (state.jobs.length === 0) {
    return (
      <div className="slc-nojobs">
        <p>
          {state.failed
            ? "We couldn't load open positions just now."
            : baseK
              ? `No listed position pays more than ${fmt.k(baseK)} right now.`
              : `No listed positions for this role in ${cityName} right now.`}{" "}
          Send your resume in confidence and our team will tell you when one opens.
        </p>
        <div className="slc-nojobs-actions">
          <Link href="/upload-resume" className="pk-btn is-primary">
            Submit your resume <PkArrow />
          </Link>
          <Link href="/jobs" className="pk-btn is-line">
            Browse all jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="slc-jobs">
        {state.jobs.slice(0, 3).map((j) => (
          <JobListCard key={j.id} job={j} selected={false} onSelect={onOpen} />
        ))}
      </div>
      <Link href={`/jobs?l=${encodeURIComponent(cityName)}`} className="slc-alljobs">
        See all open positions in {cityName} <PkArrow size={14} />
      </Link>
    </>
  );
}
