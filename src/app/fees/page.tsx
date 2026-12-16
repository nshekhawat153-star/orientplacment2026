import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import "./fees.css";
import { recruiterQuestions } from "@/data";
import { CopyQuestions, TermsEmail } from "./FeesClientParts";

const SITE = "https://www.orionplacement.com";

export const metadata: Metadata = {
  title: "Recruiter Fees and 90-Day Guarantee | Orion Placement",
  description:
    "How our recruiter fee works for legal, finance and executive hires: no upfront fees, you only pay if you hire, and a 90-day replacement guarantee.",
  alternates: { canonical: `${SITE}/fees` },
};

const PROOF = [
  { v: "$0", k: "Upfront fees" },
  { v: "On hire", k: "When you pay" },
  { v: "90 days", k: "Replacement guarantee" },
  { v: "15 days", k: "To pay, from the start date" },
];

const STEPS = [
  {
    t: "See candidates for free",
    d: "Browse candidates or share a job description. Reading a redacted resume costs nothing and commits you to nothing.",
  },
  {
    t: "Sign when you want to meet someone",
    d: "Before we share a candidate's name, you sign our fee agreement. It's non-exclusive, so nothing else changes for you.",
  },
  {
    t: "Hire, and they start",
    d: "The fee is earned on your hire's first day. We invoice on or after the start date, and it's due within 15 days of that date.",
  },
  {
    t: "You're covered for 90 days",
    d: "If your hire leaves within 90 days of starting, we search again at no extra cost.",
  },
];

const COUNTS = ["First-year base salary", "Any guaranteed first-year cash bonus", "Any guaranteed first-year commission"];
const NOT_COUNTS = ["Discretionary bonuses", "Performance-based pay", "Anything not guaranteed in the offer"];

const COVERED = [
  "Your hire resigns or is let go within 90 calendar days of their start date.",
  "When you ask, we reopen the search and send replacement candidates at no additional cost.",
  "Replacements meet the core qualifications of the original role.",
];
const NOT_COVERED = ["The position is eliminated.", "A reorganization or takeover.", "A material change to the role."];

const SHEET = [
  { t: "Non-exclusive", d: "Work with other recruiters or hire directly at the same time. You don't have to choose." },
  {
    t: "Who counts as our candidate",
    d: "Someone we were the first to introduce to you. If you hire them within 12 months of that introduction, in any role and even as a contractor or consultant, the fee applies.",
  },
  {
    t: "When no fee is owed",
    d: "If you were already in direct contact with the candidate in the 30 days before we introduced them, or another recruiting firm submitted them first.",
  },
  { t: "Extra checks", d: "Assessments, reference checks and background checks are available on request." },
  {
    t: "Ending the agreement",
    d: "Either of us can end it at any time by email. The fee still applies to our candidates you hire within 12 months of their introduction.",
  },
  { t: "Every industry", d: "Legal, finance and executive hires all use the same fee agreement and the same guarantee." },
];

const FAQ = [
  {
    q: "How much does a recruiter cost?",
    a: "Nothing upfront. We work on a contingency basis, so you pay one placement fee only if you hire our candidate and they start. It's a percentage of their first-year pay, set out in your fee agreement before any names are shared.",
  },
  {
    q: "Do we sign anything before seeing candidates?",
    a: "No. You can browse candidates and read redacted resumes first, and that commits you to nothing. You sign the fee agreement when you'd like to meet someone and see their name.",
  },
  {
    q: "Is the guarantee a refund?",
    a: "No, it's a replacement. If your hire resigns or is let go within 90 days of starting and the invoice was paid on time, we reopen the search and send new candidates at no extra cost.",
  },
  { q: "When is the invoice due?", a: "Within 15 days of your hire's start date. We never invoice before someone starts." },
  {
    q: "What if we already know the candidate?",
    a: "If you were in direct contact with them in the 30 days before we introduced them, no fee is owed. The same goes if another recruiting firm submitted them first.",
  },
  {
    q: "Can we keep using other recruiters?",
    a: "Yes. Our fee agreement is non-exclusive, so you can work with other firms or hire directly at the same time.",
  },
  {
    q: "Is it the same for legal, finance and executive hires?",
    a: "Yes. The same fee agreement and the same 90-day replacement guarantee apply to every hire.",
  },
];

