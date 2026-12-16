// The content of the emailed salary report, as plain data (server side). src/lib/resource-email.ts turns it into HTML and text.
import { FAMILY_BY_ID, SENIORITY_LABELS } from "../hiring/families";
import { PAY_LAW_LINE, payLawFor } from "../hiring/payLaws";
import { STATE_NAMES } from "../hiring/rules";
import type { Seniority } from "../hiring/types";
import { BLS_NATIONAL } from "./bls";
import { fmtBls, fmtCount, fmtIndustry, metroTable } from "./index";
import { BLS_CAPTION, sourceName } from "./caption";
import { INDUSTRY_ROW_BY_ID } from "./industry";
import { PAY_MAP_BY_FAMILY } from "./payMap";
import { SALARY_GUIDES } from "./pages";
import { computeSalaryResult, type SalaryInput, type SalaryResult } from "./result";

export type SalaryEmailModel = {
  role: string;
  subject: string;
  place: string;
  result: SalaryResult;
  byLevel: { label: string; lines: string[] }[];
  metros: { heading: string; rows: { area: string; median: string }[]; national: string | null; occupation: string } | null;
  moves: string[];
  payLaw: { place: string; rule: string; from: string; whoItCovers: string; source: string } | null;
  payLawLine: string;
  sources: { text: string; url: string }[];
  audience: "hiring" | "self";
};

const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();

export function salaryEmailModel(i: SalaryInput): SalaryEmailModel {
  const result = computeSalaryResult(i);
  const m = PAY_MAP_BY_FAMILY[result.family];
  const roleShort = oneLine(i.role).slice(0, 60) || "role";

  const byLevel: SalaryEmailModel["byLevel"] = [];
  for (const lv of ["entry", "mid", "senior"] as Seniority[]) {
    const id = m.byLevel[lv];
    const row = id ? INDUSTRY_ROW_BY_ID[id] : undefined;
    if (row) byLevel.push({ label: `${SENIORITY_LABELS[i.industry][lv]}: ${row.title}`, lines: [row.columns.map((c, k) => `${c} ${fmtIndustry(row, k)}`).join(", ")] });
  }

  let metros: SalaryEmailModel["metros"] = null;
  if (m.metroSoc && BLS_NATIONAL[m.metroSoc]) {
    const nat = BLS_NATIONAL[m.metroSoc];
    metros = {
      heading: `${nat.title}, median annual wage`,
      occupation: nat.title,
      rows: metroTable(m.metroSoc).slice(0, 10).map((r) => ({ area: r.areaTitle, median: fmtBls(r.median) ?? "\u2013" })),
      national: fmtBls(nat.median),
    };
  }

  const st = /, ([A-Z]{2})$/.exec(i.city)?.[1] ?? null;
  const law = i.audience === "hiring" ? payLawFor(st) : null;

  const seen = new Set<string>();
  const sources: SalaryEmailModel["sources"] = [];
  const add = (text: string, url: string) => { if (!seen.has(text)) { seen.add(text); sources.push({ text, url }); } };
  // Only sources shown in this email: the industry box (if any) and the by-level rows.
  const boxId = result.industry ? m.byLevel[i.seniority] ?? m.leadRow ?? m.industryRows[0] : null;
  for (const id of [boxId, ...Object.values(m.byLevel)]) {
    const r = id ? INDUSTRY_ROW_BY_ID[id] : undefined;
    if (r) add(sourceName(r), r.url);
  }
  if (result.bls) add(BLS_CAPTION, "https://www.bls.gov/oes/");

  return {
    role: roleShort,
    subject: `${roleShort} pay: your salary report`,
    place: result.place,
    result,
    byLevel,
    metros,
    moves: SALARY_GUIDES[i.industry].moves.items.map((x) => `${x.title}: ${x.text}`),
    payLaw: law ? { place: STATE_NAMES[st!] ?? law.place, rule: law.rule, from: law.from, whoItCovers: law.whoItCovers, source: law.source } : null,
    payLawLine: PAY_LAW_LINE,
    sources,
    audience: i.audience,
  };
}
export { fmtCount, FAMILY_BY_ID };
