// The content of the emailed guide, as plain data. src/lib/resource-email.ts turns it into HTML and text;
// .loop/26-where-pages-redesign/dev/build-preview.ts turns it into the text samples.
import { PAY_LAW_LINE, payLawFor } from "./payLaws";
import { OUTREACH_TEMPLATE, PLANS, POSTING_TIPS, TIMELINE_LABEL } from "./plan";
import { PRICE_LINE } from "./guides";
import { FAMILY_BY_ID } from "./families";
import { pickTop3, rankedEntries } from "./rules";
import type { Entry, PayLaw, Pick, PickInput } from "./types";
import type { PlanStep } from "./plan";

export const ROLE_SUBJECT_MAX = 60;
/** How many "other options" the email shows after the top 3. */
export const OTHER_OPTIONS_MAX = 5;

/** The role as typed, trimmed to one line and capped for use in a subject line. */
export function roleForSubject(role: string): string {
  const one = role.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();
  return one.length > ROLE_SUBJECT_MAX ? `${one.slice(0, ROLE_SUBJECT_MAX - 1).trimEnd()}…` : one;
}

/** What a row shows after the name: the price or note on the post side, how to reach it on the hire side. */
export function detailFor(side: "post" | "hire", e: Entry): string {
  if (side === "hire") return e.howTo;
  return e.price ? `${e.price.text} (checked ${e.price.checked})` : e.priceNote ?? "";
}

export type GuideModel = {
  side: "post" | "hire";
  role: string;
  subject: string;
  familyLabel: string;
  top3: Pick[];
  /** Top 3 first, then every other eligible entry by score. */
  all: Entry[];
  /** The next best entries after the top 3 (never the top 3 again), at most OTHER_OPTIONS_MAX. The email lists these. */
  others: Entry[];
  payLaw: PayLaw | null;
  payLawLine: string;
  timelineLabel: string;
  plan: PlanStep[];
  tips: string[];
  outreach: { subject: string; body: string[] } | null;
};

export function buildGuideModel(input: PickInput & { role: string }): GuideModel {
  const top3 = pickTop3(input);
  const topIds = new Set(top3.map((p) => p.entry.id));
  const rest = rankedEntries(input).filter((e) => !topIds.has(e.id));
  const role = roleForSubject(input.role) || "role";
  return {
    side: input.side,
    role,
    subject: input.side === "post" ? `Where to post your ${role} opening` : `Where to find your next ${role}`,
    familyLabel: FAMILY_BY_ID[input.family]?.label ?? "your role",
    top3,
    all: [...top3.map((p) => p.entry), ...rest],
    others: rest.slice(0, OTHER_OPTIONS_MAX),
    payLaw: input.side === "post" ? payLawFor(input.arrangement === "remote" ? null : input.state) : null,
    payLawLine: PAY_LAW_LINE,
    timelineLabel: TIMELINE_LABEL[input.timeline],
    plan: PLANS[input.side][input.timeline],
    tips: input.side === "post" ? POSTING_TIPS : [],
    outreach: input.side === "hire" ? OUTREACH_TEMPLATE : null,
  };
}
