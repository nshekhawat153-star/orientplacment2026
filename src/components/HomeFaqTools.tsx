import React from "react";
import Link from "next/link";
import Image from "next/image";
import "./home-faq-tools.css";
import { people, trust, terms } from "@/data";
import { Icon } from "./icons";

/* ------------------------------------------------------------------
   Homepage: FAQ + free hiring tools in one section.
   Nine questions law firms search for, answered in plain words (no fee percentage).
   ------------------------------------------------------------------ */

/* Single source for the visible FAQ and the FAQPage JSON-LD on the homepage (src/app/page.tsx).
   Plain strings only, so the schema text is identical to what visitors read. */
export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: "How much does a legal recruiter cost?",
    a: "We work on a contingency basis, with no upfront fees. You only pay if you hire our candidate and they start working for you. The fee is based on the hire's first-year base salary and set out in our fee agreement (some firms call it a search agreement), invoiced on the first day of employment and due in 15 days. The fee agreement is non-exclusive.",
  },
  {
    q: "What does a legal recruiter do?",
    a: `A legal recruiter (sometimes called an attorney recruiter or law firm recruiter) finds and screens attorneys and paralegals for your open positions. We reach active and passive candidates from a ${trust.activePool} legal pool and send a redacted resume for each one. You choose who to interview and who to hire.`,
  },
  {
    q: "How do I choose a legal recruiter?",
    a: `Ask how the recruiter is paid, what the fee agreement says and whether there's a replacement guarantee. Look for plain terms, no upfront fees and a non-exclusive fee agreement. Then read what real clients say. Ours are public on Google, rated ${trust.rating} from ${trust.reviews} reviews.`,
  },
  {
    q: "Do you place attorneys nationwide?",
    a: "Yes. We're based in Fort Lauderdale, Florida, and we place associate attorneys, of counsel, partners, in-house counsel, paralegals and legal assistants across the US. Most of our clients are small and mid-size firms, and we also work with boutiques and national firms.",
  },
  {
    q: "Do you do direct hire or temp placements?",
    a: "We do direct hire, also called permanent placement. Every hire joins your firm as a permanent member of the team. We don't place temporary or contract staff.",
  },
  {
    q: "What is a redacted resume (also called a blind resume)?",
    a: "It's a candidate's resume with identifying details, such as their name and current firm, removed so their search stays confidential. We send one first, with no commitment from you. Justin sends the fee agreement before we release the candidate's details, and the details follow with the candidate's approval.",
  },
  {
    q: "What happens if a hire doesn't work out?",
    a: `Our ${terms.guaranteeDays}-day replacement guarantee covers you. If the hire leaves or is let go within ${terms.guaranteeDays} days of starting, we search again and send replacements at no additional fee. It's part of our fee agreement. The guarantee applies when the original invoice is paid within 15 days, and it doesn't cover a hire leaving because of firm redundancy or a practice group closing.`,
  },
];

const TOOLS = [
  {
    href: "/salaries/estate-planning-attorney/houston-tx",
    icon: "chart",
    title: "Salary guides",
    line: "Pay bands by practice, city and years",
  },
  {
    href: "/hiring-kit/estate-planning-attorney",
    icon: "doc",
    title: "Hiring kits",
    line: "Job description, interview questions, scorecard",
  },
  {
    href: "/where-to-post/houston-tx",
    icon: "post",
    title: "Where to post a job",
    line: "Legal job boards compared on cost and speed",
  },
  {
    href: "/where-to-hire/houston-tx",
    icon: "school",
    title: "Where to hire from",
    line: "Law schools, paralegal programs and bar groups",
  },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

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
            What firms ask us <em>first.</em>
          </h2>
          <p className="hft-lede">Straight answers about legal recruiting, and free tools if you would rather run the hire yourself.</p>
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

          {/* Free tools + a person to call */}
          <aside className="hft-side" id="resources" aria-labelledby="hft-tools-h">
            <div className="hft-tools">
              <p className="hft-tools-k" id="hft-tools-h">
                Free hiring tools <span>No sign-up</span>
              </p>
              <ul>
                {TOOLS.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="hft-tool">
                      <span className="hft-tool-ico" aria-hidden="true">
                        <Icon name={t.icon} />
                      </span>
                      <span className="hft-tool-text">
                        <span className="hft-tool-title">{t.title}</span>
                        <span className="hft-tool-line">{t.line}</span>
                      </span>
                      <span className="hft-tool-go" aria-hidden="true">
                        <ArrowIcon />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hft-call">
              <Image
                src={justin.photo}
                alt=""
                width={96}
                height={96}
                className="hft-call-photo"
              />
              <div className="hft-call-text">
                <p className="hft-call-q">Still have a question?</p>
                <p className="hft-call-sub">We reply quickly, and we&apos;re happy to chat anytime.</p>
              </div>
              <a className="hft-call-btn" href={justin.calendly || trust.calendly} target="_blank" rel="noopener noreferrer">
                Book a call with Justin <ArrowIcon />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
