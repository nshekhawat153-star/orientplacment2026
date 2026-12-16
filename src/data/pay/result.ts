// Salary result for one input (server side only: it reads the BLS data, which must not ship to the browser).
// Up to two labelled boxes: (1) the industry source row for the level, (2) BLS metro (else national) P25 to P75 and median.
// "Checking my own pay" compares the current base with the first available range: the industry row for the level, else BLS P25-P75.
// (Orion's own placement bands were removed from the salary pages on 16 Dec 2026.)
import { FAMILY_BY_ID, INDUSTRY_LABEL, SENIORITY_LABELS, roleToFamily } from "../hiring/families";
import type { Industry, Seniority } from "../hiring/types";
import { BLS_NATIONAL } from "./bls";
import { blsMetro, fmtBls, fmtIndustry, metroTable } from "./index";
import { sourceFraming, sourceName } from "./caption";
import { INDUSTRY_ROW_BY_ID } from "./industry";
import { PAY_MAP_BY_FAMILY } from "./payMap";
import type { IndustryRow } from "./types";
import { RESULT_COPY } from "./formCopy";

export type SalaryInput = { audience: "hiring" | "self"; industry: Industry; role: string; seniority: Seniority; city: string; currentBase?: number };

export type IndustryBox = { heading: string; title: string; source: string; framing: string; figures: { label: string; value: string }[]; url: string };
export type BlsBox = { heading: string; scope: "metro" | "national"; area: string; occupation: string; soc: string; release: string; p25: string | null; median: string | null; p75: string | null; url: string };
export type SalaryResult = {
  role: string;
  place: string;
  family: string;
  familyLabel: string;
  levelLabel: string;
  industry: IndustryBox | null;
  bls: BlsBox | null;
  ownPay: { line: string; usedSource: string; usedRange: string } | null;
};

const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;

/** The range an industry row offers for the "below / within / above" line, or null when the row has no natural range. */
export function rangeOfRow(r: IndustryRow): [number, number] | null {
  if (r.publisher === "Robert Half") return [r.values[0]!, r.values[2]!];
  const lo = r.columns.indexOf("25th percentile");
  const hi = r.columns.indexOf("75th percentile");
  if (lo >= 0 && hi >= 0) return [r.values[lo]!, r.values[hi]!];
  const mb = r.columns.indexOf("Median base");
  const b90 = r.columns.indexOf("90th percentile base");
  if (mb >= 0 && b90 >= 0 && r.values[b90] !== null) return [r.values[mb]!, r.values[b90]!];
  return null;
}

export function computeSalaryResult(i: SalaryInput): SalaryResult {
  const family = roleToFamily(i.role, i.industry);
  const m = PAY_MAP_BY_FAMILY[family];
  const remote = i.city === "Remote (US)";
  const place = remote ? "remote (US)" : i.city;
  let first: { range: [number, number]; source: string } | null = null;

  let industry: IndustryBox | null = null;
  const rowId = m.byLevel[i.seniority] ?? m.leadRow ?? m.industryRows[0];
  const row = rowId ? INDUSTRY_ROW_BY_ID[rowId] : undefined;
  if (row) {
    industry = {
      heading: RESULT_COPY.salary.industryBox,
      title: row.title,
      source: sourceName(row),
      framing: sourceFraming(row),
      figures: row.columns.map((c, k) => ({ label: c, value: fmtIndustry(row, k) })),
      url: row.url,
    };
    const r = rangeOfRow(row);
    if (!first && r) first = { range: r, source: `${sourceName(row)}, ${row.title}` };
  }

  let bls: BlsBox | null = null;
  const soc = m.metroSoc ?? m.soc[0];
  const nat = soc ? BLS_NATIONAL[soc] : undefined;
  if (nat) {
    const met = m.metroSoc && !remote ? blsMetro(i.city, soc!) : undefined;
    const useMetro = !!met && typeof met.median === "number";
    const src = useMetro ? met! : nat;
    bls = {
      heading: RESULT_COPY.salary.blsBox,
      scope: useMetro ? "metro" : "national",
      area: useMetro ? met!.areaTitle : "United States",
      occupation: nat.title,
      soc: soc!,
      release: "May 2025",
      p25: fmtBls(src.p25),
      median: fmtBls(src.median),
      p75: fmtBls(src.p75),
      url: "https://www.bls.gov/oes/",
    };
    if (!first && typeof src.p25 === "number" && typeof src.p75 === "number") first = { range: [src.p25, src.p75], source: `U.S. Bureau of Labor Statistics, ${bls.area}, ${nat.title}` };
  }

  let ownPay: SalaryResult["ownPay"] = null;
  if (i.audience === "self" && i.currentBase && first) {
    const base = i.currentBase;
    ownPay = {
      line: base < first.range[0] ? RESULT_COPY.salary.below : base > first.range[1] ? RESULT_COPY.salary.above : RESULT_COPY.salary.within,
      usedSource: first.source,
      usedRange: `${dollars(first.range[0])} to ${dollars(first.range[1])}`,
    };
  }

  return {
    role: i.role,
    place,
    family,
    familyLabel: FAMILY_BY_ID[family].label,
    levelLabel: SENIORITY_LABELS[i.industry][i.seniority],
    industry,
    bls,
    ownPay,
  };
}

export { INDUSTRY_LABEL, metroTable };
