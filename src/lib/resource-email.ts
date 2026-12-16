/*
  The email a visitor gets after asking for a free resource (salary guide, hiring kit, where to post a job,
  where to hire from). Built on the server from the same data the site uses, so the numbers
  and lists match the site exactly. Wrapped in the branded shell from email-template.ts.

  Content rules (CLAUDE.md, orion-website-content skill): verified facts only, never a fee percentage,
  no phone numbers, no founder emails, plain warm words.
*/
import { wrapEmail, siteUrl, EMAIL_COLORS, EMAIL_FONTS } from "@/lib/email-template";
import { salaryEmailModel } from "@/data/pay/emailModel";
import { kitView } from "@/data/kits/view";
import { ONET_LINE } from "@/data/kits/attribution";
import { NOT_ASK_NOTE, sourceShort } from "@/data/kits/whatNotToAsk";
import { BLS_CAPTION } from "@/data/pay/caption";
import { roleForSubject } from "@/data/hiring/emailModel";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { buildGuideModel, detailFor, type GuideModel } from "@/data/hiring/emailModel";
import type { Arrangement, Industry, Seniority, Timeline } from "@/data/hiring/types";
import type { LeadRecord } from "@/lib/lead";

const { BLUE, INK, MUTED, PAPER } = EMAIL_COLORS;
const { SANS, SERIF, MONO } = EMAIL_FONTS;

export type ResourceEmail = { subject: string; html: string; text: string };

/* ---------------- small helpers ---------------- */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const abs = (href: string) => (/^https?:\/\//.test(href) ? href : `${siteUrl()}${href.startsWith("/") ? "" : "/"}${href}`);

/** The same markup as plain text: "label (url)". */
function plain(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, l, h) => `${l} (${abs(h)})`);
}

/** First name for the greeting: leading honorifics (Mr, Mrs, Ms, Miss, Dr, Prof, with or without a period) are skipped. */
const HONORIFIC = /^(mr|mrs|ms|miss|dr|prof)\.?$/i;
const first = (name: string) => name.trim().split(/\s+/).find((t) => t && !HONORIFIC.test(t.replace(/[,]+$/, ""))) ?? "there";

const P = (html: string, extra = "") =>
  `<p style="margin:0 0 16px;font-family:${SANS};font-size:15.5px;line-height:1.65;color:${INK};${extra}">${html}</p>`;
const H2 = (t: string) =>
  `<h2 style="margin:30px 0 12px;font-family:${SERIF};font-size:21px;line-height:1.25;font-weight:400;color:${INK};">${esc(t)}</h2>`;
const LABEL = (t: string) =>
  `<p style="margin:0 0 8px;font-family:${MONO};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${BLUE};">${esc(t)}</p>`;
const UL = (items: string[]) =>
  `<ul style="margin:0 0 18px;padding:0 0 0 20px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK};">${items
    .map((i) => `<li style="margin:0 0 8px;">${i}</li>`)
    .join("")}</ul>`;
const PRE = (t: string) =>
  `<div style="margin:0 0 18px;padding:18px 20px;background:${PAPER};border:1px solid #E4E2DA;border-radius:10px;font-family:${SANS};font-size:14px;line-height:1.6;color:${INK};white-space:pre-wrap;">${esc(t)}</div>`;
const NOTE = (html: string) =>
  `<p style="margin:0 0 16px;font-family:${SANS};font-size:13px;line-height:1.6;color:${MUTED};">${html}</p>`;
/** A source or note line: small, italic and light, so it stays in the background. */
const SMALL = (html: string, style = "") =>
  `<p style="margin:0 0 16px;font-family:${SANS};font-size:12.5px;line-height:1.5;font-style:italic;color:${MUTED};${style}">${html}</p>`;
