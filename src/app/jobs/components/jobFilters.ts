import type { JobsQuery } from "@/lib/orion-api";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import type { SearchSelectOption } from "@/components/SearchSelect";
import { matchCityValue, matchRoleTitle, payBandFor, PAY_BANDS } from "@/app/find-candidates/candidateData";
import { parseJobQuery } from "./parseJobQuery";

/**
 * The /jobs filter bar: Role, City, Experience, Pay range, Office (the same lists the forms use).
 *
 * What GET /jobs can do (checked live, 26 Dec 2026): q (every word must be in the job title), role_family,
 * practice_area, state, city, remote, salary_min, sort, posted_within_days. It has NO experience field, NO salary
 * ceiling (salary_max is ignored) and the job data carries no years of experience. So:
 *   - Role: a title with a clear practice area goes to role_family + practice_area; any other title goes to q.
 *   - City: "City, ST" goes to city + state; "Remote (US)" to remote=true.
 *   - Experience: a seniority word the API can match in the job title (see EXPERIENCE_OPTIONS).
 *   - Pay range: a floor only (salary_min). A band's ceiling cannot be sent, so the bands read "$100k+ a year".
 */

/** Role titles offered on /jobs: the form list without the two catch-alls that have no job family to send. */
export const JOB_ROLE_OPTIONS: SearchSelectOption[] = ROLE_OPTIONS.filter(
  (o) => o.value !== "Other legal role" && o.value !== "Other leadership role",
);
const ROLE_VALUES = new Set(ROLE_OPTIONS.map((o) => o.value));
export const REMOTE_CITY = "Remote (US)";

export type Exp = "" | "1-3" | "3-6" | "6+";
export const EXPERIENCE_OPTIONS: Array<{ id: Exp; label: string; word: string }> = [
  { id: "", label: "Any experience", word: "" },
  { id: "1-3", label: "1–3 years", word: "junior" },
  { id: "3-6", label: "3–6 years", word: "mid-level" },
  { id: "6+", label: "6+ years", word: "senior" },
];

/** Pay floors (thousands) offered on /jobs: the FC bands' lower edges (the "Under $75k" band has no floor, so it is not offered). */
export const JOB_PAY_FLOORS: number[] = PAY_BANDS.filter((b) => b.min !== null).map((b) => b.min as number);

// practice area words in the role list -> GET /jobs practice_area
const PRACTICE_MAP: Record<string, string> = {
  Litigation: "litigation",
  "Civil Litigation": "litigation",
  "Commercial Litigation": "litigation",
  "Estate Planning": "estate_planning",
  Probate: "estate_planning",
  "Trusts and Estates": "estate_planning",
  "Personal Injury": "personal_injury",
  "Family Law": "family_law",
  "Real Estate": "real_estate",
  "Insurance Defense": "insurance_defense",
  Corporate: "corporate_transactional",
  Transactional: "corporate_transactional",
  "M&A": "corporate_transactional",
  Employment: "employment_labor",
  Labor: "employment_labor",
  Immigration: "immigration",
  "Workers' Compensation": "workers_compensation",
  "Intellectual Property": "ip_patent",
  Patent: "ip_patent",
  Bankruptcy: "bankruptcy",
  "Criminal Defense": "criminal_defense",
  "Medical Malpractice": "medical_malpractice",
  Tax: "tax",
};

