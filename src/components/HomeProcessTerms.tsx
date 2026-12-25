import React from "react";
import Link from "next/link";
import "./home-process-terms.css";
import { terms, trust } from "@/data";

/* ------------------------------------------------------------------
   Homepage: how a search runs + what it costs, in one light section.
   Every claim maps to the client questionnaire:
   - we reply quickly (Q29)
   - we move quickly on every open role (Q14)
   - 100,000+ pool, active and passive candidates (Q23)
   - submission = resume, notes, why they fit, pay expectations (Q24)
   - contingency fee, no upfront fee, non-exclusive (Q19, Q21)
   The fee percentage is NOT shown on the site (client's request).
   - invoiced on the first day (Q21); no due date in marketing copy (voice guide section 25)
   - about 30 days average time to fill (Jon, 25 Dec 2026; voice guide section 25)
   - 90-day replacement guarantee (Q20)
   ------------------------------------------------------------------ */

const STEPS = [
  {
    n: "01",
    when: "Start here",
    title: "Tell us about your open position",
    body: "We take the details: the role, market, years of experience and pay. We reply quickly.",
  },
  {
    n: "02",
    when: "No commitment",
    title: "Review a redacted resume",
    body: `For each submission from our pool of ${trust.activePool} active candidates, we send a redacted resume (also called a blind resume) with our notes and pay expectations. The fee agreement comes before details, which follow with the candidate's approval.`,
  },
  {
    n: "03",
    when: "When they start",
    title: "Hire, then pay",
    body: `Interview who you choose. Our ${terms.guaranteeDays}-day replacement guarantee covers you if it doesn't work out.`,
  },
];

const TERMS_ROWS: Array<[string, string]> = [
  ["Exclusivity", "Non-exclusive"],
  ["Invoiced", "On the first day"],
  ["Time to fill", "About 30 days on average"],
  ["Guarantee", `${terms.guaranteeDays}-day replacement guarantee`],
];

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

export function HomeProcessTerms() {
  return (
    <section className="hpt" id="how-it-works" aria-labelledby="hpt-h">
      <div className="hpt-wrap">
        <header className="hpt-head">
          <p className="hpt-eyebrow">
            <span aria-hidden="true" />
            How it works
          </p>
          <h2 id="hpt-h" className="hpt-h2">
            Three steps. One fee, <em>only if you hire.</em>
          </h2>
          <p className="hpt-lede">Contingency basis, no upfront fees and non-exclusive. Keep recruiting your own way while we search.</p>
        </header>

        <div className="hpt-body">
          {/* How a search runs */}
          <ol className="hpt-steps">
            {STEPS.map((s) => (
              <li key={s.n} className="hpt-step">
                <span className="hpt-num" aria-hidden="true">
                  {s.n}
                </span>
                <div className="hpt-step-text">
                  <p className="hpt-when">{s.when}</p>
                  <h3 className="hpt-step-title">{s.title}</h3>
                  <p className="hpt-step-body">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* What it costs */}
          <aside className="hpt-terms" id="terms" aria-labelledby="hpt-terms-h">
            <p className="hpt-terms-k" id="hpt-terms-h">
              The fee agreement
            </p>
            <p className="hpt-fee">
              <span className="hpt-fee-num">$0</span>
              <span className="hpt-fee-text">
                upfront. One contingency fee,
                <br />
                only if you hire our candidate.
              </span>
            </p>

            <dl className="hpt-rows">
              {TERMS_ROWS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="hpt-actions">
              <Link href="/find-candidates" className="hpt-btn">
                Find candidates <ArrowIcon />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
