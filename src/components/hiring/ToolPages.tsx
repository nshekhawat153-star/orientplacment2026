// Server views for the salary guide and hiring kit pages (main pages and the three industry guides).
// All copy comes from src/data/pay/pages.ts; every figure comes from src/data/pay (BLS, industry sources) and src/data/kits.
// Tables render on the server, so none of this data reaches the browser.
import { FAMILY_BY_ID, SITE_URL, type Industry } from "@/data/hiring";
import { ToolForm } from "./ToolForm";
import { ToolFormModalLink } from "./ToolFormModalLink";
import { Accent, Closing, Faq, Heading, Hero, Jsonld, MoreGuides, crumbs, faqLd, secClass, toneCycle, type Tone } from "./HiringPages";
import { TOOL_GUIDE_PHOTO, type ToolId } from "./toolPhotos";
import {
  BLS_CAPTION, BLS_NATIONAL, BLS_URL, INDUSTRY_ROW_BY_ID, PAY_MAP_BY_FAMILY, fmtBls, fmtCount, fmtIndustry, marketReference, metroTable, sourceFraming, sourceName,
  type IndustryRow,
} from "@/data/pay";
import {
  CLOSING, FAMILY_COPY, FAMILY_H2, GUIDE_LABEL, GUIDE_SLUG, KIT_GUIDES, KIT_H2, SALARY_GUIDES, fillTokens, figureText,
  type Faq as FaqItem, type KitGuide, type SalaryGuide, type Slug,
} from "@/data/pay/pages";
import { KIT_BY_FAMILY, CREDENTIAL_BY_ID, OFFER_OUTLINE, OFFER_NOTE, WHAT_NOT_TO_ASK, ONET_LINE, NOT_ASK_NOTE, sourceShort } from "@/data/kits";

const SLUG_TO_IND: Record<Slug, Industry> = { legal: "legal", finance: "finance", executive: "executive" };
const ACCENT: Record<string, string> = {
  "/salaries/legal": "paralegal, attorney and general counsel",
  "/salaries/finance": "analyst to CFO",
  "/salaries/executive": "CEO, COO, CFO and VP",
  "/hiring-kit/legal": "paralegal and attorney job descriptions",
  "/hiring-kit/finance": "controller and analyst job descriptions",
  "/hiring-kit/executive": "CEO, COO and CFO job descriptions",
};

const faqText = (faq: FaqItem[]) => faq.map((f) => ({ q: f.q, a: fillTokens(f.a) }));
const link = (u: string, text: string) => (
  <a href={u} target="_blank" rel="nofollow noopener noreferrer">
    {text}
    <span className="hp-sr"> (opens in a new tab)</span>
  </a>
);

function Form({ tool, industry }: { tool: ToolId; industry: Industry }) {
  return <ToolForm tool={tool} industry={industry} />;
}

function groupRows(ids: string[]): [string, IndustryRow[]][] {
  const m = new Map<string, IndustryRow[]>();
  for (const id of ids) {
    const r = INDUSTRY_ROW_BY_ID[id];
    const k = `${r.publisher}|${r.report}|${r.edition}|${r.columns.join("/")}|${r.style}`;
    (m.get(k) ?? m.set(k, []).get(k)!).push(r);
  }
  return [...m.entries()];
}

