import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import "./about.css";
import { sendingDomains } from "@/data";
import { PeopleSection } from "@/components/PeopleSection";
import { HomeReviews } from "@/components/HomeReviews";

const SITE = "https://www.orionplacement.com";

export const metadata: Metadata = {
  title: "About Orion Placement | Legal, Finance & Executive Hiring",
  description:
    "Recruiting firm in Fort Lauderdale placing legal, finance and executive hires across the US since 2022. Meet founders Justin Sofman and Jon Missirlian.",
  alternates: { canonical: `${SITE}/about` },
};

const PROOF = [
  { v: "30+", k: "Hires a month" },
  { v: "200+", k: "Hires in the last 12 months" },
  { v: "28", k: "Repeat clients" },
  { v: "5.0", k: "From 60 Google reviews" },
];

const PRINCIPLES = [
  { t: "We talk with every candidate first", d: "Everyone we send is someone our team has spoken with and believes is worth your time." },
  { t: "Terms in plain words", d: "No upfront fees, a non-exclusive fee agreement and a 90-day replacement guarantee, explained before you meet anyone." },
  { t: "Honest about fit and pay", d: "If the pay or the brief will make a search hard, we tell you, and we suggest what might help." },
  { t: "Clients who come back", d: "28 clients have hired with us more than once. We'd like you to be next." },
];

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const AREAS = [
  {
    t: "Legal",
    d: "Associates, senior attorneys, paralegals and legal staff for law firms and in-house teams.",
    link: "Legal recruiting",
    href: "/industries/legal",
    icon: (
      <Icon>
        <path d="M16 5v21M9 26h14M6 9h20" />
        <path d="M6 9l-3.5 9a3.5 3.5 0 007 0L6 9zM26 9l-3.5 9a3.5 3.5 0 007 0L26 9z" />
      </Icon>
    ),
  },
  {
    t: "Finance and accounting",
    d: "Accountants, controllers, tax and audit professionals and finance leaders.",
    link: "Finance recruiting",
    href: "/industries/finance",
    icon: (
      <Icon>
        <path d="M5 27h22M8 27V16M15 27V8M22 27V13" />
        <path d="M6 10l6-4 5 3 8-5" />
      </Icon>
    ),
  },
  {
    t: "Executive search",
    d: "Confidential searches for C-suite, vice president and director hires.",
    link: "Executive search",
    href: "/industries/executives",
    icon: (
      <Icon>
        <rect x="4" y="10" width="24" height="16" rx="3" />
        <path d="M12 10V7a2 2 0 012-2h4a2 2 0 012 2v3M4 18h24M14 18v3h4v-3" />
      </Icon>
    ),
  },
];

const STEPS = [
  { t: "Tell us about the position", d: "The role, the experience you need and the pay range. A few details is enough to start." },
  { t: "We find and talk with candidates", d: "We search our network and reach out to people who fit, and speak with each of them first." },
  { t: "See who fits before you commit", d: "You see a redacted resume first. Reading it commits you to nothing." },
  { t: "Hire, then pay", d: "You only pay if you hire our candidate and they start, with a 90-day replacement guarantee." },
];

const NEVER = [
  "Ask for upfront fees or a wire transfer before you hire",
  "Charge candidates any fee",
  "Email you from Gmail, Yahoo or other public addresses",
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Head({ kicker, title, accent, lead }: { kicker: string; title: string; accent: string; lead?: string }) {
  return (
    <div className="ab-head">
      <span className="ab-kicker">
        <span aria-hidden="true" />
        {kicker}
      </span>
      <h2 className="ab-h2">
        {title} <em>{accent}</em>
      </h2>
      {lead && <p className="ab-sec-lead">{lead}</p>}
    </div>
  );
}

function Section({ tone, id, className = "", children }: { tone: "paper" | "white" | "blue" | "dark"; id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`ab-sec is-${tone} ${className}`.trim()} id={id}>
      <div className="ab-wrap">{children}</div>
    </section>
  );
}

function Actions({ className = "" }: { className?: string }) {
  return (
    <div className={`ab-actions ${className}`.trim()}>
      <Link href="/find-candidates" className="ab-btn">
        Find candidates <Arrow />
      </Link>
      <Link href="/submit-job" className="ab-btn is-ghost">
        Start a custom search
      </Link>
    </div>
  );
}

