// Salary data entry point: BLS (generated), industry sources, Orion bands and the family map, plus small pure helpers.
import { BLS_CITY_TO_AREA, BLS_METROS, BLS_NATIONAL } from "./bls";
import type { BlsCell, BlsMetroRow, BlsRow } from "./bls";
import { PAY_MAP_BY_FAMILY } from "./payMap";
import type { IndustryRow } from "./types";

export * from "./types";
export * from "./bls";
export { INDUSTRY_ROWS, INDUSTRY_ROW_BY_ID, SOURCE_NOTES_NOT_USED } from "./industry";
export { PAY_MAP, PAY_MAP_BY_FAMILY } from "./payMap";
export { sourceName, sourceFraming, BLS_CAPTION, BLS_URL } from "./caption";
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

/** BLS OEWS page for one occupation, e.g. 23-2011 -> https://www.bls.gov/oes/current/oes232011.htm */
export const blsOccupationUrl = (soc: string) => `https://www.bls.gov/oes/current/oes${soc.replace("-", "")}.htm`;

/**
 * "Market reference" line for a kit: the BLS OEWS national median annual wage for the family's primary mapped occupation.
 * Returns null when the family has no BLS occupation or BLS does not publish the median.
 */
export function marketReference(family: string): { text: string; url: string } | null {
  const m = PAY_MAP_BY_FAMILY[family];
  const soc = m?.soc[0];
  const n = soc ? BLS_NATIONAL[soc] : undefined;
  const med = n ? fmtBls(n.median) : null;
  if (!n || !med || !soc) return null;
  return { text: `Market reference: ${n.title} median annual wage ${med} (BLS OEWS, May 2025)`, url: blsOccupationUrl(soc) };
}
