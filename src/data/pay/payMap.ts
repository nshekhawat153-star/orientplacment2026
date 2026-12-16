// For every feature 26 family: which BLS occupation(s), which industry rows, which Orion roles, and how close the match is.
// `fit` is "close" (the BLS category is the same job), "broad" (the category holds this job plus others) or "weak"
// (no good category). Sources are never blended. Industry rows come only from NALP, ACC, AICPA and the Chief Executive Group;
// the family -> SOC reasons are in the feature 31 mapping.md.
import type { PayMapEntry } from "./types";
import { INDUSTRY_ROW_BY_ID } from "./industry";

const ATT = ["estate-planning-attorney", "litigation-attorney", "commercial-litigation-attorney", "personal-injury-attorney", "real-estate-attorney", "insurance-defense-attorney", "family-law-attorney", "employment-attorney"];
const NALP_ALL = ["nalp-first-year-median", "nalp-first-year-700-plus", "nalp-first-year-ip", "nalp-first-year-west", "nalp-first-year-northeast", "nalp-first-year-south-midwest"];
const AICPA = ["aicpa-bachelors", "aicpa-masters"];

const RAW: Omit<PayMapEntry, "leadTitle">[] = [
  // ------------------------------------------------------------------ legal
  { family: "associate", leadRow: "nalp-first-year-median", industry: "legal", fit: "broad", soc: ["23-1011"], metroSoc: "23-1011",
    industryRows: NALP_ALL, byLevel: { entry: "nalp-first-year-median" }, orionRoles: ATT },
  { family: "senior-attorney", leadRow: null, industry: "legal", fit: "weak", soc: ["23-1011"], metroSoc: "23-1011",
    industryRows: [], byLevel: {}, orionRoles: ATT },
  { family: "in-house", leadRow: "acc-senior-attorney", industry: "legal", fit: "broad", soc: ["23-1011"], metroSoc: "23-1011",
    industryRows: ["acc-attorney", "acc-senior-attorney", "acc-expert-attorney", "acc-managing-attorney", "acc-associate-general-counsel", "acc-deputy-general-counsel"],
    byLevel: { entry: "acc-attorney", mid: "acc-senior-attorney", senior: "acc-associate-general-counsel" }, orionRoles: [] },
  { family: "paralegal", leadRow: null, industry: "legal", fit: "close", soc: ["23-2011"], metroSoc: "23-2011",
    industryRows: [], byLevel: {}, orionRoles: ["estate-planning-paralegal", "litigation-paralegal"] },
  { family: "legal-staff", leadRow: null, industry: "legal", fit: "broad", soc: ["43-6012", "11-3012"],
    industryRows: [], byLevel: {}, orionRoles: ["legal-assistant"] },
  { family: "clerk", leadRow: "nalp-first-year-median", industry: "legal", fit: "broad", soc: ["23-1012"],
    industryRows: ["nalp-first-year-median", "nalp-first-year-700-plus"], byLevel: { entry: "nalp-first-year-median" }, orionRoles: [] },
  { family: "legal-ops", leadRow: "acc-manager-legal-operations", industry: "legal", fit: "weak", soc: [],
    industryRows: ["acc-analyst-legal-operations", "acc-manager-legal-operations", "acc-director-legal-operations", "acc-vice-president-legal-operations"],
    byLevel: { entry: "acc-analyst-legal-operations", mid: "acc-manager-legal-operations", senior: "acc-director-legal-operations" }, orionRoles: [] },

  // ------------------------------------------------------------------ finance and accounting
  { family: "accounting-support", leadRow: null, industry: "finance", fit: "broad", soc: ["43-3031", "43-3051", "43-3021"],
    industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "accountant", leadRow: "aicpa-bachelors", industry: "finance", fit: "close", soc: ["13-2011"], metroSoc: "13-2011",
    industryRows: AICPA, byLevel: { entry: "aicpa-bachelors" }, orionRoles: [] },
  { family: "controller", leadRow: null, industry: "finance", fit: "weak", soc: ["11-3031"], metroSoc: "11-3031",
    industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "tax", leadRow: "aicpa-bachelors", industry: "finance", fit: "weak", soc: ["13-2011", "13-2082"], metroSoc: "13-2011",
    industryRows: AICPA, byLevel: { entry: "aicpa-bachelors" }, orionRoles: [] },
  { family: "audit", leadRow: "aicpa-bachelors", industry: "finance", fit: "broad", soc: ["13-2011"], metroSoc: "13-2011",
    industryRows: AICPA, byLevel: { entry: "aicpa-bachelors" }, orionRoles: [] },
  { family: "fpa", leadRow: null, industry: "finance", fit: "broad", soc: ["13-2051", "13-2031", "13-2041"],
    industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "compliance-risk", leadRow: null, industry: "finance", fit: "broad", soc: ["13-1041", "13-2054"],
    industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "finance-leader", leadRow: null, industry: "finance", fit: "broad", soc: ["11-3031"], metroSoc: "11-3031",
    industryRows: [], byLevel: {}, orionRoles: [] },

  // ------------------------------------------------------------------ executive
  { family: "ceo-coo", leadRow: "ceg-ceo-base-all", industry: "executive", fit: "broad", soc: ["11-1011", "11-1021"], metroSoc: "11-1011",
    industryRows: ["ceg-ceo-base-all", "ceg-ceo-total-all", "ceg-senior-president", "ceg-senior-coo"],
    byLevel: { entry: "ceg-senior-coo", mid: "ceg-senior-president", senior: "ceg-ceo-base-all" }, orionRoles: [] },
  { family: "cfo", leadRow: "ceg-senior-cfo", industry: "executive", fit: "weak", soc: ["11-3031"], metroSoc: "11-3031",
    industryRows: ["ceg-senior-cfo"], byLevel: { mid: "ceg-senior-cfo", senior: "ceg-senior-cfo" }, orionRoles: [] },
  { family: "general-counsel", leadRow: "acc-general-counsel-chief-legal-officer", industry: "executive", fit: "weak", soc: ["23-1011"], metroSoc: "23-1011",
    industryRows: ["acc-general-counsel-single-lawyer", "acc-general-counsel-chief-legal-officer", "acc-general-counsel-division-subsidiary", "acc-deputy-general-counsel"],
    byLevel: { entry: "acc-deputy-general-counsel", mid: "acc-general-counsel-division-subsidiary", senior: "acc-general-counsel-chief-legal-officer" }, orionRoles: [] },
  { family: "hr-leader", leadRow: "ceg-senior-chro", industry: "executive", fit: "broad", soc: ["11-3121"],
    industryRows: ["ceg-senior-chro"], byLevel: { senior: "ceg-senior-chro" }, orionRoles: [] },
  { family: "revenue-leader", leadRow: "ceg-senior-cmo", industry: "executive", fit: "broad", soc: ["11-2021", "11-2022"],
    industryRows: ["ceg-senior-cmo"], byLevel: { senior: "ceg-senior-cmo" }, orionRoles: [] },
  { family: "tech-leader", leadRow: "ceg-senior-cio", industry: "executive", fit: "broad", soc: ["11-3021"],
    industryRows: ["ceg-senior-cio"], byLevel: { senior: "ceg-senior-cio" }, orionRoles: [] },
  { family: "law-firm-leader", leadRow: null, industry: "executive", fit: "weak", soc: ["11-3012"],
    industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "nonprofit-ed", leadRow: null, industry: "executive", fit: "weak", soc: ["11-9151"], industryRows: [], byLevel: {}, orionRoles: [] },
  { family: "director-vp", leadRow: null, industry: "executive", fit: "weak", soc: ["11-1021"], industryRows: [], byLevel: {}, orionRoles: [] },
];

export const PAY_MAP: PayMapEntry[] = RAW.map((e) => ({ ...e, leadTitle: e.leadRow ? INDUSTRY_ROW_BY_ID[e.leadRow].title : null }));
export const PAY_MAP_BY_FAMILY: Record<string, PayMapEntry> = Object.fromEntries(PAY_MAP.map((p) => [p.family, p]));