const BUTTON = (label: string, href: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 20px;"><tr><td style="border-radius:10px;background:${BLUE};"><a href="${esc(
    abs(href),
  )}" target="_blank" style="display:inline-block;padding:13px 22px;font-family:${SANS};font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;">${esc(label)} &rarr;</a></td></tr></table>`;

function table(head: string[], rows: string[][]): string {
  const th = head
    .map(
      (h) =>
        `<th align="left" style="padding:10px 12px;border-bottom:1px solid #E2E8F0;font-family:${MONO};font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${MUTED};font-weight:600;">${esc(h)}</th>`,
    )
    .join("");
  const tr = rows
    .map(
      (r) =>
        `<tr>${r
          .map(
            (c, i) =>
              `<td style="padding:11px 12px;border-bottom:1px solid #EEF1F5;font-family:${SANS};font-size:14.5px;line-height:1.5;color:${INK};${i === 0 ? "font-weight:600;" : ""}">${c}</td>`,
          )
          .join("")}</tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse;border:1px solid #E2E8F0;border-radius:10px;">${th ? `<tr>${th}</tr>` : ""}${tr}</table>`;
}

/* ---------------- closing blocks ---------------- */

function employerClose(): { html: string; text: string } {
  return {
    html:
      H2("Rather have us do the legwork?") +
      P("Tell us the role and we&rsquo;ll bring up candidates who fit. No upfront fees, and you only pay if you hire.") +
      BUTTON("Find candidates", "/find-candidates"),
    text: `Rather have us do the legwork?\nTell us the role and we'll bring up candidates who fit. No upfront fees, and you only pay if you hire.\nFind candidates: ${abs("/find-candidates")}`,
  };
}

function candidateClose(): { html: string; text: string } {
  return {
    html:
      H2("When you're ready for a move") +
      P("Send us your resume and our team will reach out when a position fits.") +
      BUTTON("Submit your resume", "/upload-resume") +
      P(`Or browse <a href="${esc(abs("/jobs"))}" target="_blank" style="color:${BLUE};">open jobs</a>, with the pay shown when the firm shares it.`),
    text: `When you're ready for a move\nSend us your resume and our team will reach out when a position fits.\nSubmit your resume: ${abs("/upload-resume")}\nOpen jobs: ${abs("/jobs")}`,
  };
}

/* ---------------- one builder per resource ---------------- */

const employerGuideClose = () => guideClose();

function salary(lead: LeadRecord) {
  const d = lead.details;
  const m = salaryEmailModel({
    audience: d.audience === "self" ? "self" : "hiring",
    industry: d.industry as Industry,
    role: String(d.role),
    seniority: d.seniority as Seniority,
    city: String(d.city),
    currentBase: typeof d.currentBase === "number" ? d.currentBase : undefined,
  });
  const r = m.result;
  const self = m.audience === "self";
  let html = P(`Here is the pay report for <strong>${esc(m.role)}</strong> in ${esc(m.place)}.`);
  let text = `Here is the pay report for ${m.role} in ${m.place}.\n`;

  // 1. Your figures (the same boxes as on the page)
  let n = 1;
  html += H2(`${n}. Your figures`);
  text += `\n${n}. YOUR FIGURES\n`;
  if (r.industry) {
    const i = r.industry;
    html += LABEL(i.heading) + P(esc(i.title), "margin:0 0 6px;") + table(i.figures.map((f) => f.label), [i.figures.map((f) => esc(f.value))]) +
      SMALL(`<a href="${esc(i.url)}" target="_blank" rel="nofollow" style="color:${MUTED};">${esc(i.source)}</a>${i.framing ? `. ${esc(i.framing)}` : "."}`);
    text += `\n${i.heading}\n${i.title}\n${i.figures.map((f) => `- ${f.label}: ${f.value}`).join("\n")}\n${i.source}${i.framing ? `. ${i.framing}` : "."} ${i.url}\n`;
  }
  if (r.bls) {
    const b = r.bls;
    const scope = b.scope === "metro" ? b.area : "national";
    html += LABEL(b.heading) + P(`${esc(b.occupation)}, ${esc(scope)}`, "margin:0 0 6px;") +
      table(["25th to 75th percentile", "Median"], [[esc(b.p25 && b.p75 ? `${b.p25} to ${b.p75}` : "\u2013"), esc(b.median ?? "\u2013")]]) +
      SMALL(`<a href="${esc(b.url)}" target="_blank" rel="nofollow" style="color:${MUTED};">${esc(BLS_CAPTION)}</a>.`);
    text += `\n${b.heading}\n${b.occupation}, ${scope}\n25th to 75th percentile: ${b.p25 && b.p75 ? `${b.p25} to ${b.p75}` : "-"}. Median: ${b.median ?? "-"}.\n${BLS_CAPTION}. ${b.url}\n`;
  }
  if (!r.industry && !r.bls) {
    html += P("We don&rsquo;t have a published figure we can verify for this role yet.");
    text += "We don't have a published figure we can verify for this role yet.\n";
  }
  if (r.ownPay) {
    html += P(`<strong>Your pay.</strong> ${esc(r.ownPay.line)} <span style="color:${MUTED};">Figures used: ${esc(r.ownPay.usedSource)}, ${esc(r.ownPay.usedRange)}.</span>`);
    text += `\nYour pay: ${r.ownPay.line} Figures used: ${r.ownPay.usedSource}, ${r.ownPay.usedRange}.\n`;
  }

  // 2. By level
  if (m.byLevel.length) {
    n += 1;
    html += H2(`${n}. Pay by level`) + m.byLevel.map((l) => LABEL(l.label) + UL(l.lines.map(esc))).join("");
    text += `\n${n}. PAY BY LEVEL\n${m.byLevel.map((l) => `${l.label}\n${l.lines.map((x) => `- ${x}`).join("\n")}`).join("\n")}\n`;
  }

  // 3. How the metro compares
  if (m.metros) {
    const mt = m.metros;
    n += 1;
    html += H2(`${n}. How ${esc(m.place)} compares`) + NOTE(esc(mt.heading)) + table(["Metropolitan area", "Median wage"], [...mt.rows.map((x) => [esc(x.area), esc(x.median)]), ["United States (national)", esc(mt.national ?? "\u2013")]]);
    text += `\n${n}. HOW ${m.place.toUpperCase()} COMPARES\n${mt.heading}\n${mt.rows.map((x) => `- ${x.area}: ${x.median}`).join("\n")}\n- United States (national): ${mt.national ?? "Not published"}\n`;
  }

  // 4. What moves pay
  n += 1;
  html += H2(`${n}. What moves pay`) + UL(m.moves.map(esc));
  text += `\n${n}. WHAT MOVES PAY\n${m.moves.map((x) => `- ${x}`).join("\n")}\n`;

  // 5. Show the pay in postings (only when a verified row exists for the state)
  if (m.payLaw) {
    const l = m.payLaw;
    n += 1;
    html += H2(`${n}. Show the pay in postings`) + P(`<strong>${esc(l.place)}.</strong> ${esc(l.rule)} Covers: ${esc(l.whoItCovers)}. ${l.from === "In effect" ? "In effect." : `Since ${esc(l.from)}.`} <a href="${esc(l.source)}" target="_blank" rel="nofollow" style="color:${BLUE};">Official page</a>`) + NOTE(esc(m.payLawLine));
    text += `\n${n}. SHOW THE PAY IN POSTINGS\n${l.place}. ${l.rule} Covers: ${l.whoItCovers}. ${l.from === "In effect" ? "In effect." : `Since ${l.from}.`}\n${l.source}\n${m.payLawLine}\n`;
  }

  // 6. Sources and dates
  html += H2("Sources") + UL(m.sources.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="nofollow" style="color:${BLUE};">${esc(x.text)}</a>`));
  text += `\nSOURCES\n${m.sources.map((x) => `- ${x.text}: ${x.url}`).join("\n")}\n`;

  const close = self ? candidateClose() : employerGuideClose();
  return {
    subject: m.subject,
    preheader: "Your pay figures, each with its source.",
    html: html + close.html,
    text: `${text}\n${close.text}`,
  };
}

function kit(lead: LeadRecord) {
  const d = lead.details;
  const k = kitView({
    industry: d.industry as Industry,
    role: String(d.role),
    seniority: d.seniority as Seniority,
    arrangement: d.arrangement as Arrangement,
    city: typeof d.city === "string" ? d.city : undefined,
  });
  const role = roleForSubject(String(d.role)) || k.title;
  const total = k.scorecard.reduce((a, r) => a + r.weight, 0);
  const score = table(
    ["What to look for", "Suggested weight"],
    k.scorecard.map((r) => [`${esc(r.criterion)}<br><span style="font-weight:400;color:${MUTED};font-size:13.5px;">${esc(r.hint)}</span>`, String(r.weight)]),
  );
  const reqs = [...k.requirements.map(esc), ...k.credentials.map((c) => `${esc(c.name)}: ${esc(c.line)} <a href="${esc(c.url)}" target="_blank" rel="nofollow" style="color:${BLUE};">${esc(c.body)}</a>`)];
  const html =
    P(`Here is your hiring kit for <strong>${esc(role)}</strong>. Copy the job description into your own document and add your details.`) +
    H2("1. Job description") +
    P(`<strong>${esc(role)}</strong>`, "margin-bottom:6px;") +
    P(esc(k.summary)) +
    LABEL("Duties") + UL(k.duties.map(esc)) +
    LABEL("Requirements") + UL(reqs) +
    P(`<strong>Work arrangement:</strong> ${esc(k.arrangementLine)}.`) +
    (k.marketReference ? SMALL(`<a href="${esc(k.marketReference.url)}" target="_blank" rel="nofollow" style="color:${MUTED};">${esc(k.marketReference.text)}</a>`) : "") +
    H2("2. Interview questions") + `<ol style="margin:0 0 18px;padding:0 0 0 22px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK};">${k.questions.map((q) => `<li style="margin:0 0 8px;">${esc(q)}</li>`).join("")}</ol>` +
    H2("3. Scorecard") +
    P(`After each interview, rate every line from 1 to 5, then weigh it. The weights are our suggestion and add up to ${total}. Change them to fit your role.`) +
    score +
    H2("4. Offer outline") + UL(k.offer.map((o) => `<strong>${esc(o.item)}.</strong> ${esc(o.text)}`)) + NOTE(esc(k.offerNote)) +
    H2("What not to ask") +
    UL(k.notAsk.map((w) => `<strong>${esc(w.topic)}.</strong> Avoid: ${esc(w.avoid)} Instead: ${esc(w.instead)} <a href="${esc(w.url)}" target="_blank" rel="nofollow" style="color:${MUTED};font-size:13px;font-style:italic;">${esc(sourceShort(w.url))}</a>`)) +
    SMALL(esc(NOT_ASK_NOTE)) +
    guideClose().html +
    SMALL(`<a href="${esc(ONET_LINE.url)}" target="_blank" rel="nofollow" style="color:${MUTED};">${esc(ONET_LINE.text)}</a>`);
  const text = [
    `Here is your hiring kit for ${role}.`,
    "",
    "1. JOB DESCRIPTION",
    role,
    k.summary,
    "Duties:",
    ...k.duties.map((x) => `- ${x}`),
    "Requirements:",
    ...k.requirements.map((x) => `- ${x}`),
    ...k.credentials.map((c) => `- ${c.name}: ${c.line} (${c.url})`),
    `Work arrangement: ${k.arrangementLine}.`,
    ...(k.marketReference ? [`${k.marketReference.text} (${k.marketReference.url})`] : []),
    "",
    "2. INTERVIEW QUESTIONS",
    ...k.questions.map((q, i) => `${i + 1}. ${q}`),
    "",
    `3. SCORECARD (rate each 1 to 5, then weigh it; suggested weights add up to ${total})`,
    ...k.scorecard.map((r) => `- ${r.criterion} (weight ${r.weight}): ${r.hint}`),
    "",
    "4. OFFER OUTLINE",
    ...k.offer.map((o) => `- ${o.item}. ${o.text}`),
    k.offerNote,
    "",
    "WHAT NOT TO ASK",
    ...k.notAsk.map((w) => `- ${w.topic}. Avoid: ${w.avoid} Instead: ${w.instead} (${sourceShort(w.url)}: ${w.url})`),
    NOT_ASK_NOTE,
    "",
    guideClose().text,
    "",
    `${ONET_LINE.text} ${ONET_LINE.url}`,
  ].join("\n");
  return { subject: `Your hiring kit: ${role}`, preheader: "Job description, interview questions, scorecard and offer outline.", html, text };
}

const INDUSTRY: Record<string, string> = { finance: "finance and accounting", executives: "senior leadership" };

function kitRequest(lead: LeadRecord) {
  const d = lead.details;
  const what = `${String(d.roleText)} (${INDUSTRY[String(d.industry)] ?? String(d.industry)})`;
  const html =
    P(`Thanks for asking for a hiring kit for <strong>${esc(what)}</strong>. Our team will put it together and email it to you here.`) +
    P("It will have a job description, interview questions and a scorecard you can edit.") +
    employerClose().html;
  const text = `Thanks for asking for a hiring kit for ${what}. Our team will put it together and email it to you here.\nIt will have a job description, interview questions and a scorecard you can edit.\n\n${employerClose().text}`;
  return { subject: "We're putting your hiring kit together", preheader: "Our team will email it to you.", html, text };
}

/* Where to post a job / Where to hire from: one guide per request, built from src/data/hiring */
const CITY_VALUES = new Set(US_CITY_OPTIONS.map((o) => o.value));
const stateOfCity = (city: unknown): string | null => {
  if (typeof city !== "string" || !CITY_VALUES.has(city)) return null;
  const m = /, ([A-Z]{2})$/.exec(city);
  return m ? m[1] : null;
};

function guideModel(lead: LeadRecord): GuideModel {
  const d = lead.details;
  return buildGuideModel({
    side: lead.kind === "post" ? "post" : "hire",
    industry: d.industry as Industry,
    family: String(d.family),
    seniority: d.seniority as Seniority,
    timeline: d.timeline as Timeline,
    arrangement: d.arrangement as Arrangement,
    state: stateOfCity(d.city),
    city: d.arrangement === "remote" || typeof d.city !== "string" ? null : d.city,
    role: String(d.role),
  });
}

function entryHtml(side: "post" | "hire", e: GuideModel["all"][number], why?: string) {
  const a = (text: string, url: string) => `<a href="${esc(url)}" target="_blank" rel="nofollow" style="color:${BLUE};text-decoration:underline;">${esc(text)}</a>`;
  // Entries with parts (LinkedIn Jobs and Indeed) link each part; the parts read as the name when joined with " and ".
  const link = e.parts ? e.parts.map((p) => a(p.name, p.url)).join(" and ") : e.url ? a(e.name, e.url) : esc(e.name);
  const detail = detailFor(side, e);
  return (
    `<strong>${link}</strong>` +
    (why ? `<br><span style="color:${INK};">${esc(why)}</span>` : `<br><span style="color:${MUTED};font-size:14px;">Best for ${esc(e.bestFor)}.</span>`) +
    (detail ? `<br><span style="color:${MUTED};font-size:14px;">${esc(detail)}</span>` : "")
  );
}

function entryText(side: "post" | "hire", e: GuideModel["all"][number], why?: string) {
  const lines = [`${e.name}`, why ?? `Best for ${e.bestFor}.`, detailFor(side, e), ...(e.parts ? e.parts.map((p) => `${p.name}: ${p.url}`) : [e.url ?? ""])].filter(Boolean);
  return lines.join("\n   ");
}

function guideClose(): { html: string; text: string } {
  return {
    html:
      H2("Rather we find them for you?") +
      P("Tell us about your open position and we&rsquo;ll take it from there.") +
      BUTTON("Find candidates", "/find-candidates") +
      P(`<a href="${esc(abs("/submit-job"))}" target="_blank" style="color:${BLUE};text-decoration:underline;">Start a custom search</a>`),
    text: `Rather we find them for you?\nTell us about your open position and we'll take it from there.\nFind candidates: ${abs("/find-candidates")}\nStart a custom search: ${abs("/submit-job")}`,
  };
}

function guideEmail(lead: LeadRecord) {
  const m = guideModel(lead);
  const side = m.side;
  const ol = (items: string[]) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">${items
      .map(
        (h, i) =>
          `<tr><td valign="top" style="padding:0 12px 14px 0;width:28px;font-family:${SERIF};font-size:22px;color:${BLUE};">${i + 1}</td><td style="padding:0 0 14px;font-family:${SANS};font-size:15px;line-height:1.55;color:${INK};">${h}</td></tr>`,
      )
      .join("")}</table>`;

  let html =
    P(
      side === "post"
        ? `Thanks for telling us about your <strong>${esc(m.role)}</strong> opening at ${esc(lead.firm || "your firm")}. Here is where we would put it, and why.`
        : `Thanks for telling us about the <strong>${esc(m.role)}</strong> you&rsquo;re looking for at ${esc(lead.firm || "your firm")}. Here is where we would look first, and why.`,
    ) +
    LABEL("Your top 3") +
    ol(m.top3.map((p) => entryHtml(side, p.entry, p.why)));
  let text = `${side === "post" ? `Thanks for telling us about your ${m.role} opening at ${lead.firm || "your firm"}. Here is where we would put it, and why.` : `Thanks for telling us about the ${m.role} you're looking for at ${lead.firm || "your firm"}. Here is where we would look first, and why.`}\n\nYOUR TOP 3\n${m.top3.map((p, i) => `${i + 1}. ${entryText(side, p.entry, p.why)}`).join("\n")}\n`;

  // The top 3 are already shown above, so this list holds only the next few (at most 5), never the same ones again.
  if (m.others.length) {
    const heading = side === "post" ? `All other options that fit ${m.familyLabel.toLowerCase()}` : `All other sources that fit ${m.familyLabel.toLowerCase()}`;
    html += H2(heading) + UL(m.others.map((e) => entryHtml(side, e)));
    text += `\n${heading.toUpperCase()}\n${m.others.map((e) => `- ${entryText(side, e)}`).join("\n")}\n`;
  }
  if (side === "post") {
    if (m.payLaw) {
      const l = m.payLaw;
      html +=
        H2("Show the pay") +
        P(`<strong>${esc(l.place)}.</strong> ${esc(l.rule)} Covers: ${esc(l.whoItCovers)}. ${l.from === "In effect" ? "In effect." : `Since ${esc(l.from)}.`} <a href="${esc(l.source)}" target="_blank" rel="nofollow" style="color:${BLUE};">Official page</a>`) +
        NOTE(esc(m.payLawLine));
      text += `\nSHOW THE PAY\n${l.place}. ${l.rule} Covers: ${l.whoItCovers}. ${l.from === "In effect" ? "In effect." : `Since ${l.from}.`}\n${l.source}\n${m.payLawLine}\n`;
    }
  } else if (m.outreach) {
    html += H2("A message you can send") + PRE(`${m.outreach.body.join("\n\n")}`) + NOTE(`Subject line idea: ${esc(m.outreach.subject)}`);
    text += `\nA MESSAGE YOU CAN SEND\nSubject: ${m.outreach.subject}\n\n${m.outreach.body.join("\n\n")}\n`;
  }

  html += H2(`Your plan: ${m.timelineLabel.toLowerCase()}`) + UL(m.plan.map((s) => `<strong>${esc(s.when)}.</strong> ${esc(s.text)}`));
  text += `\nYOUR PLAN (${m.timelineLabel.toUpperCase()})\n${m.plan.map((s) => `${s.when}: ${s.text}`).join("\n")}\n`;
  if (m.tips.length) {
    html += H2("Three posting tips") + UL(m.tips.map(esc));
    text += `\nTHREE POSTING TIPS\n${m.tips.map((t) => `- ${t}`).join("\n")}\n`;
  }
  const close = guideClose();
  return {
    subject: m.subject,
    preheader: side === "post" ? "Your top 3 places for the opening, and a few more that fit." : "Your top 3 sources, and a few more that fit.",
    html: html + close.html,
    text: `${text}\n${close.text}`,
  };
}

/* ---------------- entry point ---------------- */

export function buildResourceEmail(lead: LeadRecord): ResourceEmail | null {
  const b =
    lead.kind === "salary"
      ? salary(lead)
      : lead.kind === "kit"
        ? kit(lead)
        : lead.kind === "kit-request"
          ? kitRequest(lead)
          : lead.kind === "post" || lead.kind === "hire-from"
            ? guideEmail(lead)
            : null;
  if (!b) return null;
  const greeting = `<p style="margin:0 0 18px;font-family:${SERIF};font-size:22px;line-height:1.3;color:${INK};">Hi ${esc(first(lead.name))},</p>`;
  const signoff = P("Questions about any of it? Just reply to this email. We&rsquo;re happy to help.", "margin-top:24px;") + P(`Warmly,<br/><strong>The Orion Placement team</strong>`, "margin:0;");
  return {
    subject: b.subject,
    html: wrapEmail(greeting + b.html + signoff, { preheader: esc(b.preheader) }),
    text: `Hi ${first(lead.name)},\n\n${b.text}\n\nQuestions about any of it? Just reply to this email. We're happy to help.\n\nWarmly,\nThe Orion Placement team\n\nOrion Placement LLC, 510 Southeast 5th Avenue, Unit 1513, Fort Lauderdale, FL 33301`,
  };
}
