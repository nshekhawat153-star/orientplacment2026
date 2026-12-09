/*
  The email a visitor gets after asking for a free resource (salary guide, hiring kit, where to post a job,
  where to hire from, best firms list). Built on the server from the same data the site uses, so the numbers
  and lists match the site exactly. Wrapped in the branded shell from email-template.ts.

  Content rules (CLAUDE.md, orion-website-content skill): verified facts only, never a fee percentage,
  no phone numbers, no founder emails, plain warm words.
*/
import { bands, cities, expBands, roles, asOf } from "@/data";
import { wrapEmail, siteUrl, EMAIL_COLORS, EMAIL_FONTS } from "@/lib/email-template";
import { buildKit, PAY_RULES_NOTE } from "@/app/hiring-kit/kitBuild";
import { getToolData } from "@/components/leadtool/toolData";
import { questions as interviewQuestions } from "@/app/best-law-firms/content";
import * as post from "@/data/whereToPost";
import * as hire from "@/data/whereToHire";
import type { LeadRecord } from "@/lib/lead";

const { BLUE, INK, MUTED, PAPER } = EMAIL_COLORS;
const { SANS, SERIF, MONO } = EMAIL_FONTS;

export type ResourceEmail = { subject: string; html: string; text: string };

/* ---------------- small helpers ---------------- */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const abs = (href: string) => (/^https?:\/\//.test(href) ? href : `${siteUrl()}${href.startsWith("/") ? "" : "/"}${href}`);

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

/** The site's inline markup (**bold**, [label](url)) as email HTML. */
function rich(text: string): string {
  return text
    .split(TOKEN)
    .filter((p) => p !== "")
    .map((p) => {
      if (p.startsWith("**") && p.endsWith("**")) return `<strong>${esc(p.slice(2, -2))}</strong>`;
      const m = LINK.exec(p);
      if (m) return `<a href="${esc(abs(m[2]))}" target="_blank" style="color:${BLUE};text-decoration:underline;">${esc(m[1])}</a>`;
      return esc(p);
    })
    .join("");
}

/** The same markup as plain text: "label (url)". */
function plain(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, l, h) => `${l} (${abs(h)})`);
}

const first = (name: string) => name.trim().split(/\s+/)[0] || "there";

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

const textTable = (head: string[], rows: string[][]) => [head.join(" | "), ...rows.map((r) => r.map((c) => plain(c.replace(/<[^>]+>/g, ""))).join(" | "))].join("\n");

const kRange = (r: [number, number]) => `$${r[0]}k–$${r[1]}k`;
const roleName = (slug: unknown) => roles.find((r) => r.slug === slug)?.name ?? "";
const cityOf = (slug: unknown) => cities.find((c) => c.slug === slug);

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
      P("Send us your resume in confidence. No firm sees your name until you say yes.") +
      BUTTON("Submit your resume", "/upload-resume") +
      P(`Or browse <a href="${esc(abs("/jobs"))}" target="_blank" style="color:${BLUE};">open jobs</a>, with the pay shown when the firm shares it.`),
    text: `When you're ready for a move\nSend us your resume in confidence. No firm sees your name until you say yes.\nSubmit your resume: ${abs("/upload-resume")}\nOpen jobs: ${abs("/jobs")}`,
  };
}

/* ---------------- one builder per resource ---------------- */

