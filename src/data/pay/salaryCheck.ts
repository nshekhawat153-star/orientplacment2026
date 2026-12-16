// /salary-check data and logic (feature .loop/32-salary-check). Pure functions; BLS figures load per occupation on demand.
// BLS OEWS May 2025 only for the comparison. Industry rows (NALP, ACC, AICPA, CEG) are shown on their own lines and never blended.
import type { Pctls, SocData } from "./salaryCheckTypes";
import { INDUSTRY_ROW_BY_ID } from "./industry";
import { METROS, STATES } from "./salaryCheckAreas";

export type CheckIndustry = "legal" | "finance" | "executive";
export const INDUSTRY_OPTIONS: { value: CheckIndustry; label: string }[] = [
  { value: "legal", label: "Legal" },
  { value: "finance", label: "Finance and accounting" },
  { value: "executive", label: "Executive" },
];
export const EXPERIENCE_OPTIONS = ["0–2 years", "3–5 years", "6–10 years", "11–15 years", "16+ years"];

export type AlsoKind = "nalp" | "acc" | "aicpa" | "ceg-ceo" | "ceg-cfo";
export type CheckRole = {
  id: string;
  label: string;
  industry: CheckIndustry;
  /** BLS SOC code this role is compared with (see .loop/32-salary-check/mapping.md) */
  soc: string;
  /** Title words for the jobs board search (GET /jobs q: every word must match the job title) */
  jobsQ: string;
  also?: AlsoKind;
};

const R = (id: string, label: string, industry: CheckIndustry, soc: string, jobsQ: string, also?: AlsoKind): CheckRole => ({ id, label, industry, soc, jobsQ, also });
export const CHECK_ROLES: CheckRole[] = [
  // Legal
  R("legal-associate", "Associate attorney", "legal", "23-1011", "attorney", "nalp"),
  R("legal-senior", "Senior attorney or partner", "legal", "23-1011", "attorney"),
  R("legal-inhouse", "In-house counsel", "legal", "23-1011", "counsel", "acc"),
  R("legal-gc", "General counsel", "legal", "23-1011", "counsel", "acc"),
  R("legal-clerk", "Judicial law clerk", "legal", "23-1012", "law clerk"),
  R("legal-paralegal", "Paralegal", "legal", "23-2011", "paralegal"),
  R("legal-assistant", "Legal assistant", "legal", "23-2011", "legal assistant"),
  R("legal-secretary", "Legal secretary", "legal", "43-6012", "legal secretary"),
  R("legal-title", "Title examiner", "legal", "23-2093", "title"),
  // Finance and accounting
  R("fin-staff", "Staff accountant", "finance", "13-2011", "accountant", "aicpa"),
  R("fin-senior", "Senior accountant", "finance", "13-2011", "accountant"),
  R("fin-auditor", "Auditor", "finance", "13-2011", "audit"),
  R("fin-controller", "Controller", "finance", "11-3031", "controller"),
  R("fin-manager", "Finance manager or director", "finance", "11-3031", "finance"),
  R("fin-cfo", "CFO", "finance", "11-3031", "financial officer", "ceg-cfo"),
  R("fin-analyst", "Financial analyst or FP&A", "finance", "13-2051", "analyst"),
  R("fin-budget", "Budget analyst", "finance", "13-2031", "budget"),
  R("fin-credit", "Credit analyst", "finance", "13-2041", "credit"),
  R("fin-tax", "Tax preparer", "finance", "13-2082", "tax"),
  R("fin-bookkeeper", "Bookkeeper", "finance", "43-3031", "bookkeeper"),
  R("fin-payroll", "Payroll specialist", "finance", "43-3051", "payroll"),
  R("fin-billing", "Billing specialist", "finance", "43-3021", "billing"),
  R("fin-compliance", "Compliance officer", "finance", "13-1041", "compliance"),
  // Executive
  R("exec-ceo", "CEO or president", "executive", "11-1011", "ceo", "ceg-ceo"),
  R("exec-coo", "COO or general manager", "executive", "11-1021", "operations"),
  R("exec-cfo", "CFO", "executive", "11-3031", "financial officer", "ceg-cfo"),
  R("exec-marketing", "Marketing leader", "executive", "11-2021", "marketing"),
  R("exec-sales", "Sales leader", "executive", "11-2022", "sales"),
  R("exec-tech", "Technology leader", "executive", "11-3021", "technology"),
  R("exec-hr", "HR leader", "executive", "11-3121", "human resources"),
  R("exec-ops", "Operations or administrative services leader", "executive", "11-3012", "operations"),
  R("exec-nonprofit", "Nonprofit executive director", "executive", "11-9151", "executive director"),
  R("exec-gc", "General counsel", "executive", "23-1011", "counsel", "acc"),
];
export const roleById = (id: string): CheckRole | undefined => CHECK_ROLES.find((r) => r.id === id);
export const rolesFor = (industry: string): CheckRole[] => CHECK_ROLES.filter((r) => r.industry === industry);

