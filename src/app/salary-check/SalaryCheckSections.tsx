import React from "react";
import Link from "next/link";
import { loadSoc, money } from "@/data/pay/salaryCheck";

/* The static sections of /salary-check below the tool (server-rendered). Copy: .loop/32-salary-check/PLAN.md section 4. */

type Tone = "paper" | "white" | "blue" | "dark";

function Sec({ tone, kicker, title, accent, lead, children, labelId }: { tone: Tone; kicker: string; title: string; accent: string; lead?: string; children: React.ReactNode; labelId: string }) {
  return (
    <section className={`slc-sec is-${tone}`} aria-labelledby={labelId}>
      <div className="slc-wrap">
        <div className="slc-head">
          <span className="slc-kicker">
            <span aria-hidden="true" />
            {kicker}
          </span>
          <h2 className="slc-h2" id={labelId}>
            {title} <em>{accent}</em>
          </h2>
          {lead && <p className="slc-sec-lead">{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const HOW = [
  { t: "Tell us your role", d: "Pick your industry, role, state and years of experience." },
  { t: "Add your base pay", d: "Your yearly salary before tax, without bonus or benefits." },
  { t: "See where you stand", d: "We place your pay against the 10th to 90th percentile for your role in your area, and show open positions that fit." },
];

const SIGNS = [
  { h: "Legal", items: ["You've taken on more matters or responsibility without a raise.", "Newer hires at your firm are offered more than you earn.", "Your pay hasn't moved since you changed practice area or passed the bar."] },
  { h: "Finance and accounting", items: ["You earned your CPA, but your pay didn't change.", "You now own the close or reporting, with the same title and pay.", "Job posts for your role in your city list higher ranges."] },
  { h: "Executive", items: ["Your scope grew, with a new team, region or P&L, but your package didn't.", "Your bonus or equity is well below peers at companies your size.", "Your base hasn't been reviewed in over a year."] },
];

const AFFECTS = [
  { h: "Legal", p: "Practice area and how specialized the work is, firm size and whether the role bills, years in practice and bar admission in the state, and the city or whether the role is remote.", href: "/salaries/legal", link: "Legal pay guide →" },
  { h: "Finance and accounting", p: "A CPA license and the systems you know, company size, industry and how complex the books are, public accounting or industry, your level from staff to director, and location.", href: "/salaries/accounting-finance", link: "Accounting and finance pay guide →" },
  { h: "Executive", p: "Company revenue and headcount, the mix of base, bonus and equity, private, public or nonprofit ownership, the scope you lead, and location.", href: "/salaries/executive", link: "Executive pay guide →" },
];

const STEPS = [
  { t: "Build your case", d: "Note your results, new responsibilities and any credentials since your last raise. Bring market figures, like this check." },
  { t: "Ask at the right time", d: "Before budgets are set, or after a clear win, works best. Ask for a meeting about pay rather than raising it in passing." },
  { t: "Say it plainly", d: 'Try: "I\'d like to talk about my pay. Based on my role, my results and market data for my area, I believe a base of $X is fair. Can we work toward that?"' },
  { t: "Know your next step", d: "If pay can't move, ask what would change it and when. If the answer is no, it may be time to look at other positions." },
];

export async function SalaryCheckSections() {
  const [paralegal, accountant] = await Promise.all([loadSoc("23-2011"), loadSoc("13-2011")]);
  const faq = [
    { q: "How do I know if I'm being underpaid?", a: "Compare your base pay with what employers pay people in the same role and area. If you're below the 25th percentile, or well below the median for your experience, you may be underpaid. The check above does this in about a minute." },
    { q: "How does the salary check work?", a: "You choose your industry, role, state and years of experience, then add your base pay. We place it against BLS pay figures for your role in your area, from the 10th to the 90th percentile." },
    { q: "How accurate is it?", a: "The figures are official BLS estimates from employer surveys. They cover all experience levels and base pay only, so treat the result as a guide, not a final answer." },
    { q: "What percentile is a good salary?", a: "The median is the middle: half of people earn more and half earn less. The 25th to 75th percentile is the typical range. Where you should sit depends on your experience and the size of your role." },
    { q: "Does it include bonus or benefits?", a: "No. BLS wage figures are base pay, so enter your base salary only." },
    { q: "Am I underpaid as a paralegal?", a: `BLS reports a median annual wage of ${money(paralegal.national[2] as number)} for paralegals and legal assistants. Use the check above to compare your pay with your state and city.` },
    { q: "Am I underpaid as an accountant?", a: `BLS reports a median annual wage of ${money(accountant.national[2] as number)} for accountants and auditors. Run the check above for your state and city.` },
    { q: "How do I ask for a raise?", a: "Pick a good moment, bring your results and market figures, and name a number. If the answer is no, ask what would need to change and when." },
  ];

  return (
    <>
      <Sec tone="paper" kicker="How it works" title="How the salary check" accent="works." labelId="slc-how-h">
        <ol className="slc-steps">
          {HOW.map((s, i) => (
            <li key={s.t}>
              <span className="slc-num" aria-hidden="true">{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec tone="white" kicker="Our data" title="Where the" accent="numbers come from." labelId="slc-data-h">
        <p className="slc-p">The pay figures come from the U.S. Bureau of Labor Statistics (BLS) Occupational Employment and Wage Statistics program, May 2025. BLS collects wage data from employers across the country and publishes it by occupation, state and metro area.</p>
        <p className="slc-p">BLS groups job titles into occupations. A controller, for example, is counted with financial managers, and an associate attorney with lawyers. Your result shows which occupation your role falls under.</p>
        <p className="slc-p">Where a professional body publishes figures for a specific role, we show them too, each with its own source: NALP for first-year associates, ACC for in-house counsel, the AICPA for new accountants at CPA firms and the Chief Executive Group for private-company executives. We never mix sources into one number.</p>
        <div className="slc-good">
          <h3>Good to know</h3>
          <ul>
            <li>Base pay only: no bonus, equity or benefits.</li>
            <li>All experience levels are counted together.</li>
            <li>Self-employed people aren&apos;t included.</li>
            <li>BLS shows very high wages as a capped value.</li>
          </ul>
        </div>
      </Sec>

      <Sec tone="paper" kicker="Signs to watch" title="Signs you may be" accent="underpaid." lead="A number is a start. These signs point the same way." labelId="slc-signs-h">
        <div className="slc-cols">
          {SIGNS.map((c) => (
            <div key={c.h} className="slc-col">
              <h3>{c.h}</h3>
              <ul>
                {c.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Sec>

      <Sec tone="white" kicker="What moves pay" title="What affects pay" accent="in your field." labelId="slc-affects-h">
        <div className="slc-cols">
          {AFFECTS.map((c) => (
            <div key={c.h} className="slc-col">
              <h3>{c.h}</h3>
              <p>{c.p}</p>
              <Link href={c.href}>{c.link}</Link>
            </div>
          ))}
        </div>
      </Sec>

      <Sec tone="dark" kicker="Next steps" title="If you're underpaid," accent="here's what to do." labelId="slc-next-h">
        <ol className="slc-steps is-four">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <span className="slc-num" aria-hidden="true">{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
        <Link href="/jobs" className="slc-textlink">
          See open jobs →
        </Link>
      </Sec>

      <section className="slc-sec is-white" aria-labelledby="slc-faq-h">
        <div className="slc-wrap">
          <div className="slc-faq-wrap">
            <div className="slc-head">
              <span className="slc-kicker">
                <span aria-hidden="true" />
                Questions
              </span>
              <h2 className="slc-h2" id="slc-faq-h">
                Salary check, <em>answered.</em>
              </h2>
            </div>
            <div className="slc-faq">
              {faq.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>
                    <h3>{f.q}</h3>
                    <span className="slc-faq-ico" aria-hidden="true" />
                  </summary>
                  <p className="slc-faq-a">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="slc-closing" aria-labelledby="slc-close-h">
        <div className="slc-closing-wrap">
          <div>
            <span className="slc-kicker">
              <span aria-hidden="true" />
              Ready for a change?
            </span>
            <h2 className="slc-h2" id="slc-close-h">
              See positions that <em>fit your next move.</em>
            </h2>
          </div>
          <div>
            <p className="slc-lead">Browse open legal, finance and executive positions, with pay shown when the employer shares it.</p>
            <Link href="/jobs" className="slc-btn">
              See open jobs →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