function salary(lead: LeadRecord) {
  const d = lead.details;
  const role = roleName(d.role);
  const city = cityOf(d.city);
  const exp = expBands.find((b) => b.key === d.exp);
  const band = city ? bands[city.slug]?.[String(d.role)] : undefined;
  const houston = city && city.slug !== "houston-tx" ? bands["houston-tx"]?.[String(d.role)] : undefined;
  const where = city ? `${city.name}, ${city.state}` : "";
  const rows = (b: typeof band) =>
    expBands.map((x) => [
      `${esc(x.label)}${x.key === exp?.key ? ` <span style="color:${BLUE};font-weight:600;">&middot; ${d.audience === "candidate" ? "your level" : "your hire&rsquo;s level"}</span>` : ""}`,
      esc(kRange(b![x.key as "b1"])),
    ]);

  let html = H2(`${role} pay in ${where}`);
  let text = `${role} pay in ${where}\n`;
  if (band) {
    html +=
      P(`Median base: <strong>$${band.median}k</strong> &nbsp;&middot;&nbsp; Typical experience: ${esc(band.typical)}`) +
      table(["Experience", "Base pay per year"], rows(band)) +
      P(
        d.audience === "candidate"
          ? "Compare your own base with the range for your level. If you sit below it, that&rsquo;s worth raising at your next review, or when you talk to a new firm."
          : "An offer inside the range for your hire&rsquo;s level is in line with the market.",
      );
    text += `Median base: $${band.median}k. Typical experience: ${band.typical}.\n${textTable(["Experience", "Base pay per year"], rows(band))}\n`;
  } else {
    html += P(`We don&rsquo;t have a verified band for ${esc(role.toLowerCase())} in ${esc(where)} yet. Our team will follow up with figures for your search.`);
    text += `We don't have a verified band for ${role.toLowerCase()} in ${where} yet. Our team will follow up with figures for your search.\n`;
    if (houston) {
      html += LABEL("Houston, for reference only") + table(["Experience", "Base pay per year"], rows(houston));
      text += `Houston, for reference only:\n${textTable(["Experience", "Base pay per year"], rows(houston))}\n`;
    }
  }
  const src = `Pay bands from Orion placement data and verified market records, ${asOf}. Base pay only; bonuses and equity are separate.`;
  html += NOTE(esc(src));
  text += `\n${src}\n`;
  const close = d.audience === "candidate" ? candidateClose() : employerClose();
  return {
    subject: `Your salary guide: ${role}, ${where}`,
    preheader: band ? `Median base $${band.median}k, with the range for each experience level.` : "Your salary guide request.",
    html: html + close.html,
    text: `${text}\n${close.text}`,
  };
}