export default function AboutPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE}/about` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE}/#org`,
      name: "Orion Placement",
      url: `${SITE}/`,
      foundingDate: "2022",
      description:
        "Contingency recruiting firm placing attorneys, paralegals, finance and accounting professionals and senior leaders with employers across the US.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "510 Southeast 5th Avenue, Unit 1513",
        addressLocality: "Fort Lauderdale",
        addressRegion: "FL",
        postalCode: "33301",
        addressCountry: "US",
      },
      email: "justin@orionplacement.com",
      founder: [
        { "@type": "Person", name: "Justin Sofman", jobTitle: "Co-Founder and Owner" },
        { "@type": "Person", name: "Jon Missirlian", jobTitle: "Co-Founder" },
      ],
      knowsAbout: ["Legal recruiting", "Finance and accounting recruiting", "Executive search"],
      areaServed: { "@type": "Country", name: "United States" },
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* 2.1 Hero */}
      <section className="ab-hero">
        <div className="ab-hero-wrap">
          <span className="ab-eyebrow">
            <span aria-hidden="true" />
            About Orion
          </span>
          <h1 className="ab-h1">
            A recruiting firm built on <em>doing what we say.</em>
          </h1>
          <p className="ab-lead">
            Orion Placement is a recruiting firm in Fort Lauderdale. Since 2022 we&apos;ve placed{" "}
            <mark className="ab-mark">attorneys, paralegals, finance and accounting professionals and senior leaders</mark> with employers across the US.
          </p>
          <Actions />
          <ul className="ab-proof">
            {PROOF.map((p) => (
              <li key={p.k}>
                <strong>{p.v}</strong>
                <span>{p.k}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2.2 Founders */}
      <Section tone="paper" id="people" className="ab-team">
        <Head
          kicker="The founders"
          title="Two founders,"
          accent="more than 30 years in recruiting."
          lead="Justin Sofman and Jon Missirlian started Orion in 2022. You work with them directly, from the first conversation to your new hire's first day."
        />
        <PeopleSection showCta={false} />
      </Section>

      {/* 2.3 How we work */}
      <Section tone="white">
        <Head kicker="How we work" title="What you can" accent="count on." />
        <ol className="ab-prin">
          {PRINCIPLES.map((p, i) => (
            <li key={p.t} className="ab-prin-item">
              <span className="ab-prin-n" aria-hidden="true">
                {i + 1}
              </span>
              <span className="ab-prin-rule" aria-hidden="true" />
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 2.4 Who we recruit for */}
      <Section tone="blue">
        <Head kicker="Who we recruit for" title="Three areas," accent="one way of working." />
        <div className="ab-areas">
          {AREAS.map((a) => (
            <article key={a.t} className="ab-area">
              <span className="ab-area-ico">{a.icon}</span>
              <h3>{a.t}</h3>
              <p>{a.d}</p>
              <Link href={a.href} className="ab-link">
                {a.link} <Arrow />
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* 2.5 Process */}
      <Section tone="dark">
        <Head kicker="The process" title="Four steps, and" accent="nothing upfront." />
        <ol className="ab-tl">
          {STEPS.map((s, i) => (
            <li key={s.t} className="ab-tl-step">
              <span className="ab-tl-node" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="ab-tl-more">
          <Link href="/fees" className="ab-link is-light">
            How our fees work <Arrow />
          </Link>
        </p>
      </Section>

      {/* 2.6 Reviews (shared section, carries id="reviews") */}
      <HomeReviews />

      {/* 2.7 Is it really us? */}
      <Section tone="paper" id="email-check">
        <div className="ab-verify">
          <div>
            <Head
              kicker="Is it really us?"
              title="Check an email is"
              accent="really from Orion."
              lead="Real Orion emails come only from the domain below. If anything else reaches you in our name, forward it to us and we'll confirm before you reply."
            />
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
            <p>Unsure? Forward the email to us and we&apos;ll confirm. We reply quickly.</p>
          </div>
        </div>
      </Section>

      {/* 2.8 Contact */}
      <Section tone="dark" id="contact">
        <div className="ab-contact">
          <div>
            <Head
              kicker="Contact"
              title="Talk to"
              accent="our team."
              lead="Tell us about the position you're hiring for, or ask us anything about how we work."
            />
            <Actions className="is-left" />
          </div>
          <div className="ab-card">
            <div className="ab-card-row">
              <span className="ab-card-k">Office</span>
              <p>
                510 Southeast 5th Avenue, Unit 1513
                <br />
                Fort Lauderdale, FL 33301
              </p>
            </div>
            <div className="ab-card-row">
              <span className="ab-card-k">Email</span>
              <p>
                <a href="mailto:justin@orionplacement.com">justin@orionplacement.com</a>
              </p>
            </div>
            <p className="ab-card-foot">
              Looking for your next role?{" "}
              <Link href="/jobs" className="ab-link is-light">
                See open jobs <Arrow />
              </Link>
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