export const STATE_OPTIONS = STATES.map(([name, code]) => ({ value: code, label: name }));
export const stateName = (code: string): string => STATES.find((s) => s[1] === code)?.[0] ?? code;

/** BLS data for one occupation, loaded when needed (each file is a separate chunk). */
const LOADERS: Record<string, () => Promise<{ default: SocData }>> = {
  "11-1011": () => import("./salaryCheckData/s111011"),
  "11-1021": () => import("./salaryCheckData/s111021"),
  "11-2021": () => import("./salaryCheckData/s112021"),
  "11-2022": () => import("./salaryCheckData/s112022"),
  "11-3012": () => import("./salaryCheckData/s113012"),
  "11-3021": () => import("./salaryCheckData/s113021"),
  "11-3031": () => import("./salaryCheckData/s113031"),
  "11-3121": () => import("./salaryCheckData/s113121"),
  "11-9151": () => import("./salaryCheckData/s119151"),
  "13-1041": () => import("./salaryCheckData/s131041"),
  "13-2011": () => import("./salaryCheckData/s132011"),
  "13-2031": () => import("./salaryCheckData/s132031"),
  "13-2041": () => import("./salaryCheckData/s132041"),
  "13-2051": () => import("./salaryCheckData/s132051"),
  "13-2082": () => import("./salaryCheckData/s132082"),
  "23-1011": () => import("./salaryCheckData/s231011"),
  "23-1012": () => import("./salaryCheckData/s231012"),
  "23-2011": () => import("./salaryCheckData/s232011"),
  "23-2093": () => import("./salaryCheckData/s232093"),
  "43-3021": () => import("./salaryCheckData/s433021"),
  "43-3031": () => import("./salaryCheckData/s433031"),
  "43-3051": () => import("./salaryCheckData/s433051"),
  "43-6012": () => import("./salaryCheckData/s436012"),
};
export async function loadSoc(soc: string): Promise<SocData> {
  const load = LOADERS[soc];
  if (!load) throw new Error(`No BLS data for ${soc}`);
  return (await load()).default;
}

/** Metro areas (BLS title) in a state that have a BLS row for this occupation, A to Z. */
export function metrosForState(data: SocData, code: string): { value: string; label: string }[] {
  return METROS.filter(([area, , sts]) => sts.includes(code) && area in data.metros).map(([area, title]) => ({ value: area, label: title }));
}

const hasAll = (p: Pctls | undefined): p is number[] => !!p && p.length === 5 && p.every((v) => typeof v === "number" && v > 0);

export type Level = "metro" | "state" | "national";
export type Position = "below10" | "10to25" | "25toMedian" | "medianTo75" | "75to90" | "above90";
export type Status = "below" | "in" | "above";
export type TableRow = { label: string; values: number[] };
export type CheckResult = {
  base: number;
  role: CheckRole;
  blsTitle: string;
  stateName: string;
  level: Level;
  areaLabel: string;
  pctls: number[];
  position: Position;
  status: Status;
  /** whole percent difference from the median (absolute) and its direction */
  diffPct: number;
  diffDir: "below" | "above" | "at";
  markerPct: number;
  rows: TableRow[];
  /** set when the level used is not the one chosen: the text for the source line */
  fallback: string | null;
};

const POSITION_ORDER: Position[] = ["below10", "10to25", "25toMedian", "medianTo75", "75to90", "above90"];

/** Boundaries: below the 10th / 25th / median uses "<"; up to and including the 75th and 90th uses "<=". The status follows the 25th and 75th: below if under the 25th, above if over the 75th. */
export function positionOf(x: number, p: number[]): Position {
  if (x < p[0]) return "below10";
  if (x < p[1]) return "10to25";
  if (x < p[2]) return "25toMedian";
  if (x <= p[3]) return "medianTo75";
  if (x <= p[4]) return "75to90";
  return "above90";
}
export const statusOf = (x: number, p: number[]): Status => (x < p[1] ? "below" : x > p[3] ? "above" : "in");

/** Marker position on the bar: the five percentiles sit at 10, 30, 50, 70 and 90 percent; the marker moves in a straight line between them and stops at the ends (0 and 100) when the pay is outside the 10th to 90th range. */
export function markerOf(x: number, p: number[]): number {
  if (x <= p[0]) return 0;
  if (x >= p[4]) return 100;
  for (let i = 0; i < 4; i++) {
    if (x <= p[i + 1]) return 10 + i * 20 + ((x - p[i]) / (p[i + 1] - p[i] || 1)) * 20;
  }
  return 100;
}
export const TICK_POSITIONS = [10, 30, 50, 70, 90];