const CLOSING_CHECKS = ["No upfront fees", "90-day replacement guarantee", "Non-exclusive", "Direct hire only"];

const Check = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Minus = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M6 12h12" />
  </svg>
);
const Info = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v5.5M12 7.6v.2" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Head({ kicker, title, accent, lead }: { kicker: string; title: string; accent: string; lead?: string }) {
  return (
    <div className="fe-head">
      <span className="fe-kicker">
        <span aria-hidden="true" />
        {kicker}
      </span>
      <h2 className="fe-h2">
        {title} <em>{accent}</em>
      </h2>
      {lead && <p className="fe-sec-lead">{lead}</p>}
    </div>
  );
}

function Section({ tone, id, children }: { tone: "paper" | "white" | "blue" | "dark"; id?: string; children: React.ReactNode }) {
  return (
    <section className={`fe-sec is-${tone}`} id={id}>
      <div className="fe-wrap">{children}</div>
    </section>
  );
}

export default function FeesPage() {
  const qs = recruiterQuestions;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Fees", item: `${SITE}/fees` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* 2.1 Hero */}
      <section className="fe-hero">
        <div className="fe-hero-wrap">
          <span className="fe-eyebrow">
            <span aria-hidden="true" />
            Fees and guarantee
          </span>
          <h1 className="fe-h1">
            Clear fees, <em>no surprises.</em>
          </h1>
          <p className="fe-lead">
            A recruiter&apos;s fee shouldn&apos;t be a mystery. Here&apos;s exactly how ours works for legal, finance and executive hires:{" "}
            <mark className="fe-mark">nothing upfront</mark>, <mark className="fe-mark">nothing owed unless you hire</mark>, and a{" "}
            <mark className="fe-mark">90-day replacement guarantee</mark>.
          </p>
          <div className="fe-actions">
            <Link href="/find-candidates" className="fe-btn">
              Find candidates <Arrow />
            </Link>
            <a href="#fee-agreement" className="fe-btn is-ghost">
              Email me the fee agreement
            </a>
          </div>
          <ul className="fe-proof">
            {PROOF.map((p) => (
              <li key={p.k}>
                <strong>{p.v}</strong>
                <span>{p.k}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2.2 How paying works */}
      <Section tone="blue">
        <Head kicker="How it works" title="You only pay" accent="when someone starts." />
        <ol className="fe-tl">
          {STEPS.map((s, i) => (
            <li key={s.t} className="fe-tl-step">
              <span className="fe-tl-node" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 2.3 What the fee is based on */}
      <Section tone="paper">
        <Head
          kicker="The fee"
          title="One fee,"
          accent="based on first-year pay."
          lead="There's a single placement fee. It's a percentage of your hire's first-year pay, set out in your fee agreement before any names are shared."
        />
        <div className="fe-panels">
          <div className="fe-panel">
            <h3>Counts toward the fee</h3>
            <ul>
              {COUNTS.map((t) => (
                <li key={t}>
                  <span className="fe-ico is-yes" aria-hidden="true">
                    <Check />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="fe-panel is-muted">
            <h3>Doesn&apos;t count</h3>
            <ul>
              {NOT_COUNTS.map((t) => (
                <li key={t}>
                  <span className="fe-ico is-no" aria-hidden="true">
                    <Minus />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="fe-note">Hiring for an hourly role? We annualise the hourly rate at 2,080 hours (40 hours a week).</p>
      </Section>

      {/* 2.4 Guarantee */}
      <Section tone="white">
        <Head
          kicker="Our guarantee"
          title="If it doesn't work out,"
          accent="we search again."
          lead="A hire who leaves early is costly, so the first 90 days are on us."
        />
        <div className="fe-panels">
          <div className="fe-panel">
            <h3>Covered</h3>
            <ul>
              {COVERED.map((t) => (
                <li key={t}>
                  <span className="fe-ico is-yes" aria-hidden="true">
                    <Check />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="fe-panel is-muted">
            <h3>Not covered</h3>
            <ul>
              {NOT_COVERED.map((t) => (
                <li key={t}>
                  <span className="fe-ico is-no" aria-hidden="true">
                    <Minus />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="fe-callout">
          <span className="fe-callout-ico">
            <Info />
          </span>
          <p>
            It&apos;s a replacement, not a refund, and it applies when the invoice was paid on time. Payment doesn&apos;t wait for a probation
            period to end: that&apos;s what the guarantee is for. If your hire leaves early, we find you someone else.
          </p>
        </div>
      </Section>

      {/* 2.5 Fine print */}
      <Section tone="dark">
        <Head kicker="The fine print" title="The fine print," accent="in plain words." lead="The rest of the fee agreement, without the legal language." />
        <ul className="fe-sheet">
          {SHEET.map((r) => (
            <li key={r.t} className="fe-sheet-row">
              <h3>{r.t}</h3>
              <p>{r.d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 2.6 Questions to ask any recruiter */}
      <Section tone="white" id="questions">
        <Head
          kicker="Before you sign with anyone"
          title="Questions to ask"
          accent="any recruiter."
          lead="Comparing recruiters? These questions show what a fee really includes. Here are our answers."
        />
        <div className="fe-table">
          <div className="fe-table-head">
            <span>Ask</span>
            <span>Why it matters</span>
            <span>Orion&apos;s answer</span>
          </div>
          {qs.map((q) => (
            <div key={q.q} className="fe-row">
              <p className="fe-q">{q.q}</p>
              <p className="fe-why">{q.why}</p>
              <p className="fe-us">{q.answer}</p>
            </div>
          ))}
        </div>
        <div className="fe-table-foot">
          <CopyQuestions questions={qs.map((q) => q.q)} />
        </div>
      </Section>

      {/* 2.7 Fee agreement by email */}
      <Section tone="paper" id="fee-agreement">
        <div className="fe-terms">
          <div>
            <Head
              kicker="In writing"
              title="Read the fee agreement"
              accent="before you decide."
              lead="Want it in writing? We'll email you the fee agreement, ready to forward to a partner or your finance team."
            />
          </div>
          <div className="pk-form fe-form">
            <TermsEmail />
          </div>
        </div>
      </Section>

      {/* 2.8 FAQ */}
      <Section tone="white">
        <Head kicker="Questions" title="Fees," accent="answered." />
        <div className="fe-faq">
          {FAQ.map((f, i) => (
            <details key={f.q} className="fe-faq-item" open={i === 0}>
              <summary>
                <h3>{f.q}</h3>
                <span className="fe-faq-ico" aria-hidden="true" />
              </summary>
              <p className="fe-faq-a">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* 2.9 Closing */}
      <section className="fe-closing">
        <div className="fe-closing-wrap">
          <div>
            <span className="fe-kicker">
              <span aria-hidden="true" />
              Ready when you are
            </span>
            <h2 className="fe-h2">
              Ready to see who <em>you&apos;d be paying for?</em>
            </h2>
            <p className="fe-sec-lead">
              Find candidates now, or share a job description for something specific. Nothing is owed unless you hire.
            </p>
          </div>
          <div className="fe-closing-side">
            <ul className="fe-closing-checks">
              {CLOSING_CHECKS.map((t) => (
                <li key={t}>
                  <span className="fe-ico is-yes" aria-hidden="true">
                    <Check />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="fe-actions">
              <Link href="/find-candidates" className="fe-btn">
                Find candidates <Arrow />
              </Link>
              <Link href="/submit-job" className="fe-btn is-ghost">
                Start a custom search
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
