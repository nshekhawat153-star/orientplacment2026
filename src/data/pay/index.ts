// Salary data entry point: BLS (generated), industry sources, Orion bands and the family map, plus small pure helpers.
import { BLS_CITY_TO_AREA, BLS_METROS, BLS_NATIONAL } from "./bls";
import type { BlsCell, BlsMetroRow, BlsRow } from "./bls";
import { INDUSTRY_ROW_BY_ID } from "./industry";
import { PAY_MAP_BY_FAMILY } from "./payMap";
import type { IndustryRow } from "./types";

export * from "./types";
export * from "./bls";
export { INDUSTRY_ROWS, INDUSTRY_ROW_BY_ID, SOURCE_NOTES_NOT_USED } from "./industry";
export { PAY_MAP, PAY_MAP_BY_FAMILY } from "./payMap";
export { sourceName, sourceFraming, BLS_CAPTION, BLS_URL } from "./caption";
import { sourceName } from "./caption";
export { bands, roles, cities, expBands, asOf, source, ORION_LABEL, SENIORITY_TO_BAND } from "./orion";

/** Employment is a head count: "754,500", never money. */
export function fmtCount(c: BlsCell): string | null {
  return typeof c === "number" ? c.toLocaleString("en-US") : null;
}
export const NOT_PUBLISHED = "BLS does not publish this figure";

/** "$83,680" for a BLS cell, or null when BLS does not publish it ("*"). Never invents a value. */
export function fmtBls(c: BlsCell): string | null {
  return typeof c === "number" ? `$${c.toLocaleString("en-US")}` : null;
}
export function fmtIndustry(row: IndustryRow, i: number): string {
  const v = row.values[i];
  if (v === null || v === undefined) return "\u2013";
  return row.style === "k" ? `$${Math.round(v / 1000)}K` : `$${v.toLocaleString("en-US")}`;
}
/** Orion bands are stored in $K ("90" = $90K). */
export const fmtOrion = (k: number) => `$${k}K`;

export const blsNational = (soc: string): BlsRow | undefined => BLS_NATIONAL[soc];
/** The metro row for a form city and SOC, when BLS publishes that metro in our extract. */
export function blsMetro(city: string, soc: string): BlsMetroRow | undefined {
  const area = BLS_CITY_TO_AREA[city];
  return area ? (BLS_METROS[soc] || []).find((m) => m.area === area) : undefined;
}
/** Metros for a SOC's published table: the 25 largest by employment, ordered by median (rows with no median last). */
export function metroTable(soc: string): BlsMetroRow[] {
  const med = (r: BlsMetroRow) => (typeof r.median === "number" ? r.median : -1);
  return (BLS_METROS[soc] || []).filter((m) => m.top25).sort((a, b) => med(b) - med(a));
}

/**
 * "Market reference" line for a kit: the first industry row for the family at its mid level, else the primary BLS national
 * median when the fit is not weak. Returns null when the salary data has nothing for the family.
 */

export function marketReference(family: string): { text: string; url: string } | null {
  const m = PAY_MAP_BY_FAMILY[family];
  if (!m) return null;
  const id = m.leadRow;
  const row = id ? INDUSTRY_ROW_BY_ID[id] : undefined;
  if (row) {
    const i = row.columns.findIndex((c) => /median|mid/i.test(c));
    const k = i >= 0 ? i : 0;
    const what = row.publisher === "Robert Half" ? "mid-level starting compensation" : row.columns[k].toLowerCase();
    return { text: `Market reference: ${row.title}, ${what} ${fmtIndustry(row, k)} (${sourceName(row)})`, url: row.url };
  }
  const soc = m.fit !== "weak" ? m.soc[0] : undefined;
  const n = soc ? BLS_NATIONAL[soc] : undefined;
  const med = n ? fmtBls(n.median) : null;
  if (n && med) return { text: `Market reference: ${n.title}, median wage ${med} (U.S. Bureau of Labor Statistics)`, url: "https://www.bls.gov/oes/" };
  return null;
}
