// Salary result for one input (server side only: it reads the BLS data, which must not ship to the browser).
// Up to two labelled boxes: (1) the industry source row for the level, (2) BLS metro (else national) P25 to P75 and median.
// "Checking my own pay" compares the current base with the BLS figures for the mapped occupation (metro when the metro box shows
// metro figures, else national): the 25th to 75th percentile wages when BLS publishes both, else the median only. Only when the
// family has no BLS occupation does it fall back to the range of the industry row (NALP, ACC or CEG), if that row has one.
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
  let industryRange: { range: [number, number]; source: string } | null = null;
  let blsUsed: { range: [number, number] | null; median: number | null; source: string } | null = null;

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
    if (r) industryRange = { range: r, source: `${sourceName(row)}, ${row.title}` };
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
    const both = typeof src.p25 === "number" && typeof src.p75 === "number";
    const med = typeof src.median === "number" ? src.median : null;
    if (both || med !== null) blsUsed = { range: both ? [src.p25 as number, src.p75 as number] : null, median: med, source: `U.S. Bureau of Labor Statistics, OEWS May 2025, ${bls.area}, ${nat.title}` };
  }

  let ownPay: SalaryResult["ownPay"] = null;
  if (i.audience === "self" && i.currentBase) {
    const base = i.currentBase;
    const C = RESULT_COPY.salary;
    if (blsUsed && blsUsed.range) {
      const [lo, hi] = blsUsed.range;
      ownPay = { line: base < lo ? C.below(C.refBlsRange) : base > hi ? C.above(C.refBlsRange) : C.within(C.refBlsRange), usedSource: blsUsed.source, usedRange: `25th to 75th percentile wages, ${dollars(lo)} to ${dollars(hi)}` };
    } else if (blsUsed && blsUsed.median !== null) {
      const md = blsUsed.median;
      ownPay = { line: base < md ? C.below(C.refBlsMedian) : base > md ? C.above(C.refBlsMedian) : C.atMedian, usedSource: blsUsed.source, usedRange: `median wage, ${dollars(md)} (BLS did not publish both percentiles here)` };
    } else if (industryRange) {
      const [lo, hi] = industryRange.range;
      ownPay = { line: base < lo ? C.below(C.refIndustryRange) : base > hi ? C.above(C.refIndustryRange) : C.within(C.refIndustryRange), usedSource: industryRange.source, usedRange: `${dollars(lo)} to ${dollars(hi)}` };
    }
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
