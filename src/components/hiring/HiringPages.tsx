import { Suspense } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ENTRY_BY_ID,
  FAMILY_BY_ID,
  GUIDE_CARD_TITLES,
  OUTREACH_TEMPLATE,
  PAY_LAWS,
  PAY_LAW_LINE,
  PRICE_LINE,
  SITE_URL,
  STATS,
  guideFor,
  tableFor,
  type Closing as GuideClosing,
  type Entry,
  type GuidePage,
  type Industry,
  type Side,
} from "@/data/hiring";
import { HiringPlanForm } from "./HiringPlanForm";
import { GoogleBadge } from "./GoogleBadge";
import { GUIDE_PHOTO, type Photo } from "./photos";
import { entryName } from "./entryName";
import { relatedGuides, type GuideTool } from "./guideLinks";
import "./hiring.css";

/** The part of each H1 shown in italic blue (set here, not computed). */
const ACCENT: Record<string, string> = {
  "/where-to-post-a-job/legal": "where attorneys and paralegals actually look",
  "/where-to-post-a-job/accounting-finance": "from CPA societies to FP&A",
  "/where-to-post-a-job/executive": "what works better for senior hires",
  "/where-to-hire-from/legal": "where good ones come from",
  "/where-to-hire-from/accounting-finance": "where to find them",
  "/where-to-hire-from/executive": "start with people, not postings",
};

/** An H2 or H3 written as plain text with ONE accent phrase between asterisks, e.g. "Attorney *job boards*". The split lives in the data. */
export function Heading({ text }: { text: string }) {
  const m = /^(.*?)\*([^*]+)\*(.*)$/.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]}
      <em>{m[2]}</em>
      {m[3]}
    </>
  );
}
/** The same text without the markers, for JSON-LD and alt text. */
export const plainHeading = (text: string) => text.replace(/\*/g, "");

export function Accent({ text, phrase }: { text: string; phrase?: string }) {
  const i = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <em>{phrase}</em>
      {text.slice(i + phrase.length)}
    </>
  );
}

export const Tick = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

function ldJson(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function Jsonld({ items }: { items: unknown[] }) {
  return items.map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(d) }} />);
}

export function crumbs(path: string, name: string) {
  const list = [
    { name: "Home", item: `${SITE_URL}/` },
    { name: "Resources", item: `${SITE_URL}/resources` },
    { name, item: `${SITE_URL}${path}` },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
  };
}

export const faqLd = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

const itemListLd = (entries: Entry[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: entries
    .filter((e) => e.url)
    .map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: e.url })),
});

function priceText(e: Entry): string {
  return e.price ? e.price.text : e.priceNote ?? "";
}

/* ---------------- shared sections ---------------- */

