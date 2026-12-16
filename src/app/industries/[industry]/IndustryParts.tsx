import React from "react";
import Link from "next/link";
import Image from "next/image";
import { trust, reviews as allReviews } from "@/data";
import type { Industry } from "@/data/industries";
import { HOME_INDUSTRY_CARDS } from "@/data/homeIndustries";
import { GuideCards } from "@/components/hiring/GuideCards";
import type { Industry as GuideIndustry } from "@/data/hiring/types";
import { GMark } from "@/components/icons";
import "@/components/candidate-dossier-card.css";
import "./industry.css";

const CTA = { label: "Find candidates", href: "/find-candidates" };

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

/* ---------------- ROLE ICONS (inline line icons, id set in industries.ts) ---------------- */
const ICONS: Record<string, React.ReactNode> = {
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v18M7 21h10M5 7h14" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0L5 7zM19 7l-3 7a3 3 0 0 0 6 0l-3-7z" />
    </>
  ),
  document: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M2 21h20" />
      <path d="M8 8h2M8 12h2M8 16h2" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2" />
    </>
  ),
  checklist: <path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6.5h8M12 12.5h8M12 18.5h8" />,
  receipt: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  chart: <path d="M4 20h16M7 20v-7M12 20V6M17 20v-10" />,
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19M6 15h4" />
    </>
  ),
  trending: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20a6 6 0 0 1 12 0M16 4.8a3.2 3.2 0 0 1 0 6.4M18 14.3A6 6 0 0 1 21 20" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" />
    </>
  ),
};

function RoleIcon({ id }: { id?: string }) {
  const glyph = id ? ICONS[id] : undefined;
  if (!glyph) return null;
  return (
    <span className="ind-role-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {glyph}
      </svg>
    </span>
  );
}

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

/** Floating white card over the hero photo: the screening promise. No candidate data. */
function RedactedChip() {
  return (
    <div className="ind-rchip">
      <span className="ind-rchip-badge" aria-hidden="true">
        <Check />
      </span>
      <span className="ind-rchip-text">
        <span className="ind-rchip-title">Every candidate screened</span>
        <span className="ind-rchip-sub">Our team speaks with each one first</span>
      </span>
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
              Start a custom search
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
      <div className="ind-who">
        <div className={`ind-who-frame is-${ind.slug}`}>
          <Image
            src={ind.whoPhoto.src}
            alt={ind.whoPhoto.alt}
            fill
            sizes="(min-width: 1024px) 480px, (min-width: 641px) 90vw, 100vw"
            className="ind-who-img"
          />
        </div>
        <div className="ind-who-body">
          <ul className="ind-roles">
            {w.cards.map((c) => (
              <li key={c.title} className="ind-role">
                <RoleIcon id={c.icon} />
                <div className="ind-role-body">
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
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
        </div>
      </div>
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
                  <div className="ind-yes-cell">
                    <span className="ind-yes" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 8.5 6.5 12 13 4.5" />
                      </svg>
                    </span>
                    <span>{r[2]}</span>
                  </div>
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
      <ExampleCard ind={ind} />
    </Section>
  );
}

/* What you'll see first: a static example of the candidate card (looks like the cards on /find-candidates) */
const PinIcon = () => (
  <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 17.5s5.5-4.9 5.5-9.2a5.5 5.5 0 0 0-11 0c0 4.3 5.5 9.2 5.5 9.2Z" />
    <circle cx="10" cy="8.3" r="1.9" />
  </svg>
);

function ExampleCard({ ind }: { ind: Industry }) {
  const e = ind.exampleCard;
  return (
    <div className="ind-ex" aria-label="Example candidate card">
      <div className="ind-ex-copy">
        <span className="ind-kicker">
          <span aria-hidden="true" />
          What you&apos;ll see first
        </span>
        <h3 className="ind-ex-h3">
          A clear summary, <em>before any names.</em>
        </h3>
        <p className="ind-ex-text">
          Each candidate arrives as a short summary: experience, expected base pay and core skills, with the name and current employer removed. Open the full resume when you&apos;re ready.
        </p>
      </div>
      <div className="ind-ex-card">
        <article className="cdc">
          <header className="cdc-top">
            <span className="ind-ex-pill">Example</span>
            <span className="cdc-loc">
              <PinIcon />
              {e.location}
            </span>
          </header>
          <h4 className="cdc-title">{e.title}</h4>
          {e.credential && (
            <p className="cdc-bar">
              {e.credential.label && <span>{e.credential.label}:</span>}
              {e.credential.value}
            </p>
          )}
          <div className="cdc-panel">
            <p className="cdc-cell is-key">
              <span>Experience</span>
              <strong>
                {e.years}
                <small>yrs</small>
              </strong>
            </p>
            <p className="cdc-cell">
              <span>Expected base</span>
              <strong>{e.pay}</strong>
            </p>
          </div>
          <ul className="cdc-skills" aria-label="Core skills">
            {e.skills.map((sk) => (
              <li key={sk}>{sk}</li>
            ))}
          </ul>
          <footer className="cdc-foot">
            <Link href="/find-candidates" className="cdc-link">
              Show full resume
              <Arrow />
            </Link>
          </footer>
        </article>
        <p className="ind-ex-note">Example only. Real candidate details appear on Find candidates.</p>
      </div>
    </div>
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
/* ---------------- GUIDES (the four hiring guides of this industry) ---------------- */
const GUIDE_INDUSTRY: Record<Industry["slug"], GuideIndustry> = { legal: "legal", finance: "finance", executives: "executive" };
const GUIDES_HEAD: Record<Industry["slug"], { title: string; accent: string; lead: string }> = {
  legal: { title: "Guides for", accent: "your next legal hire", lead: "Hiring on your own as well? These four guides cover pay, job boards, where to look and the interview." },
  finance: { title: "Guides for", accent: "your next finance hire", lead: "Hiring on your own as well? These four guides cover pay, job boards, where to look and the interview." },
  executives: { title: "Guides for", accent: "your next leadership hire", lead: "Hiring on your own as well? These four guides cover pay, job boards, where to look and the interview." },
};

export function Guides({ ind }: { ind: Industry }) {
  const h = GUIDES_HEAD[ind.slug];
  return (
    <Section tone="paper" label="Hiring guides">
      <Head kicker="Hiring guides" title={h.title} accent={h.accent} lead={h.lead} />
      <GuideCards industry={GUIDE_INDUSTRY[ind.slug]} />
    </Section>
  );
}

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
