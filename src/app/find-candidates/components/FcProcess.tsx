import React from "react";
import Link from "next/link";
import Image from "next/image";
import "./fc-redesign.css";
import { people, trust } from "@/data";

/* Lower part of /find-candidates: how it works + terms (dark),
   then a light closing call card. Replaces LowerSections on this page. */

const STEPS = [
  {
    n: "01",
    t: "Request a profile",
    d: "Pick the candidates you like. It’s free and the candidate’s name stays private until the fee agreement is signed and they approve.",
    tag: "No fee to look",
  },
  {
    n: "02",
    t: "Get the full resume",
    d: "Once the fee agreement is signed and the candidate approves, the name, resume and Justin’s screening notes land in your inbox soon after.",
    tag: "After you ask",
  },
  {
    n: "03",
    t: "Interview directly",
    d: "Justin lines up the calls with your partners. You talk to the candidate yourself.",
    tag: "We schedule it",
  },
  {
    n: "04",
    t: "Pay only on start",
    d: "One contingency fee, invoiced on the start date, Net 15. Covered by a 90-day replacement.",
    tag: "Net 15",
  },
];

const TERMS = [
  { k: "$0", v: "Upfront fees" },
  { k: "Non-exclusive", v: "Keep your other channels" },
  { k: "90 days", v: "Free replacement" },
  { k: "Net 15", v: "Invoiced on start date" },
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export function FcProcess() {
  const justin = people.find((p) => p.id === "justin") || people[0];

  return (
    <>
      <section className="fcp" aria-labelledby="fcp-h">
        <div className="fcp-wrap">
          <div className="fcp-head">
            <span className="fcp-eyebrow">
              <span aria-hidden="true" />
              How it works
            </span>
            <h2 id="fcp-h" className="fcp-h2">
              From profile to start date, <em>in four steps.</em>
            </h2>
            <p className="fcp-lead">No upfront fees, no lock-in. You only pay when someone starts.</p>
          </div>

          <ol className="fcp-steps">
            {STEPS.map((s) => (
              <li key={s.n} className="fcp-step">
                <span className="fcp-step-n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <span className="fcp-step-tag">{s.tag}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="fcc" aria-labelledby="fcc-h">
        <div className="fcc-wrap">
          <div className="fcz-panel">
            <div className="fcz-copy">
              <span className="fcz-eyebrow">
                <i aria-hidden="true" />
                Talk it through
              </span>
              <h2 id="fcc-h">
                Rather talk your open position <em>through first?</em>
              </h2>
              <p>Fifteen minutes with Justin, the owner. He’ll tell you who’s realistic for the open position and the pay.</p>
              <div className="fcz-actions">
                <a href={trust.calendly} target="_blank" rel="noopener noreferrer" className="fcz-btn is-primary">
                  Book a call with Justin <Arrow />
                </a>
                <Link href="/submit-job" className="fcz-btn is-ghost">
                  Submit an open position
                </Link>
              </div>
              <ul className="fcz-points">
                <li>
                  <CheckIcon /> No upfront fees
                </li>
                <li>
                  <CheckIcon /> Non-exclusive fee agreement
                </li>
                <li>
                  <CheckIcon /> 90-day replacement guarantee
                </li>
              </ul>
            </div>
            <aside className="fcz-person" aria-label="Your contact">
              <Image src={justin.photo} alt={justin.name} width={104} height={104} className="fcz-photo" />
              <strong>{justin.name}</strong>
              <span className="fcz-role">{justin.title}</span>
              <p>{justin.does}</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