export function computeResult(opts: { role: CheckRole; stateCode: string; areaCode: string; base: number; data: SocData }): CheckResult {
  const { role, stateCode, areaCode, base, data } = opts;
  const sName = stateName(stateCode);
  const metroRow = areaCode ? data.metros[areaCode] : undefined;
  const metroTitle = areaCode ? (METROS.find((m) => m[0] === areaCode)?.[1] ?? "") : "";
  const stateRow = data.states[stateCode];
  const national = data.national;
  let level: Level;
  let pctls: number[];
  let areaLabel: string;
  let fallback: string | null = null;
  if (areaCode && hasAll(metroRow)) {
    level = "metro";
    pctls = metroRow;
    areaLabel = metroTitle;
  } else if (hasAll(stateRow)) {
    level = "state";
    pctls = stateRow;
    areaLabel = sName;
    if (areaCode) fallback = `No BLS figure for ${metroTitle}; showing ${sName}.`;
  } else {
    level = "national";
    pctls = national as number[];
    areaLabel = "United States";
    fallback = areaCode ? `No BLS figure for ${metroTitle} or ${sName}; showing the United States.` : `No BLS figure for ${sName}; showing the United States.`;
  }
  const rows: TableRow[] = [{ label: areaLabel, values: pctls }];
  if (level === "metro" && hasAll(stateRow)) rows.push({ label: sName, values: stateRow });
  if (level !== "national") rows.push({ label: "United States", values: national as number[] });
  const med = pctls[2];
  const diff = Math.round((Math.abs(base - med) / med) * 100);
  return {
    base,
    role,
    blsTitle: data.title,
    stateName: sName,
    level,
    areaLabel,
    pctls,
    position: positionOf(base, pctls),
    status: statusOf(base, pctls),
    diffPct: diff,
    diffDir: diff === 0 ? "at" : base < med ? "below" : "above",
    markerPct: markerOf(base, pctls),
    rows,
    fallback,
  };
}

export const money = (n: number): string => `$${Math.round(n).toLocaleString("en-US")}`;

export const POSITION_TEXT: Record<Position, string> = {
  below10: "below the 10th percentile",
  "10to25": "between the 10th and 25th percentile",
  "25toMedian": "between the 25th percentile and the median",
  medianTo75: "between the median and the 75th percentile",
  "75to90": "between the 75th and 90th percentile",
  above90: "above the 90th percentile",
};
export { POSITION_ORDER };

export const HEADLINE: Record<Status, { a: string; accent: string }> = {
  below: { a: "Your pay is below", accent: "the market." },
  in: { a: "Your pay is in line with", accent: "the market." },
  above: { a: "Your pay is above", accent: "the market." },
};
export const NEXT_STEP: Record<Status, string> = {
  below: "You may have room to ask for more. Bring this result to your next pay review, or see open positions that pay more.",
  in: "Your pay sits in the typical range. Growth from here usually comes from a bigger role, a new credential or a move.",
  above: "You're paid above most people in this role. If you're thinking about a move, look for roles with a bigger scope.",
};

/** Lines from industry publishers, each with its own source. Values come from the existing rows in industry.ts. */
export type AlsoLine = { text: string; source: string; url: string };
const row = (id: string) => INDUSTRY_ROW_BY_ID[id];
export function alsoPublished(kind: AlsoKind | undefined): AlsoLine | null {
  if (!kind) return null;
  if (kind === "nalp") {
    const r = row("nalp-first-year-median");
    return { text: `NALP reports a median first-year associate base salary of ${money(r.values[0] as number)} (2025).`, source: "NALP, U.S. Associate Salary Survey, 2025", url: r.url };
  }
  if (kind === "acc") {
    const r = row("acc-general-counsel-chief-legal-officer");
    return { text: `ACC reports a median base salary of ${money(r.values[0] as number)} for a general counsel or chief legal officer (2025).`, source: "ACC, Law Department Compensation Survey, 2025", url: r.url };
  }
  if (kind === "aicpa") {
    const r = row("aicpa-bachelors");
    return { text: `The AICPA reports a median starting pay of ${money(r.values[0] as number)} for new hires with a bachelor's degree at CPA firms (2025).`, source: "AICPA, National MAP Survey, 2025", url: r.url };
  }
  if (kind === "ceg-ceo") {
    const r = row("ceg-ceo-base-all");
    return { text: `Chief Executive Group reports a median base salary of ${money(r.values[2] as number)} for CEOs at private companies (fiscal year 2022).`, source: "Chief Executive Group, CEO and Senior Executive Compensation in Private Companies, 2023-24", url: r.url };
  }
  const r = row("ceg-senior-cfo");
  return { text: `Chief Executive Group reports a median base salary of ${money(r.values[0] as number)} for CFOs at private companies (fiscal year 2022).`, source: "Chief Executive Group, CEO and Senior Executive Compensation in Private Companies, 2023-24", url: r.url };
}

/** Parse the pay field: digits only, with commas and a leading $ tolerated. Returns null when empty or not a plain number. */
export function parseBase(v: string): { value: number | null; error: string | null } {
  const t = v.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!t) return { value: null, error: "Add your yearly base pay." };
  if (!/^\d+$/.test(t)) return { value: null, error: "Enter a yearly amount, like 85000." };
  const n = Number(t);
  if (n < 10000 || n > 2000000) return { value: null, error: "Enter a yearly amount, like 85000." };
  return { value: n, error: null };
}
