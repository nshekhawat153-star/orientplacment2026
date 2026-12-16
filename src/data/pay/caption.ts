// Short source names for the small italic captions under tables and result boxes. The figures and links are unchanged;
// only the wording shown next to them is kept brief.
import type { IndustryRow } from "./types";

/** A clean name for the publication a row comes from, e.g. "Robert Half, 2027 Salary Guide". */
export function sourceName(r: IndustryRow): string {
  const p = r.publisher;
  if (p === "Robert Half") return `Robert Half, ${r.edition}`;
  if (p === "NALP") return "NALP, U.S. Associate Salary Survey, 2025";
  if (p.startsWith("Association of Corporate Counsel")) return "ACC, Law Department Compensation Survey, 2025";
  if (p.startsWith("AICPA")) return "AICPA, National MAP Survey, 2025";
  if (p === "Chief Executive Group") return "Chief Executive Group, private-company compensation report, 2023-24";
  return `${p}, ${r.report}`;
}

/** What the numbers are, in a few words. Empty when the column headings already say it. */
export function sourceFraming(r: IndustryRow): string {
  const p = r.publisher;
  if (p === "Robert Half") return "Starting compensation.";
  if (p === "NALP") return "Median first-year base salary.";
  if (p.startsWith("AICPA")) return "At CPA firms.";
  if (p === "Chief Executive Group") return "Private companies, fiscal year 2022.";
  return "";
}

export const BLS_CAPTION = "U.S. Bureau of Labor Statistics, OEWS, May 2025";
export const BLS_URL = "https://www.bls.gov/oes/";
