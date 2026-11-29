import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { trust } from "@/data";
import { HomeReviews } from "@/components/HomeReviews";
import { PkHero, PkSection, PkSteps, PkTerms, PkFaq, PkCards, PkCallCard, PkStats, PkArrow } from "@/components/PageKit";

export const metadata: Metadata = {
  title: "Attorney Recruiter for Law Firms | Orion Placement",
  description:
    "Law firm recruiter for attorneys and paralegals. Submit an open position, see redacted resumes first, and pay only if you hire. No upfront fees.",
  alternates: {
    canonical: "https://www.orionplacement.com/employers/",
  },
};

const WAYS = [
  {
    meta: "2 minutes",
    title: "Request candidates now",
    text: "Describe your open role in one sentence and see matching candidates with their pay.",
    href: "/find-candidates",
  },
  {
    meta: "Free to post",
    title: "Submit an open position",
    text: "Paste your posting. We check the pay against the market and send matching candidates as redacted resumes.",
    href: "/submit-job",
  },
  {
    meta: "15 minutes",
    title: "Talk to Justin",
    text: "Talk your open role through with Justin, the owner: who is realistic, and at what pay.",
    href: trust.calendly,
  },
];

const STEPS = [
  { t: "Submit your open position", d: "Role, market, years, pay and must-haves. Two minutes online, or a 15-minute chat with Justin.", tag: "First step" },
  { t: "Review redacted resumes", d: "Jon sends candidate submissions with pay, bar standing and notice period. Once the fee agreement is signed, we release details with the candidate’s approval.", tag: "Soon after" },
  { t: "Hire, then pay", d: "One contingency fee, invoiced on the first day of employment and due in 15 days. 90-day replacement guarantee.", tag: "Start date" },
];

const TERMS = [
  { k: "$0", v: "Upfront fees" },
  { k: "Non-exclusive", v: "Post your role anywhere" },
  { k: "90 days", v: "Free replacement" },
  { k: "Net 15", v: "Invoiced on first day" },
];

const TOOLS = [
  { meta: "Compensation", title: "Salary guides", text: "Base pay bands by role, city and years of experience.", href: "/salaries/estate-planning-attorney/houston-tx" },
  { meta: "Interview kit", title: "Hiring kits", text: "Job descriptions, interview questions and scoring rubrics.", href: "/hiring-kit/estate-planning-attorney" },
  { meta: "Job boards", title: "Where to post a job", text: "Legal boards compared on cost, reach and first applicant.", href: "/where-to-post/houston-tx" },
  { meta: "Talent sources", title: "Where to hire from", text: "Which firms and courts your next hire is likely coming from.", href: "/where-to-hire/houston-tx" },
];

const FAQ = [
  {
    q: "Do we pay anything before we hire?",
    a: "No. We work on a contingency basis with no upfront fees, and it is free to see redacted resumes. You only pay if you hire our candidate and they start working for you. We invoice on their first day of employment, due in 15 days.",
  },
  {
    q: "Is the fee agreement exclusive?",
    a: "No. Our fee agreement is non-exclusive, so you can keep your own posting live. You owe a fee only for a candidate we introduced who starts working for you.",
  },
  {
    q: "Where do your candidates come from?",
    a: "Attorneys and paralegals who have spoken with our team in recent weeks and agreed to be shown confidentially. For a new open role, we also reach out to our wider network.",
  },
  {
    q: "What if the hire leaves in the first months?",
    a: "If they leave or are let go within 90 days of starting, we search again and send replacements at no extra fee under our 90-day replacement guarantee.",
  },
  {
    q: "Do you fill paralegal and legal assistant roles too?",
    a: (
      <>
        Yes. We are an attorney recruiter and law firm recruiter for direct hire (permanent placement). We place
        associate attorneys, of counsel, partners, in-house counsel, paralegals, legal assistants and legal secretaries
        for small and mid-size firms across the US. For other legal staff, <a href={trust.calendly}>ask Justin</a>.
      </>
    ),
  },
];

export default function EmployersPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.orionplacement.com/" },
      { "@type": "ListItem", position: 2, name: "Employers", item: "https://www.orionplacement.com/employers/" },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PkHero
        eyebrow="For law firms · No upfront fees"
        title="Hire attorneys and paralegals,"
        accent="pay only if you hire."
        lead="We are a legal recruiter for small and mid-size law firms. We work on a contingency basis with no upfront fees, non-exclusive, and a 90-day replacement guarantee. You only pay if you hire our candidate and they start working for you."
        primary={{ label: "Submit an open position", href: "/find-candidates" }}
        secondary={{ label: "Book a call with Justin", href: trust.calendly }}
      >
        <PkStats
          items={[
            { v: trust.rating, k: `On Google, ${trust.reviews} reviews` },
            { v: trust.last12MonthsPlacements, k: "Hires in the past 12 months" },
            { v: trust.activePool, k: "Legal talent pool" },
            { v: "90 days", k: "Replacement guarantee" },
          ]}
        />
      </PkHero>

      <PkSection tone="light" id="start" kicker="Three ways to start" title="Start the way that" accent="suits your firm.">
        <PkCards items={WAYS} />
      </PkSection>

      <PkSection
        tone="dark"
        id="how-it-works"
        kicker="How it works"
        title="From open position to"
        accent="candidates."
        lead="Share your open role once. We send a redacted resume for each candidate who fits. You only pay if you hire our candidate and they start working for you."
      >
        <PkSteps steps={STEPS} />
        <PkTerms items={TERMS} link={{ label: "How our fee works", href: "/fees" }} />
      </PkSection>

      <PkSection
        tone="light"
        id="tools"
        kicker="Free hiring tools"
        title="Run the hire with or"
        accent="without us."
        lead="Market pay data, ready-to-use job descriptions and posting channel comparisons. No sign-up."
      >
        <PkCards items={TOOLS} cols={4} />
      </PkSection>

      <HomeReviews />

      <PkSection tone="light" id="faq">
        <div className="pk-split">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Questions
            </span>
            <h2 className="pk-h2">
              What firms <em>ask first.</em>
            </h2>
            <p className="pk-sec-lead">
              A clear fee and a 90-day replacement guarantee. <Link href="/fees">Read how our fee works</Link>.
            </p>
            <p className="pk-sec-lead emp-cand-note">
              Looking for a role yourself?{" "}
              <Link href="/candidates">
                See the candidate side <PkArrow size={14} />
              </Link>
            </p>
          </div>
          <PkFaq items={FAQ} />
        </div>
        <div style={{ marginTop: 64 }}>
          <PkCallCard
            title="See candidates for"
            accentWords="your open position."
            text="Fifteen minutes with Justin, or go straight to the request form."
            secondary={{ label: "Request candidates", href: "/find-candidates" }}
          />
        </div>
      </PkSection>

      {/* Mobile sticky bar (kept) */}
      <div className="mbar">
        <Link className="btn btn-primary" href="/find-candidates">
          Request candidates
        </Link>
      </div>
    </>
  );
}
