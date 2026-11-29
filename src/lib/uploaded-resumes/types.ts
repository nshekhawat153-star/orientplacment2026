// Shared types and the static allowed value lists for the uploaded-resumes search.
// The lists are copied from docs/website-api.md (no facets call is ever made).

export const PRACTICE_AREAS = [
  "estate_planning",
  "personal_injury",
  "family_law",
  "insurance_defense",
  "workers_compensation",
  "medical_malpractice",
  "employment_labor",
  "immigration",
  "criminal_defense",
  "ip_patent",
  "tax",
  "bankruptcy",
  "real_estate",
  "corporate_transactional",
  "litigation",
] as const;
export type PracticeArea = (typeof PRACTICE_AREAS)[number];

export const PRACTICE_AREA_LABELS: Record<PracticeArea, string> = {
  estate_planning: "Estate planning",
  personal_injury: "Personal injury",
  family_law: "Family law",
  insurance_defense: "Insurance defense",
  workers_compensation: "Workers' compensation",
  medical_malpractice: "Medical malpractice",
  employment_labor: "Employment and labor",
  immigration: "Immigration",
  criminal_defense: "Criminal defense",
  ip_patent: "IP and patent",
  tax: "Tax",
  bankruptcy: "Bankruptcy",
  real_estate: "Real estate",
  corporate_transactional: "Corporate and transactional",
  litigation: "Litigation",
};

// Only legal roles are ever searched.
export const LEGAL_ROLES = ["attorney", "legal_staff"] as const;
export type LegalRole = (typeof LEGAL_ROLES)[number];

export const WORKPLACE_TYPES = ["onsite", "hybrid", "remote"] as const;
export type Workplace = (typeof WORKPLACE_TYPES)[number];

export const STATE_CODES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID", "IL", "IN", "IA",
  "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM",
  "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA",
  "WV", "WI", "WY",
] as const;

/** The only filters this site ever sends upstream. */
export interface SearchFilters {
  q?: string;
  role_family: LegalRole[];
  practice_area?: PracticeArea;
  state?: string; // one allowed 2-letter code
  city?: string;
  workplace_type?: Workplace[];
  years_min?: number;
  years_max?: number;
  salary_min?: number;
  salary_max?: number;
}

/** What leaves the server to the browser for each resume. Nothing else. */
export interface ResumeCard {
  id: string;
  title: string;
  practiceArea: PracticeArea | null;
  roleFamily: LegalRole;
  city: string | null;
  state: string | null;
  workplace: Workplace | null;
  years: number | null;
  payMin: number | null;
  payMax: number | null;
}

export type RelaxedKey = "q" | "city" | "years" | "salary" | "workplace_type" | "state";

export interface SearchOk {
  ok: true;
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  relaxed: RelaxedKey[];
  cards: ResumeCard[];
}
export interface SearchFail {
  ok: false;
  reason: "unavailable" | "busy" | "not_configured";
}
export type SearchResponse = SearchOk | SearchFail;

export const PAGE_SIZE = 12;
export const MAX_PAGE = 50;
export const MAX_Q = 200;
