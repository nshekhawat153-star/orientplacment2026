import React from "react";
import Link from "next/link";
import "./home-final-cta.css";

/* ------------------------------------------------------------------
   Homepage closing section: one door for employers, one for candidates.
   Replaces the two separate water-video bands ("Post your open role today,
   free." and "Confidential roles with the pay shown.").
   Background matches the hero. Facts follow the client questionnaire:
   no upfront fee, non-exclusive, we reply quickly,
   90-day replacement, direct hire only; always free for candidates.
   ------------------------------------------------------------------ */

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

export function HomeFinalCta() {
  return (
    <section className="hfc" id="post-a-job" aria-labelledby="hfc-h">
      <div className="hfc-wrap">
        <header className="hfc-head">
          <p className="hfc-eyebrow">
            <span aria-hidden="true" />
            Get started
          </p>
          <h2 id="hfc-h" className="hfc-h2">
            Hiring, or ready for a move? <em>We&rsquo;d be glad to help.</em>
          </h2>
        </header>

        <div className="hfc-grid">
          {/* Employers */}
          <article className="hfc-door is-firm">
            <p className="hfc-k">For employers</p>
            <h3 className="hfc-title">Find the right hire for your opening.</h3>
            <p className="hfc-copy">
              Tell us about your opening and see who fits, right away. No upfront fees, and you only pay if you hire.
            </p>
            <ul className="hfc-facts">
              <li>
                <Check /> No upfront fees, non-exclusive
              </li>
              <li>
                <Check /> We reply quickly
              </li>
              <li>
                <Check /> 90-day replacement guarantee
              </li>
            </ul>
            <div className="hfc-actions">
              <Link href="/find-candidates" className="hfc-btn is-primary">
                Find candidates <ArrowIcon />
              </Link>
              <Link href="/submit-job" className="hfc-btn is-ghost">
                Start a custom search
              </Link>
            </div>
          </article>

          {/* Candidates */}
          <article className="hfc-door is-cand" id="for-candidates">
            <p className="hfc-k">For candidates</p>
            <h3 className="hfc-title">Find your next role, on your terms.</h3>
            <p className="hfc-copy">
              Always free for candidates. No firm sees your name until you say yes.
            </p>
            <ul className="hfc-facts">
              <li>
                <Check /> Pay range on every role
              </li>
              <li>
                <Check /> Permanent, direct-hire positions
              </li>
              <li>
                <Check /> Your resume stays private until you approve
              </li>
            </ul>
            <div className="hfc-actions">
              <Link href="/jobs" className="hfc-btn is-light">
                See open jobs <ArrowIcon />
              </Link>
              <Link href="/upload-resume" className="hfc-btn is-ghost">
                Submit your resume
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