/** Words of a title that GET /jobs `q` can match: no brackets, no "of" and "and" (job titles often lack them). */
function titleWords(title: string): string {
  return title
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(?:of|and)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Role title (ROLE_OPTIONS value) -> GET /jobs filters. */
export function roleToJobsQuery(title: string): Pick<JobsQuery, "q" | "role_family" | "practice_area"> {
  if (title === "Other finance role") return { role_family: "accounting_finance" };
  const m = title.match(/^(.+) (Attorney|Paralegal)$/);
  if (m && PRACTICE_MAP[m[1]]) {
    return { role_family: m[2] === "Attorney" ? "attorney" : "legal_staff", practice_area: PRACTICE_MAP[m[1]] };
  }
  return { q: titleWords(title) };
}

export interface JobFilterState {
  role: string; // ROLE_OPTIONS value, or ""
  city: string; // US_CITY_OPTIONS value, or ""
  loc: string; // a place that is not in the city list (old ?l= link: "Texas", "TX", "Houston"), or ""
  exp: Exp;
  payK: number | null;
  office: "" | "true" | "false";
  q: string; // leftover free text from an old ?q= link
  sort: "newest" | "salary" | "title";
}

const SORTS = ["newest", "salary", "title"] as const;

/**
 * URL -> filters. New links carry role / l / exp / pay / remote / sort. Old links (?q=, ?l=, ?pay=, ?remote=) are read
 * with parseJobQuery: a role title found in the text becomes the Role filter, a city in the list becomes City, and
 * whatever is left stays as plain text for the API (never shown in an input).
 */
export function readJobFilters(params: URLSearchParams): JobFilterState {
  let q = params.get("q") || "";
  let l = params.get("l") || "";
  let role = params.get("role") || "";
  let remote = params.get("remote");
  let payK = Number(params.get("pay")) > 0 ? Number(params.get("pay")) : null;
  if (payK !== null && payBandFor(payK) === "any") payK = null;

  if (q) {
    const s = parseJobQuery(q);
    if (!l && s.l) l = s.l;
    if (s.remote && remote === null) remote = "true";
    if (payK === null && s.payK) payK = s.payK;
    q = s.q;
    if (!role && q) {
      const hit = matchRoleTitle(q);
      if (hit) {
        role = hit;
        q = "";
      }
    }
  }
  if (!ROLE_VALUES.has(role)) role = "";

  let city = "";
  let loc = "";
  const place = l.trim();
  if (place) {
    const byValue = US_CITY_OPTIONS.find((o) => o.value.toLowerCase() === place.toLowerCase());
    const byName = matchCityValue(place);
    if (byValue) city = byValue.value;
    else if (/^remote(\s*\(us\))?$/i.test(place)) city = REMOTE_CITY;
    else if (byName && byName.split(", ")[0].toLowerCase() === place.toLowerCase()) city = byName; // "Houston" alone
    else loc = place; // a state or a city that is not in the list: still sent to the API, shown as a chip
  }

  const expRaw = params.get("exp");
  const exp: Exp = expRaw === "1-3" || expRaw === "3-6" || expRaw === "6+" ? expRaw : "";
  const sortRaw = params.get("sort");
  const sort = (SORTS as readonly string[]).includes(sortRaw || "") ? (sortRaw as JobFilterState["sort"]) : "newest";
  return { role, city, loc, exp, payK, office: remote === "true" ? "true" : remote === "false" ? "false" : "", q, sort };
}

/** Filters -> URL params (canonical form, no ?q= for a role that became a filter). */
export function writeJobFilters(f: JobFilterState, job?: string | null): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.role) p.set("role", f.role);
  const l = f.city || f.loc;
  if (l) p.set("l", l);
  if (f.exp) p.set("exp", f.exp);
  if (f.payK) p.set("pay", String(f.payK));
  if (f.office) p.set("remote", f.office);
  if (f.sort !== "newest") p.set("sort", f.sort);
  if (job) p.set("job", job);
  return p;
}

/** The "City, ST" / state / city text parsed into GET /jobs place params. */
function placeToJobsQuery(city: string): Pick<JobsQuery, "city" | "state"> & { remote?: true } {
  if (city === REMOTE_CITY) return { remote: true };
  if (city) {
    const [name, st] = city.split(", ");
    // The job data files Washington, DC under state "DC" only, so a city name would match nothing
    if (st === "DC") return { state: "DC" };
    return { city: name, state: st };
  }
  return {};
}

/** Filters -> the GET /jobs query (role_family and practice_area for a clear role, otherwise words for q). */
export function jobFiltersToQuery(f: JobFilterState, parseLoc: (raw: string) => { city?: string; state?: string; remote?: boolean }): JobsQuery {
  const role = f.role ? roleToJobsQuery(f.role) : {};
  const place = f.city ? placeToJobsQuery(f.city) : f.loc ? parseLoc(f.loc) : {};
  const expWord = EXPERIENCE_OPTIONS.find((o) => o.id === f.exp)?.word || "";
  const words = [role.q, f.q, expWord].filter(Boolean).join(" ").trim();
  const remote = place.remote ? true : f.office === "true" ? true : f.office === "false" ? false : undefined;
  return {
    q: words || undefined,
    role_family: role.role_family,
    practice_area: role.practice_area,
    city: place.city,
    state: place.state,
    remote,
    salary_min: f.payK ? f.payK * 1000 : undefined,
    sort: f.sort === "newest" ? undefined : f.sort,
  };
}
