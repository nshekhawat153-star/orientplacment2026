// Types for the "Where to post a job / Where to hire from" data set (feature .loop/26-where-pages-redesign).
export type Industry = "legal" | "finance" | "executive";
export type Side = "post" | "hire";
export type Seniority = "entry" | "mid" | "senior";
export type Timeline = "asap" | "month" | "planning";
export type Arrangement = "on-site" | "hybrid" | "remote";

export const INDUSTRIES: Industry[] = ["legal", "finance", "executive"];
export const SENIORITIES: Seniority[] = ["entry", "mid", "senior"];
export const TIMELINES: Timeline[] = ["asap", "month", "planning"];
export const ARRANGEMENTS: Arrangement[] = ["on-site", "hybrid", "remote"];

export type EntryKind =
  | "general-board"
  | "niche-board"
  | "association"
  | "bar"
  | "state-society"
  | "school"
  | "network"
  | "search"
  | "government"
  | "program";

/** EDITORIAL = practice knowledge with no checkable number or price. REDUCED = the official page could not be read (live or archive), so only name, a neutral audience line and "See current rates" are shown. Kept for QA, never rendered. */
export type Evidence = "VERIFIED" | "SNIPPET" | "THIRD-PARTY" | "EDITORIAL" | "REDUCED";

export type Price = { text: string; checked: string; source: string };

export type Entry = {
  id: string;
  name: string;
  side: Side[];
  kind: EntryKind;
  industries: Industry[];
  families: string[] | "*";
  seniority: Seniority[];
  /** Narrows `seniority` for named families only (a family listed here is eligible only at these levels). */
  familySeniority?: Record<string, Seniority[]>;
  reach: "national" | "state";
  states?: string[];
  remoteFriendly: boolean;
  speed: "fast" | "steady" | "pipeline";
  /** Curated tie-break, lower = better. */
  rank: number;
  /** The organization's own page for employers. Absent only for generic channels (no single organization). */
  url?: string;
  /** An entry that names more than one organization (e.g. LinkedIn Jobs and Indeed): one link per part, joined by " and " to read as `name`. */
  parts?: { name: string; url: string }[];
  /** Our words, at most 25 words. */
  summary: string;
  /** A lowercase noun phrase, at most 10 words. Used as "Best for {bestFor}." */
  bestFor: string;
  /** At most 25 words: how to post or reach. */
  howTo: string;
  /** Rendered only when evidence is VERIFIED and the organization's page was re-read on `checked`. */
  price?: Price;
  priceNote?: string;
  /** Who reads it, for the "Read by {State} {audience}" clause. Defaults by industry. */
  audience?: string;
  /** Tied to a practice area: eligible only when the role title contains one of these words (case-insensitive). */
  practices?: string[];
  /** City and county bars: eligible only when the input city is one of these (values from US_CITY_OPTIONS). */
  metros?: string[];
  /** The live or archived official page (web.archive.org snapshot, within 12 months) on which the statements here were read. */
  evidenceUrl?: string;
  /** Counts toward the "one local entry per top 3" cap even when reach is national (chapters, local associations). */
  local?: boolean;
  evidence: Evidence;
};

export type Family = {
  id: string;
  industry: Industry;
  label: string;
  /** What the form shows under "Role". Short, plain. */
  blurb: string;
};

export type PickInput = {
  side: Side;
  industry: Industry;
  family: string;
  seniority: Seniority;
  timeline: Timeline;
  arrangement: Arrangement;
  /** 2-letter state, or null for "Remote (US)" or no location. */
  state: string | null;
  /** The chosen city, e.g. "Houston, TX" (null or absent for remote). Used for city and county bars. */
  city?: string | null;
  /** The role as typed or selected. Used only for practice-area matching. */
  role?: string;
};

export type Pick = { entry: Entry; why: string };

export type PayLaw = {
  place: string;
  /** At most 20 words. */
  rule: string;
  /** Effective date as the official page states it, or "In effect" when the page shows the rule is current but gives no date. */
  from: string;
  whoItCovers: string;
  source: string;
  checked: string;
  evidence: "VERIFIED";
};

export type Stat = {
  id: string;
  text: string;
  detail: string;
  publisher: string;
  year: string;
  url: string;
  checked: string;
};
