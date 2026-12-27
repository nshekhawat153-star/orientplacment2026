import React from "react";
import Link from "next/link";
import Image from "next/image";
import "./home-faq-tools.css";
import { people, trust, terms } from "@/data";
import { Icon } from "./icons";

/* ------------------------------------------------------------------
   Homepage: the FAQ (full width) with a "still have a question?" card under it, and a separate Resources section
   (the free hiring tools) that sits above it.
   Nine questions law firms search for, answered in plain words (no fee percentage).
   ------------------------------------------------------------------ */

/* Single source for the visible FAQ and the FAQPage JSON-LD on the homepage (src/app/page.tsx).
   Plain strings only, so the schema text is identical to what visitors read. */
export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "How much does a recruiter cost?",
    a: "Nothing up front. We work on a contingency basis, so you only pay if you hire our candidate and they start working for you. The fee is based on the hire's first-year base salary and set out in our fee agreement (some recruiters call it a search agreement), invoiced on the first day of employment. The fee agreement is non-exclusive, so you can keep recruiting your own way.",
  },
  {
    q: "How quickly can you fill a position?",
    a: "On average, about 30 days. An open position weighs on your whole team, so we start sending candidates quickly, and you choose who to interview.",
  },
  {
    q: "Which industries do you recruit for?",
    a: "Three: legal, finance and executive search. In legal we place associate attorneys, of counsel, partners, in-house counsel, paralegals and legal assistants. In finance we place finance professionals from analysts to CFOs, and in executive search we help with C-suite and other senior leadership hires. We're based in Fort Lauderdale, Florida, and place across the US. Most of our clients are small and mid-size firms and companies, and we also work with boutiques and national firms.",
  },
  {
    q: "Do you do direct hire or temp placements?",
    a: "We do direct hire, also called permanent placement. Every hire joins your team as a permanent member. We don't place temporary or contract staff.",
  },
  {
    q: "What is a redacted resume (also called a blind resume)?",
    a: "It's a candidate's resume with identifying details, such as their name and current firm, removed so their search stays confidential. We send one first, with no commitment from you. We send the fee agreement before we release the candidate's details, and the details follow with the candidate's approval.",
  },
  {
    q: "What happens if a hire doesn't work out?",
    a: `Our ${terms.guaranteeDays}-day replacement guarantee covers you. If the hire leaves or is let go within ${terms.guaranteeDays} days of starting, we search again and send replacements at no additional fee. It's part of our fee agreement. The guarantee applies when the original invoice is paid on time, and it doesn't cover a hire leaving because of redundancy or a team or practice closing.`,
  },
];

const TOOLS = [
  {
    href: "/resources#legal",
    icon: "chart",
    title: "Legal hiring guides",
    line: "Pay, job boards, sources and a hiring kit",
  },
  {
    href: "/resources#finance",
    icon: "doc",
    title: "Finance guides",
    line: "Pay, job boards, sources and a hiring kit",
  },
  {
    href: "/resources#executive",
    icon: "post",
    title: "Executive guides",
    line: "Pay, job boards, sources and a hiring kit",
  },
  {
    href: "/resources",
    icon: "school",
    title: "All hiring guides",
    line: "Every guide in one place",
  },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

/** "Ask our team" opens an email to the address already used on the site (no calendar booking) */
const ASK_TEAM_EMAIL = (people.find((p) => p.id === "justin") || people[0]).email;
const ASK_TEAM_HREF = `mailto:${ASK_TEAM_EMAIL}?subject=${encodeURIComponent("A question about hiring through Orion Placement")}`;

export function HomeFaqTools() {
  const justin = people.find((p) => p.id === "justin") || people[0];

  return (
    <section className="hft" id="faq" aria-labelledby="hft-h">
      <div className="hft-wrap">
        <header className="hft-head">
          <p className="hft-eyebrow">
            <span aria-hidden="true" />
            Questions
          </p>
          <h2 id="hft-h" className="hft-h2">
            What employers ask us <em>first.</em>
          </h2>
          <p className="hft-lede">Straight answers about how we work, what it costs, and what happens if a hire does not work out.</p>
        </header>

        <div className="hft-body">
          {/* FAQ */}
          <div className="hft-faq">
            {HOME_FAQS.map((f, i) => (
              <details key={f.q} className="hft-item" open={i === 0}>
                <summary>
                  <span className="hft-n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="hft-q">{f.q}</span>
                  <span className="hft-plus" aria-hidden="true" />
                </summary>
                <div className="hft-a">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* Still have a question: email the team (no calendar booking) */}
        <div className="hft-ask">
          <Image src={justin.photo} alt="" width={112} height={112} className="hft-ask-photo" />
          <div className="hft-ask-text">
            <p className="hft-ask-q">Still have a question?</p>
            <p className="hft-ask-sub">Send us a note. We&apos;ll get back to you ASAP, and we&apos;re happy to help.</p>
          </div>
          <a className="hft-ask-btn" href={ASK_TEAM_HREF}>
            Ask our team <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

/** Free hiring tools: their own section, placed above the FAQ */
export function HomeResources() {
  return (
    <section className="hres" id="resources" aria-labelledby="hres-h">
      <div className="hres-wrap">
        <header className="hres-head">
          <p className="hres-eyebrow">
            <span aria-hidden="true" />
            Resources
          </p>
          <h2 id="hres-h" className="hres-h2">
            Hiring on your own? <em>We&rsquo;ve got you.</em>
          </h2>
          <p className="hres-lede">
            Not every search needs a recruiter. These are the free guides and kits we&rsquo;d want in your shoes, to help you hire with a little less stress.
          </p>
        </header>

        <ul className="hres-grid">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="hres-card">
                <span className="hres-ico" aria-hidden="true">
                  <Icon name={t.icon} />
                </span>
                <span className="hres-title">{t.title}</span>
                <span className="hres-line">{t.line}</span>
                <span className="hres-go" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
