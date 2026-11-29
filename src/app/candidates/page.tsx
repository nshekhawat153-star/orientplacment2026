import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import "@/app/jobs/jobs-redesign.css";
import { jobs, trust } from "@/data";
import { HomeReviews } from "@/components/HomeReviews";
import { CandidatePrivacy } from "@/components/CandidatePrivacy";
import { PkHero, PkSection, PkSteps, PkFaq, PkCallCard, PkStats, PkArrow } from "@/components/PageKit";
import { CandidateSeatLinks } from "./CandidateSeatLinks";
import "./candidates.css";

export const metadata: Metadata = {
  title: "Confidential Legal Jobs With the Pay Shown | Orion Placement",
  description:
    "Submit your resume in confidence. Firms see only a redacted resume, never your name. See legal open positions with the pay shown. Free for candidates.",
  alternates: { canonical: "https://www.orionplacement.com/candidates/" },
};

const STEPS = [
  {
    t: "Submit your resume in confidence",
    d: "Upload or paste it. Firms see only a redacted resume, also called a blind resume, with a candidate code in place of your name.",
    tag: "When you submit",
  },
  {
    t: "Review open positions with the pay",
    d: "A quick private call with our team. Every open position comes with base pay, bonus structure and billable targets.",
    tag: "Soon after",
  },
  {
    t: "Meet firms on your terms",
    d: "You’re introduced only to the firms you pick. It is always free for you.",
    tag: "When you say yes",
  },
];

const FAQ = [
  {
    q: "Will my current firm find out?",
    a: "No. We never contact your current firm, and no firm sees your name or contact details until you say yes to that specific role. Before that, firms see a redacted resume only.",
  },
  {
    q: "Do I pay anything?",
    a: "No. The hiring firm pays us if they hire you and you start working for them. Your offer is never reduced to cover the fee.",
  },
  {
    q: "Are the salary bands real?",
    a: "Yes. Each band is the base range agreed with the firm’s partners. Bonus, benefits and origination are covered on your private call with our team.",
  },
  {
    q: "What if nothing listed fits me right now?",
    a: "Submit your resume anyway. Tell us what you are looking for and our team will take it from there. We reach out when a matching open role comes up.",
  },
  {
    q: "Can I talk after work hours?",
    a: "Yes. Early mornings, evenings or weekends. Just note your preferred time when you send your resume.",
  },
];

export default function CandidatesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.orionplacement.com/" },
      { "@type": "ListItem", position: 2, name: "Candidates", item: "https://www.orionplacement.com/candidates/" },
    ],
  };

  const newest = [...jobs].sort((a, b) => b.posted.localeCompare(a.posted)).slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PkHero
        eyebrow="For candidates · Free and confidential"
        title="Confidential legal jobs,"
        accent="with the pay shown."
        lead="Lateral open positions at boutique and mid-size Texas firms. Always free for candidates, and no firm sees your name until you say yes."
        primary={{ label: "Submit your resume in confidence", href: "/upload-resume" }}
        secondary={{ label: "Browse open positions", href: "/jobs" }}
      >
        <PkStats
          items={[
            { v: trust.rating, k: `On Google, ${trust.reviews} reviews` },
            { v: `${trust.jonNamed} of ${trust.reviews}`, k: "Reviews that name someone on our team" },
            { v: "$0", k: "Cost to candidates, always" },
            { v: trust.since, k: `Recruiting since, based in ${trust.place.split(",")[0]}` },
          ]}
        />
      </PkHero>

      <PkSection
        tone="light"
        id="how-it-works"
        kicker="How it works"
        title="Three steps, and you stay"
        accent="in control."
        lead="Nothing goes to a firm until you give the green light. Our team reads every resume."
      >
        <PkSteps steps={STEPS} />

        <div className="cd-seats" id="open-roles">
          <div className="cd-seats-head">
            <h3>Open positions now, with the pay</h3>
            <Link href="/jobs">
              All {jobs.length} open positions <PkArrow size={14} />
            </Link>
          </div>
          <CandidateSeatLinks jobs={newest} />
        </div>
      </PkSection>

      <PkSection
        tone="dark"
        id="privacy-promise"
        className="cd-privacy"
        kicker="Your privacy"
        title="What a firm sees"
        accent="before you say yes."
        lead="Firms see a redacted resume. Your identity stays with us until you approve a specific firm."
      >
        <CandidatePrivacy />
      </PkSection>

      {/* continues the same dark band: privacy, then what candidates say */}
      <div className="cd-reviews">
        <HomeReviews initialTab="candidates" />
      </div>

      <PkSection tone="light" id="faq">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Questions
            </span>
            <h2 className="pk-h2">
              What candidates <em>ask first.</em>
            </h2>
            <p className="pk-sec-lead">
              Want to know your number first? <Link href="/salary-check">Run the free salary check</Link>.
            </p>
          </div>
          <PkFaq items={FAQ} />
        </div>
        <div style={{ marginTop: 64 }}>
          <PkCallCard
            audience="candidate"
            title="See the open positions that fit you,"
            accentWords="with the pay."
            text="Submit your resume in confidence, or book a call first."
            secondary={{ label: "Submit your resume", href: "/upload-resume" }}
          />
        </div>
      </PkSection>

      <div className="mbar">
        <Link className="btn btn-primary" href="/upload-resume">
          Submit resume
        </Link>
      </div>
    </>
  );
}
