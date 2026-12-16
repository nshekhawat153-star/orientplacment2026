// Types for the salary data (feature .loop/28-salary-kit-pages, Phase A).
import type { Industry } from "../hiring/types";

export type Fit = "close" | "broad" | "weak";

/** One published row from a publisher's own report. Figures are exactly as published; nothing is averaged, blended or adjusted. */
export type IndustryRow = {
  id: string;
  publisher: string;
  report: string;
  /** Edition or year as the publisher names it, e.g. "2027 Salary Guide". */
  edition: string;
  /** Title as the publisher names it. */
  title: string;
  industries: Industry[];
  /** What the numbers are, in plain words (starting compensation levels, medians, and so on). Shown next to every figure. */
  framing: string;
  /** Column labels, same length as `values`. */
  columns: string[];
  /** Dollars. null = the publisher does not publish this figure (shown as a dash). */
  values: (number | null)[];
  /** "full" = $83,680, "k" = $234K (as the publisher prints it). One convention per table. */
  style: "full" | "k";
  url: string;
  /** Where in the source, e.g. "page 9". */
  where?: string;
  /** Always VERIFIED here: read on the publisher's own page or file on `read`. SNIPPET-only figures are not in this data. */
  evidence: "VERIFIED";
  read: string;
  note?: string;
};

export type PayMapEntry = {
  family: string;
  industry: Industry;
  fit: Fit;
  /** BLS SOC codes, first = primary. Empty when BLS has no close category (the page says so). */
  soc: string[];
  /** SOC whose metro table is shown for this family, if any. */
  metroSoc?: string;
  /** Industry row id (or null) for the family's core role, used for summary rows, short answers and the kit market reference. */
  leadRow: string | null;
  /** Name of that core role as the source publishes it. */
  leadTitle: string | null;
  /** Industry row ids, in display order. */
  industryRows: string[];
  /** Best single industry row for each level in the salary form (entry / mid / senior). */
  byLevel: { entry?: string; mid?: string; senior?: string };
  /** Slugs of Orion's existing legal roles (src/data/index.ts roles) that belong to this family. */
  orionRoles: string[];
};
