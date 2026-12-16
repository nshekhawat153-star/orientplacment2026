// Types for the hiring-kit data (feature .loop/28-salary-kit-pages, Phase A).
import type { Industry } from "../hiring/types";

export type OnetRef = { code: string; title: string; url: string; approximate?: boolean };

export type Credential = {
  id: string;
  name: string;
  body: string;
  /** One plain sentence in our words, true to the body's own page. */
  line: string;
  url: string;
  /** Date the body's own page was read. */
  checked: string;
};

export type ScoreRow = { criterion: string; hint: string; weight: number };

export type Kit = {
  /** Feature 26 family id (src/data/hiring/families.ts). */
  family: string;
  industry: Industry;
  /** Job title used in the outline heading, e.g. "Paralegal". */
  title: string;
  onet: OnetRef[];
  /** At most 40 words. */
  summary: string;
  /** 6 to 8 items, our own words. */
  duties: string[];
  /** 3 to 5 items. Credentials are named only when listed in `credentials`. */
  requirements: string[];
  /** Ids from CREDENTIALS (verified on the credentialing body's own page). Others say "relevant certification". */
  credentials: string[];
  /** 8 to 10 questions. */
  questions: string[];
  /** 5 or 6 rows, suggested weights that add up to 100. */
  scorecard: ScoreRow[];
  /** Editorial prompts to the employer ("Add the practice area..."). Shown as a separate small "Tip:" line, never inside the job text. */
  tips: string[];
  /** 1 to 3 role-specific items added to the shared offer outline. No pay numbers. */
  offerExtras: string[];
};

export type PracticeExtra = {
  id: string;
  /** Case-insensitive words in the job title that select this extra. */
  match: string[];
  kind: "attorney" | "paralegal" | "staff";
  summary: string;
  duties: string[];
  /** Prompts for the hiring firm, shown as a "Tip:" line (kept out of the job text). */
  tips: string[];
  questions: string[];
};