function kit(lead: LeadRecord) {
  const d = lead.details;
  const k = buildKit(
    {
      role: String(d.role),
      seniority: String(d.seniority),
      arrangement: (d.arrangement as "on-site" | "hybrid" | "remote") || "on-site",
      city: String(d.city ?? ""),
      firm: lead.firm,
    },
    getToolData(),
  );
  const total = k.rows.reduce((a, r) => a + r.w, 0);
  const score = table(
    ["What to look for", "Weight"],
    k.rows.map((r) => [`${esc(r.k)}<br><span style="font-weight:400;color:${MUTED};font-size:13.5px;">${esc(r.hint)}</span>`, String(r.w)]),
  );
  const html =
    P(`Here is your hiring kit for <strong>${esc(k.title)}</strong>. Copy each part into your own documents and edit the bracketed lines for your firm.`) +
    H2("1. Job description") +
    PRE(k.jd) +
    H2("2. Interview questions") +
    PRE(k.questions) +
    H2("3. Scorecard") +
    P(`After each interview, rate every line from 1 to 5, then weigh it. The weights add up to ${total}.`) +
    score +
    H2("4. Offer outline") +
    PRE(k.offer) +
    NOTE(esc(PAY_RULES_NOTE)) +
    employerClose().html;
  const text = [
    `Your hiring kit: ${k.title}`,
    "",
    "1. JOB DESCRIPTION",
    k.jd,
    "",
    "2. INTERVIEW QUESTIONS",
    k.questions,
    "",
    "3. SCORECARD (rate each 1 to 5, then weigh it)",
    ...k.rows.map((r) => `- ${r.k} (weight ${r.w}): ${r.hint}`),
    "",
    "4. OFFER OUTLINE",
    k.offer,
    "",
    PAY_RULES_NOTE,
    "",
    employerClose().text,
  ].join("\n");
  return { subject: `Your hiring kit: ${k.title}`, preheader: "Job description, interview questions, scorecard and offer outline.", html, text };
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

const CITY_OTHER = "other";

function firms(lead: LeadRecord) {
  const d = lead.details;
  const role = roleName(d.role);
  const city = d.city === CITY_OTHER ? String(d.cityOther ?? "") : (() => {
    const c = cityOf(d.city);
    return c ? `${c.name}, ${c.state}` : "";
  })();
  const html =
    P(`Thanks. Our team will look at the firms we work with for <strong>${esc(role.toLowerCase())}</strong> roles${city ? ` in <strong>${esc(city)}</strong>` : ""} and email you a list of the ones that fit. It&rsquo;s free and confidential.`) +
    H2("Questions to ask in your interviews") +
    P("While you wait, these questions tell you a lot about what a firm is like to work for.") +
    UL(interviewQuestions.map(esc)) +
    candidateClose().html;
  const text = `Thanks. Our team will look at the firms we work with for ${role.toLowerCase()} roles${city ? ` in ${city}` : ""} and email you a list of the ones that fit. It's free and confidential.\n\nQuestions to ask in your interviews:\n${interviewQuestions.map((q) => `- ${q}`).join("\n")}\n\n${candidateClose().text}`;
  return { subject: "Your best law firms list is on its way", preheader: "Our team will email your list. Here are questions to ask meanwhile.", html, text };
}

/* Where to post a job: the boards that fit the role, with the published prices */
const ROLE_TYPES: Record<string, string> = {
  attorney: "an experienced attorney",
  new: "a law clerk or first-year associate",
  paralegal: "a paralegal or legal assistant",
};

function venueHtml(v: { name: string; text: string; bestFor?: string; source?: string }) {
  return `<li style="margin:0 0 12px;"><strong>${esc(v.name)}.</strong> ${rich(v.text)}${v.bestFor ? `<br><span style="color:${MUTED};font-size:14px;">Best for ${esc(v.bestFor)}</span>` : ""}${v.source ? `<br><span style="color:${MUTED};font-size:13px;">${rich(v.source)}</span>` : ""}</li>`;
}
const venueText = (v: { name: string; text: string; bestFor?: string }) => `- ${v.name}. ${plain(v.text)}${v.bestFor ? ` Best for ${v.bestFor}` : ""}`;

function postJob(lead: LeadRecord) {
  const t = String(lead.details.roleType);
  const state = cityOf(lead.details.city)?.state;
  const shortIdx = t === "attorney" ? 1 : t === "new" ? 2 : 0;
  let html = P(`Here is where to post your job for <strong>${esc(ROLE_TYPES[t] ?? "your open position")}</strong>, with the prices we could confirm on each organization&rsquo;s own page (checked ${esc("4 December 2026")}; confirm before you pay).`);
  let text = `Where to post your job for ${ROLE_TYPES[t] ?? "your open position"}. Prices were checked on 4 December 2026; confirm before you pay.\n`;
  html += LABEL("Start here") + P(rich(post.shortAnswer.items[shortIdx]));
  text += `\nSTART HERE\n${plain(post.shortAnswer.items[shortIdx])}\n`;

  const general = post.general.venues.filter((v) => t !== "new" || v.name === "LinkedIn Jobs");
  html += H2(post.general.title) + `<ul style="margin:0 0 18px;padding:0 0 0 20px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK};">${general.map(venueHtml).join("")}</ul>`;
  text += `\n${post.general.title.toUpperCase()}\n${general.map(venueText).join("\n")}\n`;

  if (t === "paralegal") {
    html += H2(post.paralegalBoards.title) + `<ul style="margin:0 0 18px;padding:0 0 0 20px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK};">${post.paralegalBoards.venues.map(venueHtml).join("")}</ul>`;
    text += `\n${post.paralegalBoards.title.toUpperCase()}\n${post.paralegalBoards.venues.map(venueText).join("\n")}\n`;
  } else if (t === "new") {
    html += H2(post.lawSchools.title) + P(esc(post.lawSchools.intro)) + UL(post.lawSchools.items.map(rich)) + NOTE(rich(post.lawSchools.sources));
    text += `\n${post.lawSchools.title.toUpperCase()}\n${post.lawSchools.items.map((i) => `- ${plain(i)}`).join("\n")}\n`;
  } else {
    // Bar boards: rows for the visitor's state first, then the national ones
    const rows = post.barBoards.table.rows;
    const stateRe = state ? new RegExp(`\\b(${state === "TX" ? "Texas|Houston" : state === "FL" ? "Florida" : state === "NY" ? "New York" : state === "DC" ? "DC" : state === "IA" ? "Iowa" : "\\u0000"})\\b`) : null;
    const sorted = [...rows].sort((a, b) => Number(!!stateRe?.test(b[0])) - Number(!!stateRe?.test(a[0])));
    html +=
      H2(post.barBoards.title) +
      P(esc(post.barBoards.intro)) +
      table(post.barBoards.table.columns, sorted.map((r) => r.map(rich))) +
      NOTE(rich(post.barBoards.table.note ?? ""));
    text += `\n${post.barBoards.title.toUpperCase()}\n${textTable(post.barBoards.table.columns, sorted)}\n`;
    html += H2(post.legalBoards.title) + `<ul style="margin:0 0 18px;padding:0 0 0 20px;font-family:${SANS};font-size:15px;line-height:1.6;color:${INK};">${post.legalBoards.venues.map(venueHtml).join("")}</ul>`;
    text += `\n${post.legalBoards.title.toUpperCase()}\n${post.legalBoards.venues.map(venueText).join("\n")}\n`;
    html += H2(post.affinity.title) + UL(post.affinity.items.map(rich));
    text += `\n${post.affinity.title.toUpperCase()}\n${post.affinity.items.map((i) => `- ${plain(i)}`).join("\n")}\n`;
  }

  html += H2(post.tips.title) + UL(post.tips.items.map(rich));
  text += `\n${post.tips.title.toUpperCase()}\n${post.tips.items.map((i) => `- ${plain(i)}`).join("\n")}\n`;
  html += P(`Need the job description itself? <a href="${esc(abs("/hiring-kit"))}" target="_blank" style="color:${BLUE};">Get a free hiring kit</a>.`);
  const close = employerClose();
  return {
    subject: `Where to post a job for ${ROLE_TYPES[t] ?? "your open position"}`,
    preheader: "The job boards that fit your open position, with published prices.",
    html: html + close.html,
    text: `${text}\nJob description template: ${abs("/hiring-kit")}\n\n${close.text}`,
  };
}

/* Where to hire from: the sources that fit the role */
const HIRE_TYPES: Record<string, { label: string; row: number; sections: string[] }> = {
  clerk: { label: "a law clerk or summer associate", row: 0, sections: ["law-schools"] },
  new: { label: "a first-year associate", row: 1, sections: ["law-schools", "bar-associations"] },
  attorney: { label: "an experienced attorney", row: 2, sections: ["laterals", "bar-associations", "diverse-bars", "referrals"] },
  inhouse: { label: "an attorney with in-house or corporate experience", row: 3, sections: ["laterals", "referrals"] },
  paralegal: { label: "a paralegal or legal assistant", row: 4, sections: ["paralegals", "referrals"] },
  litigator: { label: "a litigator with trial experience", row: 5, sections: ["laterals", "bar-associations", "referrals"] },
};

function hireFrom(lead: LeadRecord) {
  const t = HIRE_TYPES[String(lead.details.roleType)] ?? HIRE_TYPES.attorney;
  const row = hire.quickTable.rows[t.row];
  let html =
    P(`Here are the sources worth your time when you&rsquo;re hiring <strong>${esc(t.label)}</strong>, and how to reach each one. We checked them against each organization&rsquo;s own pages on 4 December 2026.`) +
    table(["Start here", "Then try"], [[rich(row[1]), rich(row[2])]]);
  let text = `Where to hire ${t.label}. Checked against each organization's own pages on 4 December 2026.\nStart here: ${plain(row[1])}\nThen try: ${plain(row[2])}\n`;
  for (const id of t.sections) {
    const s = hire.sections.find((x) => x.id === id);
    if (!s) continue;
    html += H2(s.title) + (s.items ? UL(s.items.map(rich)) : "") + (s.text ? P(esc(s.text)) : "");
    text += `\n${s.title.toUpperCase()}\n${s.items ? s.items.map((i) => `- ${plain(i)}`).join("\n") : plain(s.text ?? "")}\n`;
  }
  const close = employerClose();
  return {
    subject: `Where to find ${t.label}`,
    preheader: "The sources that fit your open position, and how to reach each one.",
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
          : lead.kind === "firms"
            ? firms(lead)
            : lead.kind === "post"
              ? postJob(lead)
              : lead.kind === "hire-from"
                ? hireFrom(lead)
                : null;
  if (!b) return null;
  const greeting = `<p style="margin:0 0 18px;font-family:${SERIF};font-size:22px;line-height:1.3;color:${INK};">Hi ${esc(first(lead.name))},</p>`;
  const signoff = P("Questions about any of it? Just reply to this email.", "margin-top:24px;") + P("The Orion Placement team", "margin:0;");
  return {
    subject: b.subject,
    html: wrapEmail(greeting + b.html + signoff, { preheader: esc(b.preheader), eyebrow: "Free resource" }),
    text: `Hi ${first(lead.name)},\n\n${b.text}\n\nQuestions about any of it? Just reply to this email.\nThe Orion Placement team\n\nOrion Placement LLC, 510 Southeast 5th Avenue, Unit 1513, Fort Lauderdale, FL 33301`,
  };
}
