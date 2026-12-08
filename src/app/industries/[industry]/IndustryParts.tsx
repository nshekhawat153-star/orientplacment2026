import React from "react";
import Link from "next/link";
import Image from "next/image";
import { trust, reviews as allReviews } from "@/data";
import type { Industry } from "@/data/industries";
import { HOME_INDUSTRY_CARDS } from "@/data/homeIndustries";
import { GMark } from "@/components/icons";
import "./industry.css";

const CTA = { label: "Request candidates", href: "/find-candidates" };

type Tone = "paper" | "white" | "blue" | "dark";

/** Wraps the given phrases in the marker-underline highlight. Case-sensitive, first match of each phrase. */
function Marked({ text, phrases = [], markClass = "ind-mark" }: { text: string; phrases?: string[]; markClass?: string }) {
  if (phrases.length === 0) return <>{text}</>;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`));
  return (
    <>
      {parts.map((part, i) =>
        phrases.includes(part) ? (
          <mark key={i} className={markClass}>
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

function CtaButton() {
  return (
    <Link href={CTA.href} className="ind-btn">
      {CTA.label}
      <Arrow />
    </Link>
  );
}

/** Dark frosted Google rating pill (look copied from the hire-attorneys hero). */
function GooglePill() {
  return (
    <div className="ind-gpill">
      <GMark />
      <span className="ind-gpill-stars" aria-hidden="true">★★★★★</span>
      <span className="ind-gpill-div" aria-hidden="true" />
      <span className="ind-gpill-text">
        <strong>
          {trust.rating} <span className="ind-gpill-word">Google </span>Rating
        </strong>
        <span className="ind-gpill-muted"> · {trust.reviews} reviews</span>
      </span>
    </div>
  );
}

function Head({
  kicker,
  title,
  accent,
  lead,
  h2Class,
}: {
  kicker?: string;
  title: string;
  accent: string;
  lead?: string;
  h2Class?: string;
}) {
  return (
    <div className="ind-head">
      {kicker && (
        <span className="ind-kicker">
          <span aria-hidden="true" />
          {kicker}
        </span>
      )}
      <h2 className={`ind-h2${h2Class ? ` ${h2Class}` : ""}`}>
        {title} <em>{accent}</em>
      </h2>
      {lead && <p className="ind-sec-lead">{lead}</p>}
    </div>
  );
}

function Section({ tone, children, label }: { tone: Tone; children: React.ReactNode; label?: string }) {
  return (
    <section className={`ind-sec is-${tone}`} aria-label={label}>
      <div className="ind-wrap">{children}</div>
    </section>
  );
}

/* ---------------- HERO ---------------- */
const HERO_ALTS: Record<Industry["slug"], string> = {
  legal: "A courthouse with tall stone columns, where legal professionals work",
  finance: "A finance professional reviewing figures at a desk",
  executives: "An executive boardroom with a long table, set for a leadership meeting",
};

/** Small glass card: a resume with its name lines blurred out, and the screening promise. Placeholder bars only, no candidate data. */
function RedactedChip() {
  return (
    <div className="ind-rchip">
      <div className="ind-rchip-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="ind-rchip-meta">
        <span className="ind-rchip-lock" aria-hidden="true">
          <Check />
        </span>
        <span className="ind-rchip-text">
          <span className="ind-rchip-title">Every candidate screened</span>
          <span className="ind-rchip-sub">Our team speaks with each one first</span>
        </span>
      </div>
    </div>
  );
}

export function Hero({ ind }: { ind: Industry }) {
  const photo = HOME_INDUSTRY_CARDS.find((c) => c.slug === ind.slug);
  return (
    <section className="ind-hero">
      <div className="ind-hero-wrap">
        <div className="ind-hero-copy">
          <h1 className="ind-h1">
            {ind.h1} <em>{ind.h1Accent}</em>
          </h1>
          <p className="ind-lead">
            <Marked text={ind.lead} phrases={ind.leadMarks} />
          </p>
          <ul className="ind-under">
            {ind.underButton.map((t) => (
              <li key={t}>
                <Check />
                {t}
              </li>
            ))}
          </ul>
          <div className="ind-actions">
            <CtaButton />
            <Link href="/submit-job" className="ind-btn is-ghost">
              Post a free job
            </Link>
          </div>
        </div>
        {photo && (
          <div className="ind-hero-media">
            <div className="ind-hero-frame">
              <Image
                src={photo.image}
                alt={HERO_ALTS[ind.slug]}
                fill
                preload
                sizes="(min-width: 1024px) 460px, 100vw"
                className="ind-hero-img"
              />
            </div>
            <div className="ind-float is-top">
              <RedactedChip />
            </div>
            <div className="ind-float is-bottom">
              <GooglePill />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- PROBLEM CARDS ---------------- */
export function Problem({ ind }: { ind: Industry }) {
  const p = ind.problem;
  return (
    <Section tone="paper">
      <Head kicker={p.kicker} title={p.title} accent={p.accent} lead={p.lead} />
      <ol className="ind-prob">
        {p.cards.map((c, i) => (
          <li key={c.title} className="ind-prob-item">
            <span className="ind-prob-n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="ind-prob-rule" aria-hidden="true" />
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------------- WHO WE PLACE ---------------- */
export function Who({ ind }: { ind: Industry }) {
  const w = ind.who;
  return (
    <Section tone="white">
      <Head kicker={w.kicker} title={w.title} accent={w.accent} lead={w.lead} />
      <ul className="ind-roles">
        {w.cards.map((c) => (
          <li key={c.title} className="ind-role">
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
      {w.areas && (
        <div className="ind-areas">
          <h3 className="ind-areas-title">{w.areas.title}</h3>
          <ul className="ind-pills">
            {w.areas.items.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

/* ---------------- CONFIDENTIAL SEARCH (executives) ---------------- */
export function Confidential({ ind }: { ind: Industry }) {
  const c = ind.confidential;
  if (!c) return null;
  return (
    <Section tone="dark">
      <div className="ind-split">
        <Head kicker={c.kicker} title={c.title} accent={c.accent} lead={c.lead} />
        <ul className="ind-bullets">
          {c.bullets.map((b) => (
            <li key={b.title}>
              <span className="ind-bullet-ico" aria-hidden="true">
                <Check />
              </span>
              <div className="ind-bullet-body">
                <strong>{b.title}</strong>
                {b.text && <span>{b.text}</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------------- CONTINGENCY VS RETAINED (executives) ---------------- */
export function Compare({ ind }: { ind: Industry }) {
  const c = ind.compare;
  if (!c) return null;
  return (
    <Section tone="paper">
      <Head kicker={c.kicker} title={c.title} accent={c.accent} lead={c.lead} />
      <div className="ind-table-wrap">
        <table className="ind-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="ind-sr">Topic</span>
              </th>
              <th scope="col">{c.columns[1]}</th>
              <th scope="col" className="is-ours">
                {c.columns[2]}
              </th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r[0]}>
                <th scope="row">{r[0]}</th>
                <td data-label={c.columns[1]}>{r[1]}</td>
                <td data-label={c.columns[2]} className="is-ours">
                  {r[2]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

/* ---------------- WHO LEADS (executives) ---------------- */
export function Leader({ ind }: { ind: Industry }) {
  const l = ind.leader;
  if (!l) return null;
  return (
    <Section tone="white">
      <div className="ind-leader">
        <Image src={l.photo} alt={`${l.name}, ${l.role}`} width={240} height={240} className="ind-leader-photo" />
        <div>
          <h2 className="ind-h2">
            {l.title} <em>{l.accent}</em>
          </h2>
          <p className="ind-sec-lead">{l.text}</p>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- DIRECT HIRE (finance) ---------------- */
export function DirectHire({ ind }: { ind: Industry }) {
  const d = ind.directHire;
  if (!d) return null;
  return (
    <Section tone="paper">
      <div className="ind-callout">
        <h2 className="ind-h2">
          {d.title} <em>{d.accent}</em>
        </h2>
        <p className="ind-sec-lead">{d.text}</p>
      </div>
    </Section>
  );
}

/* ---------------- HOW IT WORKS ---------------- */
export function How({ ind, tone }: { ind: Industry; tone: Tone }) {
  const h = ind.how;
  return (
    <Section tone={tone}>
      <Head kicker={h.kicker} title={h.title} accent={h.accent} />
      <ol className="ind-tl">
        {h.steps.map((s, i) => (
          <li key={s.t} className="ind-tl-step">
            <span className="ind-tl-node" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------------- TERMS ---------------- */
const TERM_MARKS = ["You only pay if you hire", "90-day replacement guarantee"];

function WithFeeLink({ text }: { text: string }) {
  const key = "fee agreement";
  const i = text.indexOf(key);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <Link href="/fees" className="ind-link">
        {key}
      </Link>
      {text.slice(i + key.length)}
    </>
  );
}

export function Terms({ ind }: { ind: Industry }) {
  const t = ind.terms;
  return (
    <Section tone="dark">
      <Head kicker={t.kicker} title={t.title} accent={t.accent} lead={t.lead} />
      <ul className="ind-sheet">
        {t.tiles.map((tile) => (
          <li key={tile.title} className="ind-sheet-row">
            <h3>
              <Marked text={tile.title} phrases={TERM_MARKS} />
            </h3>
            <p>
              {tile.title === "90-day replacement guarantee" ? (
                <WithFeeLink text={tile.text} />
              ) : (
                <Marked text={tile.text} phrases={TERM_MARKS} />
              )}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------------- REVIEWS (legal) ---------------- */
export function Reviews({ ind }: { ind: Industry }) {
  const r = ind.reviews;
  if (!r) return null;
  const items = r.items
    .map((it) => ({ it, rv: allReviews.find((x) => x.id === it.id) }))
    .filter((x): x is { it: (typeof r.items)[number]; rv: NonNullable<typeof x.rv> } => Boolean(x.rv));
  return (
    <section className="ind-rv-sec">
      <div className="ind-rv-wrap">
        <div className="ind-rv-head">
          <h2 className="ind-h2">
            {r.title} <em>{r.accent}</em>
          </h2>
          <p className="ind-rv-sub">{r.sub}</p>
          <div className="ind-rv-pill">
            <GMark />
            <span className="ind-rv-stars-sm" aria-hidden="true">★★★★★</span>
            <b>5.0 Rating</b>
            <span className="ind-rv-count">(60+ Google reviews)</span>
          </div>
        </div>
        <div className="ind-rv-grid">
          {items.map(({ it, rv }) => (
            <figure key={rv.id} className="ind-rv-card">
              <div className="ind-rv-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote className="ind-rv-quote">
                “<Marked text={rv.quote} phrases={it.highlights} markClass="ind-rv-mark" />”
              </blockquote>
              <figcaption className="ind-rv-attr">
                <span className="ind-rv-avatar" aria-hidden="true">{it.initials}</span>
                <div className="ind-rv-who">
                  <div className="ind-rv-name">{rv.name}</div>
                  <div className="ind-rv-byline">{it.byline}</div>
                </div>
                <span className="ind-rv-g" title="Google review"><GMark /></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq({ ind }: { ind: Industry }) {
  return (
    <Section tone="white">
      <div className="ind-faq-wrap">
        <h2 className="ind-sr">Frequently asked questions</h2>
        <div className="ind-faq">
          {ind.faq.map((f, i) => (
            <details key={f.q} className="ind-faq-item" open={i === 0}>
              <summary>
                <h3>{f.q}</h3>
                <span className="ind-faq-ico" aria-hidden="true" />
              </summary>
              <p className="ind-faq-a">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------------- CLOSING ---------------- */
const CLOSING_KICKER = "Ready when you are";
const CLOSING_CHECKS = ["No upfront fees", "90-day replacement guarantee", "Non-exclusive", "Direct hire only"];
const CLOSING_NEXT_TITLE = "What happens next";

export function Closing({ ind }: { ind: Industry }) {
  const c = ind.closing;
  return (
    <section className="ind-closing">
      <div className="ind-closing-wrap">
        <div className="ind-closing-main">
          <span className="ind-kicker">
            <span aria-hidden="true" />
            {CLOSING_KICKER}
          </span>
          <h2 className="ind-h2">
            {c.title} <em>{c.accent}</em>
          </h2>
          <p className="ind-lead">
            <Marked text={c.line} phrases={["you only pay if you hire"]} />
          </p>
          <ul className="ind-closing-checks">
            {CLOSING_CHECKS.map((t) => (
              <li key={t}>
                <span className="ind-closing-check" aria-hidden="true">
                  <Check />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="ind-actions">
            <CtaButton />
          </div>
        </div>
        <aside className="ind-closing-card">
          <h3>{CLOSING_NEXT_TITLE}</h3>
          <ol>
            {c.next.map((t, i) => (
              <li key={t}>
                <span className="ind-closing-num" aria-hidden="true">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <div className="ind-closing-rating">
            <GooglePill />
          </div>
        </aside>
      </div>
    </section>
  );
}