export function Hero({ path, h1, lead, ticks, photo, side, industry, form, accent, badge }: { path: string; h1: string; lead: string; ticks?: string[]; photo: Photo; side?: Side; industry?: Industry; form?: ReactNode; accent?: string; badge?: boolean }) {
  return (
    <section className="hp-hero">
      <Image src={photo.src} alt={photo.alt} fill sizes="100vw" priority className="hp-hero-img" />
      <div className="hp-wrap hp-hero-grid">
        <div>
          <h1>
            <Accent text={h1} phrase={accent ?? ACCENT[path]} />
          </h1>
          <p className="hp-lead">{lead}</p>
          {badge && <GoogleBadge />}
          {ticks && (
            <ul className="hp-ticks">
              {ticks.map((t) => (
                <li key={t}>
                  <Tick />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Suspense fallback={<div className="hp-card" style={{ minHeight: 520 }} aria-busy="true" />}>
          {form ?? <HiringPlanForm side={side ?? "post"} industry={industry ?? "legal"} />}
        </Suspense>
      </div>
    </section>
  );
}

export function Closing({ c }: { c: GuideClosing }) {
  return (
    <section className="hp-closing">
      <div className="hp-wrap">
        <h2>{c.heading}</h2>
        <p>{c.body}</p>
        <ul className="hp-checks">
          {c.checklist.map((t) => (
            <li key={t}>
              <Tick />
              {t}
            </li>
          ))}
        </ul>
        <div className="hp-cta">
          <Link className="is-primary" href={c.primary.href}>
            {c.primary.label}
          </Link>
          <Link className="is-secondary" href={c.secondary.href}>
            {c.secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

export type Tone = "paper" | "white";
/** Hands out alternating section backgrounds in page order (paper, white, paper ...). Call once per section, in render order. */
export function toneCycle(start: Tone = "paper") {
  let i = start === "paper" ? 0 : 1;
  return () => (i++ % 2 === 0 ? "paper" : "white") as Tone;
}
export const secClass = (tone: Tone) => `hp-sec hp-sec-${tone}`;

export function Faq({ faq, heading = "Questions people *ask*", tone = "paper" }: { faq: { q: string; a: string }[]; heading?: string; tone?: Tone }) {
  return (
    <section className={secClass(tone)}>
      <div className="hp-wrap">
        <div className="hp-sec-head">
          <h2>
            <Heading text={heading} />
          </h2>
        </div>
        <div className="hp-faq">
          {faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PhotoCard({ href, photo, title, line, cta = "See the guide" }: { href: string; photo: Photo; title: string; line?: string; cta?: string }) {
  return (
    <Link href={href} className="hp-icard">
      <div className="hp-icard-img">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 100vw, 380px" />
      </div>
      <div className="hp-icard-body">
        <h3>{title}</h3>
        {line && <p>{line}</p>}
        <span className="hp-arrow">{cta} &rarr;</span>
      </div>
    </Link>
  );
}

const MORE_NOUN: Record<Industry, string> = { legal: "legal", finance: "finance", executive: "executive" };
const MORE_PHRASE: Record<Industry, string> = {
  legal: "attorneys, paralegals and legal staff",
  finance: "accountants, controllers and finance leaders",
  executive: "executives and senior leaders",
};

/** "More guides": the other three guides of the SAME industry, nothing from other industries. */
export function MoreGuides({ tool, industry, tone = "paper" }: { tool: GuideTool; industry: Industry; tone?: Tone }) {
  return (
    <section className={secClass(tone)}>
      <div className="hp-wrap">
        <div className="hp-sec-head">
          <h2>
            <Heading text={`Keep planning your *${MORE_NOUN[industry]} hire*`} />
          </h2>
          <p>Three more guides for hiring {MORE_PHRASE[industry]}.</p>
        </div>
        <div className="hp-cards hp-related">
          {relatedGuides(tool, industry).map((g) => (
            <PhotoCard key={g.id} href={g.href} photo={g.photo} title={g.title} line={g.blurb} cta={g.cta} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- where to post / where to hire from guides ---------------- */

export function GuidePageView({ side, industry }: { side: Side; industry: Industry }) {
  const g: GuidePage = guideFor(side, industry);
  const path = g.meta.path;
  const sections = g.sections.map((s) => ({ ...s, rows: tableFor(side, industry, s.family) }));
  const shown = [...new Map(sections.flatMap((s) => s.rows).map((e) => [e.id, e])).values()];
  const stat = g.stat ? STATS.find((x) => x.id === g.stat) : undefined;
  const photo = GUIDE_PHOTO[side][industry];
  const tone = toneCycle("paper");
  return (
    <main className="hp">
      <Jsonld items={[crumbs(path, GUIDE_CARD_TITLES[side][industry]), faqLd(g.faq), itemListLd(shown)]} />
      <Hero path={path} h1={g.hero.h1} lead={g.hero.lead} photo={photo} side={side} industry={industry} badge />

      <section className={secClass(tone())}>
        <div className="hp-wrap">
          <div className="hp-answer">
            <h2>
              <Heading text={g.shortAnswer.heading} />
            </h2>
            <p>{g.shortAnswer.intro}</p>
            <ol>
              {g.shortAnswer.picks.map((p) => (
                <li key={p.id}>
                  <b>{ENTRY_BY_ID[p.id].name}.</b> {p.line}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className={secClass(tone())} id="tables">
        <div className="hp-wrap">
          {sections.map((s) => (
            <div key={s.family} className="hp-gsec" id={s.family}>
              <h2>
                <Heading text={s.heading} />
              </h2>
              <p>{s.intro}</p>
              <div className="hp-table-wrap">
                <table className="hp-table">
                  <caption className="hp-sr">{FAMILY_BY_ID[s.family].label}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{side === "post" ? "Where to post" : "Where to look"}</th>
                      <th scope="col">Best for</th>
                      <th scope="col">{side === "post" ? "Price or note" : "How to reach"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.rows.map((e) => (
                      <tr key={e.id}>
                        <td data-label={side === "post" ? "Where to post" : "Where to look"}>{entryName(e)}</td>
                        <td data-label="Best for">{e.bestFor}</td>
                        <td data-label={side === "post" ? "Price or note" : "How to reach"}>{side === "post" ? priceText(e) : e.howTo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>

      {side === "post" && g.priceNote && (
        <section className={secClass(tone())}>
          <div className="hp-wrap hp-sec-head">
            <h2>
              <Heading text={g.priceNote.heading} />
            </h2>
            {g.priceNote.body.map((b) => (
              <p key={b}>{b}</p>
            ))}
            {stat && (
              <p className="hp-stat">
                {stat.text}{" "}
                <a href={stat.url} target="_blank" rel="nofollow noopener noreferrer">
                  Source: {stat.publisher}, {stat.year}
                </a>
              </p>
            )}
          </div>
        </section>
      )}

      {side === "post" && g.payLaws && (
        <section className={secClass(tone())} id="pay-laws">
          <div className="hp-wrap">
            <div className="hp-sec-head">
              <h2>
                <Heading text={g.payLaws.heading} />
              </h2>
              <p>{g.payLaws.intro}</p>
            </div>
            <div className="hp-table-wrap">
              <table className="hp-table hp-paylaw">
                <caption className="hp-sr">States that ask for a pay range in job postings</caption>
                <thead>
                  <tr>
                    <th scope="col">Place</th>
                    <th scope="col">What goes in the posting</th>
                    <th scope="col">Since</th>
                    <th scope="col">Who it covers</th>
                    <th scope="col">Official page</th>
                  </tr>
                </thead>
                <tbody>
                  {PAY_LAWS.map((p) => (
                    <tr key={p.place}>
                      <td data-label="Place">{p.place}</td>
                      <td data-label="What goes in the posting">{p.rule}</td>
                      <td data-label="Since">{p.from}</td>
                      <td data-label="Who it covers">{p.whoItCovers}</td>
                      <td data-label="Official page">
                        <a href={p.source} target="_blank" rel="nofollow noopener noreferrer">
                          Read it<span className="hp-sr"> ({p.place}, opens in a new tab)</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hp-price-line">{PAY_LAW_LINE}</p>
          </div>
        </section>
      )}

      {side === "hire" && g.passive && (
        <section className={secClass(tone())}>
          <div className="hp-wrap hp-sec-head">
            <h2>
              <Heading text={g.passive.heading} />
            </h2>
            {g.passive.body.map((b) => (
              <p key={b}>{b}</p>
            ))}
            <ul className="hp-tips">
              {g.passive.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <details className="hp-outreach">
              <summary>See a message you can send</summary>
              {OUTREACH_TEMPLATE.body.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </details>
            {stat && (
              <p className="hp-stat">
                {stat.text}{" "}
                <a href={stat.url} target="_blank" rel="nofollow noopener noreferrer">
                  Source: {stat.publisher}, {stat.year}
                </a>
              </p>
            )}
          </div>
        </section>
      )}

      <Faq faq={g.faq} tone={tone()} />
      <MoreGuides tool={side} industry={industry} tone={tone()} />
      <Closing c={g.closing} />
    </main>
  );
}
