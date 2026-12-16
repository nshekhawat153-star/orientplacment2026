// One kit for one input, as plain data (server side only: the market reference reads the salary data).
// Used by the kit preview on the page, the emailed kit and the dev preview.
import { FAMILY_BY_ID, INDUSTRY_LABEL, SENIORITY_LABELS, roleToFamily } from "../hiring/families";
import type { Arrangement, Industry, Seniority } from "../hiring/types";
import { marketReference } from "../pay";
import { CREDENTIAL_BY_ID } from "./credentials";
import { KIT_BY_FAMILY } from "./kits";
import { OFFER_NOTE, OFFER_OUTLINE } from "./offer";
import { practiceExtraFor } from "./practiceExtras";
import type { Credential, ScoreRow } from "./types";
import { WHAT_NOT_TO_ASK } from "./whatNotToAsk";

export type KitInput = { industry: Industry; role: string; seniority: Seniority; arrangement: Arrangement; city?: string };

export type KitView = {
  role: string;
  title: string;
  family: string;
  familyLabel: string;
  levelLabel: string;
  arrangementLine: string;
  summary: string;
  tips: string[];
  duties: string[];
  requirements: string[];
  credentials: Credential[];
  questions: string[];
  scorecard: ScoreRow[];
  offer: { item: string; text: string }[];
  offerNote: string;
  marketReference: { text: string; url: string } | null;
  notAsk: typeof WHAT_NOT_TO_ASK;
};

const ARR: Record<Arrangement, string> = { "on-site": "On-site", hybrid: "Hybrid", remote: "Remote" };
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();

export function kitView(i: KitInput): KitView {
  const family = roleToFamily(i.role, i.industry);
  const k = KIT_BY_FAMILY[family];
  const px = i.industry === "legal" ? practiceExtraFor(i.role) : undefined;
  const role = oneLine(i.role).slice(0, 120) || k.title;
  const duties = [...(px?.duties ?? []), ...k.duties.filter((d) => !px?.duties.includes(d))];
  const city = i.city && i.city !== "Remote (US)" ? i.city : "";
  return {
    role,
    title: k.title,
    family,
    familyLabel: FAMILY_BY_ID[family].label,
    levelLabel: SENIORITY_LABELS[i.industry][i.seniority],
    arrangementLine: `${ARR[i.arrangement]}${city ? `, ${city}` : i.city === "Remote (US)" ? ", anywhere in the US" : ""}`,
    summary: px?.summary ?? k.summary,
    tips: [...k.tips, ...(px?.tips ?? [])],
    duties,
    requirements: k.requirements,
    credentials: k.credentials.map((id) => CREDENTIAL_BY_ID[id]),
    questions: [...(px?.questions ?? []), ...k.questions],
    scorecard: k.scorecard,
    offer: [...OFFER_OUTLINE, ...k.offerExtras.map((t) => ({ item: "For this role", text: t }))],
    offerNote: OFFER_NOTE,
    marketReference: marketReference(family),
    notAsk: WHAT_NOT_TO_ASK,
  };
}

export { INDUSTRY_LABEL };
