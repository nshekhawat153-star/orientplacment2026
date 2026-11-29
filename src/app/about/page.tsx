import React from "react";
import type { Metadata } from "next";
import "./about.css";
import { trust, sendingDomains } from "@/data";
import { PeopleSection } from "@/components/PeopleSection";
import { HomeReviews } from "@/components/HomeReviews";
import { PkHero, PkSection, PkSteps, PkCallCard, PkStats, PkCheck } from "@/components/PageKit";

export const metadata: Metadata = {
  title: "About Orion Placement | Legal Recruiting Team",
  description:
    "Orion Placement is a legal recruiting team in Fort Lauderdale, placing attorneys and paralegals at law firms. Meet the founders, Justin and Jon.",
  alternates: { canonical: "https://www.orionplacement.com/about/" },
};

const STEPS = [
  { t: "Justin takes your open position", d: "Practice focus, billing years, pay band and firm culture, covered in a friendly 15-minute call. Justin then sends the fee agreement.", tag: "For Law Firms" },
  { t: "Jon sends candidate submissions", d: "Our team checks bar standing and career goals for each candidate. Jon then sends you a redacted resume.", tag: "For Law Firms" },
  { t: "Details shared with approval", d: "Once the fee agreement is signed, we release the candidate details with their approval. It protects their confidentiality.", tag: "Candidate approval" },
  { t: "One fee, on start", d: "Invoiced on the first day of employment and due in 15 days, with a 90-day replacement guarantee. Free for candidates.", tag: "Start date" },
];

const NEVER = [
  "Ask a firm for upfront fees or a wire transfer",
  "Charge candidates any fee",
  "Share a candidate’s identity without their approval",
  "Email you from Gmail, Yahoo or other public addresses",
];

export default function AboutPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.orionplacement.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "About",
          item: "https://www.orionplacement.com/about/",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Orion Placement",
      url: "https://www.orionplacement.com/",
      description:
        "Contingency legal recruiter for small and mid-size US law firms: attorneys, paralegals and legal assistants.",
      email: "justin@orionplacement.com",
      employee: [
        {
          "@type": "Person",
          name: "Justin",
          email: "justin@orionplacement.com",
        },
        {
          "@type": "Person",
          name: "Jon",
          email: "jon@orionplacement.com",
        },
      ],
      knowsAbout: [
        "Legal recruiting",
        "Attorney placement",
        "Paralegal placement",
      ],
      areaServed: { "@type": "Country", name: "United States" },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PkHero
        eyebrow="About Orion · Legal recruiting"
        title="A small legal recruiting team"
        accent="you can reach directly."
        lead={`Orion Placement is a legal recruiting firm in ${trust.place.split(",")[0]} that has placed attorneys and paralegals with law firms across the US since ${trust.since}.`}
        primary={{ label: "Book a Call with Justin", href: trust.calendly }}
        secondary={{ label: "See Current Jobs", href: "/jobs" }}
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

      <PkSection
        tone="light"
        id="people"
        kicker="The team"
        title="Two founders you can"
        accent="reach by name."
        lead="Justin, the owner, and Jon, his co-founder, run our legal recruiting firm and work with you personally, from the first call to a signed offer."
        className="ab-team"
      >
        <PeopleSection />
      </PkSection>

      <PkSection
        tone="dark"
        kicker="How we work"
        title="Both sides say yes"
        accent="before names are shared."
        lead="Firms only pay if they hire our candidate and they start working for them. Candidates never pay a thing."
      >
        <PkSteps steps={STEPS} />
      </PkSection>

      <PkSection tone="light" id="email-check" className="ab-verify">
        <div className="ab-verify-grid">
          <div className="pk-head">
            <span className="pk-kicker">
              <span aria-hidden="true" />
              Is it really us?
            </span>
            <h2 className="pk-h2">
              Check an email is <em>really from Orion.</em>
            </h2>
            <p className="pk-sec-lead">
              Real Orion emails come only from the domain below. If anything else reaches you in Orion’s name, forward it
              to Justin and he&apos;ll confirm before you reply.
            </p>
            <div className="ab-domains">
              {sendingDomains.map((d) => (
                <code key={d}>@{d}</code>
              ))}
            </div>
          </div>
          <div className="ab-never">
            <h3>Orion will never</h3>
            <ul>
              {NEVER.map((n) => (
                <li key={n}>
                  <span aria-hidden="true">×</span>
                  {n}
                </li>
              ))}
            </ul>
            <p>
              <PkCheck /> Unsure? Ask Justin to confirm. We reply quickly.
            </p>
          </div>
        </div>
      </PkSection>

      <HomeReviews />

      <PkSection tone="light" id="contact">
        <PkCallCard
          title="Talk to us"
          accentWords="directly."
          text="A friendly 15-minute call about your open role or a confidential move. No upfront fees, and you only pay if you hire."
          secondary={{ label: "Upload your resume", href: "/upload-resume" }}
        />
      </PkSection>
    </>
  );
}