function SourceTable({ rows }: { rows: IndustryRow[] }) {
  const r0 = rows[0];
  const framing = sourceFraming(r0);
  return (
    <div className="hp-src">
      <div className="hp-table-wrap">
        <table className="hp-table">
          <caption className="hp-sr">{`${sourceName(r0)}`}</caption>
          <thead>
            <tr>
              <th scope="col">Title as published</th>
              {r0.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Title as published">{r.title}</td>
                {r.columns.map((c, i) => (
                  <td key={c} data-label={c}>
                    {fmtIndustry(r, i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hp-src-note">
        {link(r0.url, sourceName(r0))}
        {framing ? `. ${framing}` : "."}
      </p>
    </div>
  );
}

const DASH = "\u2013";

/** "A", "A and B", "A, B and C" */
const joinNames = (n: string[]) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

function BlsTable({ socs }: { socs: string[] }) {
  return (
    <div className="hp-src">
      <p className="hp-src-cap">{`BLS groups this role under ${joinNames(socs.map((s) => BLS_NATIONAL[s].title))}.`}</p>
      <div className="hp-table-wrap">
        <table className="hp-table">
          <caption className="hp-sr">{BLS_CAPTION}</caption>
          <thead>
            <tr>
              <th scope="col">Occupation</th>
              <th scope="col">Employment</th>
              <th scope="col">25th percentile</th>
              <th scope="col">Median</th>
              <th scope="col">75th percentile</th>
              <th scope="col">90th percentile</th>
            </tr>
          </thead>
          <tbody>
            {socs.map((s) => {
              const b = BLS_NATIONAL[s];
              return (
                <tr key={s}>
                  <td data-label="Occupation">{b.title}</td>
                  <td data-label="Employment">{fmtCount(b.emp) ?? DASH}</td>
                  <td data-label="25th percentile">{fmtBls(b.p25) ?? DASH}</td>
                  <td data-label="Median">{fmtBls(b.median) ?? DASH}</td>
                  <td data-label="75th percentile">{fmtBls(b.p75) ?? DASH}</td>
                  <td data-label="90th percentile">{fmtBls(b.p90) ?? DASH}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hp-src-note">{link(BLS_URL, BLS_CAPTION)}.</p>
    </div>
  );
}

function MetroTables({ g, tone }: { g: NonNullable<SalaryGuide["metro"]>; tone: Tone }) {
  return (
    <section className={secClass(tone)}>
      <div className="hp-wrap">
        <div className="hp-sec-head">
          <h2>
            <Heading text={g.heading} />
          </h2>
          <p>{g.intro}</p>
        </div>
        {g.tables.map((t) => {
          const nat = BLS_NATIONAL[t.soc];
          return (
            <div key={t.soc} className="hp-src">
              <h3 className="hp-h3">{t.label}</h3>
              <div className="hp-table-wrap">
                <table className="hp-table">
                  <caption className="hp-sr">{`${t.label}, BLS metropolitan areas`}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Metropolitan area</th>
                      <th scope="col">25th percentile</th>
                      <th scope="col">Median</th>
                      <th scope="col">75th percentile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metroTable(t.soc).map((m) => (
                      <tr key={m.area}>
                        <td data-label="Metropolitan area">{m.areaTitle}</td>
                        <td data-label="25th percentile">{fmtBls(m.p25) ?? DASH}</td>
                        <td data-label="Median">{fmtBls(m.median) ?? DASH}</td>
                        <td data-label="75th percentile">{fmtBls(m.p75) ?? DASH}</td>
                      </tr>
                    ))}
                    <tr>
                      <td data-label="Metropolitan area">United States (national)</td>
                      <td data-label="25th percentile">{fmtBls(nat.p25) ?? DASH}</td>
                      <td data-label="Median">{fmtBls(nat.median) ?? DASH}</td>
                      <td data-label="75th percentile">{fmtBls(nat.p75) ?? DASH}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
        <p className="hp-src-note">{link(BLS_URL, BLS_CAPTION)}.</p>
      </div>
    </section>
  );
}

function ShortAnswer({ s, tone }: { s: SalaryGuide["shortAnswer"]; tone: Tone }) {
  return (
    <section className={secClass(tone)}>
      <div className="hp-wrap">
        <div className="hp-answer">
          <h2>
            <Heading text={s.heading} />
          </h2>
          <p>{s.intro}</p>
          <ol>
            {s.picks.map((p) => {
              const f = figureText(p);
              return (
                <li key={p.label}>
                  {f.label}: <b>{f.text}</b>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------- salary ---------------- */

function FamilySalary({ fam, note }: { fam: string; note?: string }) {
  const m = PAY_MAP_BY_FAMILY[fam];
  if (!m.industryRows.length && !m.soc.length) return null;
  return (
    <div className="hp-gsec" id={fam}>
      <h2>
        <Heading text={FAMILY_H2[fam]} />
      </h2>
      {groupRows(m.industryRows).map(([k, rows]) => (
        <SourceTable key={k} rows={rows} />
      ))}
      {m.soc.length ? <BlsTable socs={m.soc} /> : null}
      {note && <p className="hp-src-note">{note}</p>}
    </div>
  );
}

export function SalaryGuideView({ industry }: { industry: Industry }) {
  const g = SALARY_GUIDES[industry];
  const path = g.meta.path;
  const faq = faqText(g.faq);
  const tone = toneCycle("paper");
  return (
    <main className="hp">
      <Jsonld items={[crumbs(path, `${GUIDE_LABEL[GUIDE_SLUG[industry]]} salary guide`), faqLd(faq)]} />
      <Hero path={path} h1={g.hero.h1} lead={g.hero.lead} ticks={g.hero.ticks} photo={TOOL_GUIDE_PHOTO.salary[industry]} accent={ACCENT[path]} form={<Form tool="salary" industry={industry} />} />
      <ShortAnswer s={g.shortAnswer} tone={tone()} />
      <section className={secClass(tone())} id="tables">
        <div className="hp-wrap">
          {g.families.map((f) => (
            <FamilySalary key={f} fam={f} note={g.note?.family === f ? g.note.text : undefined} />
          ))}
        </div>
      </section>
      {g.metro && <MetroTables g={g.metro} tone={tone()} />}
      <section className={secClass(tone())}>
        <div className="hp-wrap">
          <div className="hp-sec-head">
            <h2>
              <Heading text={g.moves.heading} />
            </h2>
          </div>
          <ul className="hp-moves">
            {g.moves.items.map((m, i) => (
              <li key={m.title}>
                <span className="hp-moves-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <b>{m.title}</b>
                <span>{m.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Faq faq={faq} tone={tone()} />
      <MoreGuides tool="salary" industry={industry} tone={tone()} />
      <Closing c={CLOSING} />
    </main>
  );
}

/* ---------------- hiring kit ---------------- */

function FamilyKit({ fam, industry }: { fam: string; industry: Industry }) {
  const k = KIT_BY_FAMILY[fam];
  const c = FAMILY_COPY[fam];
  const mr = marketReference(fam);
  return (
    <div className="hp-gsec hp-kit" id={fam}>
      <h2>
        <Heading text={KIT_H2[fam]} />
      </h2>
      <p>{c.kitIntro}</p>
      <div className="hp-jd">
        <h3>{`${k.title} job description`}</h3>
        <p>{k.summary}</p>
        <h4>Duties</h4>
        <ul>
          {k.duties.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <h4>Requirements</h4>
        <ul>
          {k.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
          {k.credentials.map((id) => {
            const cr = CREDENTIAL_BY_ID[id];
            return (
              <li key={id}>
                {cr.name}: {cr.line} <span className="hp-src-inline">{link(cr.url, "Source")}</span>
              </li>
            );
          })}
        </ul>
        {mr && <p className="hp-src-note">{link(mr.url, mr.text)}</p>}
      </div>
      <div className="hp-jd">
        <h3>Sample interview questions</h3>
        <ol>
          {k.questions.slice(0, 4).map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <p className="hp-sub">The full kit has {k.questions.length} questions and the offer outline. <ToolFormModalLink tool="kit" industry={industry}>Get the full kit by email</ToolFormModalLink>.</p>
      </div>
      <div className="hp-table-wrap">
        <table className="hp-table">
          <caption className="hp-sr">{`${k.title} scorecard, suggested weights`}</caption>
          <thead>
            <tr>
              <th scope="col">Scorecard criterion</th>
              <th scope="col">What to look for</th>
              <th scope="col">Suggested weight (out of 100)</th>
            </tr>
          </thead>
          <tbody>
            {k.scorecard.map((s) => (
              <tr key={s.criterion}>
                <td data-label="Scorecard criterion">{s.criterion}</td>
                <td data-label="What to look for">{s.hint}</td>
                <td data-label="Suggested weight (out of 100)">{s.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hp-src-note">Suggested weights, out of 100. Change them to fit the role.</p>
    </div>
  );
}

export function KitGuideView({ industry }: { industry: Industry }) {
  const g: KitGuide = KIT_GUIDES[industry];
  const path = g.meta.path;
  const faq = faqText(g.faq);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: g.families.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: `${KIT_BY_FAMILY[f].title} job description outline`, url: `${SITE_URL}${path}#${f}` })),
  };
  const tone = toneCycle("paper");
  return (
    <main className="hp">
      <Jsonld items={[crumbs(path, `${GUIDE_LABEL[GUIDE_SLUG[industry]]} hiring kit`), faqLd(faq), itemList]} />
      <Hero path={path} h1={g.hero.h1} lead={g.hero.lead} ticks={g.hero.ticks} photo={TOOL_GUIDE_PHOTO.kit[industry]} accent={ACCENT[path]} form={<Form tool="kit" industry={industry} />} />
      <section className={secClass(tone())}>
        <div className="hp-wrap">
          <div className="hp-answer">
            <h2>
              <Heading text={g.shortAnswer.heading} />
            </h2>
            <p>{g.shortAnswer.intro}</p>
            <ol>
              {g.shortAnswer.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <section className={secClass(tone())} id="tables">
        <div className="hp-wrap">
          {g.families.map((f) => (
            <FamilyKit key={f} fam={f} industry={industry} />
          ))}
          <p className="hp-src-note">{link(ONET_LINE.url, ONET_LINE.text)}</p>
        </div>
      </section>
      <section className={secClass(tone())}>
        <div className="hp-wrap">
          <div className="hp-sec-head">
            <h2>
              Offer <em>outline</em>
            </h2>
            <p>A simple outline to adapt for your hire.</p>
          </div>
          <ol className="hp-offer">
            {OFFER_OUTLINE.map((o) => (
              <li key={o.item}>
                <b>{o.item}.</b> {o.text}
              </li>
            ))}
          </ol>
          <p className="hp-src-note">{OFFER_NOTE}</p>
        </div>
      </section>
      <section className={secClass(tone())} id="what-not-to-ask">
        <div className="hp-wrap">
          <div className="hp-sec-head">
            <h2>
              <Heading text={g.notAsk.heading} />
            </h2>
            <p>{g.notAsk.intro}</p>
          </div>
          <div className="hp-table-wrap">
            <table className="hp-table">
              <caption className="hp-sr">Questions not to ask</caption>
              <thead>
                <tr>
                  <th scope="col">Topic</th>
                  <th scope="col">Avoid</th>
                  <th scope="col">Ask instead</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {WHAT_NOT_TO_ASK.map((w) => (
                  <tr key={w.id}>
                    <td data-label="Topic">{w.topic}</td>
                    <td data-label="Avoid">{w.avoid}</td>
                    <td data-label="Ask instead">{w.instead}</td>
                    <td data-label="Source" className="hp-src-cell">
                      {link(w.url, sourceShort(w.url))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hp-src-note">{NOT_ASK_NOTE}</p>
        </div>
      </section>
      <Faq faq={faq} tone={tone()} />
      <MoreGuides tool="kit" industry={industry} tone={tone()} />
      <Closing c={CLOSING} />
    </main>
  );
}

export { Accent, FAMILY_BY_ID, SLUG_TO_IND };
