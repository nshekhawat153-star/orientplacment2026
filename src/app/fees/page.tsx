import React from "react";
import type { Metadata } from "next";
import "./fees.css";
import { terms, trust, recruiterQuestions } from "@/data";
import { PkHero, PkSection, PkCards, PkFaq, PkCallCard, PkStats } from "@/components/PageKit";
import { CopyQuestions, TermsEmail } from "./FeesClientParts";

export const metadata: Metadata = {
  title: "Legal Recruiter Fees and Guarantee | Orion Placement",
  description:
    "How our legal recruiter fee works: contingency basis, no upfront fees, non-exclusive, due in 15 days, with a 90-day replacement guarantee.",
  alternates: { canonical: "https://www.orionplacement.com/fees" },
};

const GUARANTEE = [
  {
    meta: "The fee",
    title: "Pay only if you hire",
    text: "You only pay if you hire our candidate and they start working for you. The fee is based on the hire’s first-year base salary and set out in the fee agreement.",
  },
  {
    meta: "Replacement guarantee",
    title: "90 calendar days",
    text: "If the hire leaves or is let go in the first 90 days, we reopen the search and send replacement candidates at no extra fee.",
  },
  {
    meta: "Freedom",
    title: "No upfront fees, no lock-in",
    text: "No upfront fees, and our fee agreement is non-exclusive. Your referrals and job posts carry on as usual.",
  },
  {
    meta: "Payment",
    title: "Invoiced on day one, due in 15 days",
    text: "We invoice on the hire’s first day of employment, and it is due in 15 days. The guarantee applies once the invoice is paid.",
  },
];

const FAQ = [
  {
    q: "Do we sign a fee agreement before we see candidates?",
    a: "You will see a redacted resume (also called a blind resume) first, and that commits you to nothing. Before we release a candidate’s name and contact details, Justin, the owner, sends you a fee agreement to sign. It protects the candidate’s confidentiality. Then we release details with the candidate’s approval, and you can set up interviews. Jon sends the candidate submissions.",
  },
  {
    q: "Do you offer a refund instead of replacement?",
    a: "Our standard is a 90-day replacement guarantee: we search again at no extra fee. If you would like something different, such as a refund for multiple hires, talk with Justin before you sign the fee agreement.",
  },
  {
    q: "What counts as the guarantee period?",
    a: "90 calendar days from the hire’s first day with you. It covers the hire resigning or being let go, other than for firm redundancy or a practice group closing.",
  },
];

export default function FeesPage() {
  const qs = recruiterQuestions.filter((q) => q.term).slice(0, 5);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.orionplacement.com/" },
      { "@type": "ListItem", position: 2, name: "Employers", item: "https://www.orionplacement.com/employers/" },
      { "@type": "ListItem", position: 3, name: "Fees", item: "https://www.orionplacement.com/fees/" },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PkHero
        eyebrow="Fees and guarantee · Contingency basis"
        title="Pay only"
        accent="if you hire."
        lead="Here is how a legal recruiter fee works with us for direct hire (permanent placement). We work on a contingency basis, with no upfront fees and no hidden costs. You only pay if you hire our candidate and they start working for you. A 90-day replacement guarantee has you covered."
        primary={{ label: "Book a call with Justin", href: trust.calendly }}
        secondary={{ label: "Request candidates", href: "/find-candidates" }}
      >
        <PkStats
          items={[
            { v: "On hire", k: "Contingency basis" },
            { v: "90 days", k: "Replacement guarantee" },
            { v: "$0", k: "Upfront fees" },
            { v: "15 days", k: "To pay, from day one" },
          ]}
        />
      </PkHero>

      <PkSection
        tone="light"
        kicker="How the fee works"
        title="The basics of our"
        accent="fee agreement."
        lead="Written plainly, and the same for every firm. Our fee agreement (some firms call it a search agreement) sets it all out. It is non-exclusive."
      >
        <PkCards items={GUARANTEE} cols={4} />
      </PkSection>

      <PkSection
        tone="dark"
        id="questions"
        kicker="Before you sign with anyone"
        title="Questions to ask"
        accent="any recruiter."
        lead="The fee is only half the story. Comparing legal recruiter fees? Ask these five questions before you sign a fee agreement."
      >
        <div className="fe-table">
          <div className="fe-table-head">
            <span>Ask</span>
            <span>Why it matters</span>
            <span>Orion’s answer</span>
          </div>
          {qs.map((q) => (
            <div key={q.q} className="fe-row">
              <p className="fe-q">{q.q}</p>
              <p className="fe-why">{q.why}</p>
              <p className="fe-us">{(terms as Record<string, string | number>)[q.term!]}</p>
            </div>
          ))}
        </div>
        <div className="fe-table-foot">
          <CopyQuestions questions={qs.map((q) => q.q)} />
        </div>
      </PkSection>

      <PkSection tone="light" id="terms-writing">
        <div className="fe-terms">
          <div>
            <div className="pk-head">
              <span className="pk-kicker">
                <span aria-hidden="true" />
                In writing
              </span>
              <h2 className="pk-h2">
                How our fee works, <em>on one page.</em>
              </h2>
              <p className="pk-sec-lead">
                No upfront fees and a 90-day replacement guarantee. Easy to forward to a partner.
              </p>
            </div>
            <PkFaq items={FAQ} />
          </div>
          <div className="pk-form fe-form">
            <TermsEmail />
          </div>
        </div>
        <div style={{ marginTop: 64 }}>
          <PkCallCard
            title="Ready to see who you’d be"
            accentWords="paying for?"
            text="Attorneys, paralegals and legal secretaries matched to your open position. No upfront fees, and you only pay if you hire."
            secondary={{ label: "Submit an open position", href: "/submit-job" }}
          />
        </div>
      </PkSection>

    </>
  );
}
