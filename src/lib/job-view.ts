/*
  One shape for a job card/pane, built from either a live Website API job or a static job of src/data.
  The UI only reads JobView, so live and static jobs look the same.
*/
import { cities, findBand, findCity, findRole, fmt, type Job } from "@/data";
import type { ApiJob, JobsQuery } from "@/lib/orion-api";

export interface JobPay {
  min: number | null;
  max: number | null;
  period: "year" | "month" | "hour";
}

export interface JobView {
  id: string;
  title: string;
  practice: string;
  employer: string;
  location: string;
  city: string;
  state: string;
  remote: boolean;
  pay: JobPay | null;
  /** Years asked, only when known (static jobs). Hidden when empty. */
  years: string | null;
  mode: string;
  /** YYYY-MM-DD, or null when unknown */
  postedISO: string | null;
  isNew: boolean;
  descriptionHtml?: string;
  source: "api" | "static";
  /** Slug of a local `cities` entry this job is in, when it matches */
  localCity?: string;
  /** Slug of a local `roles` entry this job maps to, when it does */
  localRole?: string;
  /** Static jobs only */
  urgent?: boolean;
}

export const ROLE_FAMILY_LABELS: Record<string, string> = {
  attorney: "Attorney",
  legal_staff: "Legal staff",
  accounting_finance: "Finance",
  construction_engineering: "Construction & engineering",
  operations_manufacturing: "Operations & manufacturing",
  other: "Other",
};

const PRACTICE_LABELS: Record<string, string> = {
  ip_patent: "IP & patent",
  employment_labor: "Employment & labor",
  corporate_transactional: "Corporate & transactional",
  workers_compensation: "Workers' compensation",
  medical_malpractice: "Medical malpractice",
  criminal_defense: "Criminal defense",
};

function sentence(value: string): string {
  const s = value.replace(/[_-]+/g, " ").trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function practiceAreaLabel(value: string): string {
  return PRACTICE_LABELS[value] || sentence(value);
}

export function roleFamilyLabel(value: string): string {
  return ROLE_FAMILY_LABELS[value] || sentence(value);
}

const NEW_DAYS = 3;

function dateOnly(iso: string | null | undefined): string | null {
  const d = (iso || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : null;
}

/** Posted date for display. Empty string when unknown (never "Invalid Date"). */
export function postedLabel(v: Pick<JobView, "postedISO">): string {
  return v.postedISO ? fmt.date(v.postedISO) : "";
}

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const k = (n: number) => `$${Math.round(n / 1000)}k`;
const amount = (n: number, period: JobPay["period"]) => (period === "hour" ? money(n) : k(n));

/** "$175k–$225k", "$45–$55/hr", "$8k–$10k/mo". Null pay -> "Pay discussed privately". */
export function payText(pay: JobPay | null): string {
  if (!pay) return "Pay discussed privately";
  const { min, max, period } = pay;
  const suffix = period === "hour" ? "/hr" : period === "month" ? "/mo" : "";
  const has = (n: number | null): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
  if (has(min) && has(max)) {
    if (min === max) return `${amount(min, period)}${suffix}`;
    return `${amount(min, period)}–${amount(max, period)}${suffix}`;
  }
  if (has(min)) return `From ${amount(min, period)}${suffix}`;
  if (has(max)) return `Up to ${amount(max, period)}${suffix}`;
  return "Pay discussed privately";
}

/** Caption under the pay figure: "a year", "a month" or "an hour". Empty when pay is unknown. */
export function paySub(pay: JobPay | null): string {
  if (!pay) return "";
  return pay.period === "year" ? "a year" : pay.period === "month" ? "a month" : "an hour";
}

/** Midpoint in thousands of dollars for yearly pay, else null. */
export function yearlyMidK(pay: JobPay | null): number | null {
  if (!pay || pay.period !== "year") return null;
  const lo = pay.min ?? pay.max;
  const hi = pay.max ?? pay.min;
  if (!lo || !hi) return null;
  return Math.round((lo + hi) / 2000);
}

function locationText(city: string, state: string, remote: boolean): string {
  const place = [city, state].filter(Boolean).join(", ");
  if (remote) return place ? `Remote · ${place}` : "Remote";
  return place || "Location not listed";
}

// practice_area (+ role_family) -> local role slug, for the market comparison
function localRoleFor(job: ApiJob): string | undefined {
  const pa = job.practice_area || "";
  if (job.role_family === "attorney") {
    const map: Record<string, string> = {
      estate_planning: "estate-planning-attorney",
      litigation: "litigation-attorney",
      personal_injury: "personal-injury-attorney",
      real_estate: "real-estate-attorney",
      insurance_defense: "insurance-defense-attorney",
      family_law: "family-law-attorney",
      employment_labor: "employment-attorney",
    };
    return map[pa];
  }
  if (job.role_family === "legal_staff") {
    if (pa === "estate_planning") return "estate-planning-paralegal";
    if (pa === "litigation") return "litigation-paralegal";
    if (/assistant/i.test(job.title || "")) return "legal-assistant";
  }
  return undefined;
}

export function apiJobToView(job: ApiJob): JobView {
  const city = (job.city || "").trim();
  const state = (job.state || "").trim();
  const remote = !!job.remote;
  const s = job.salary;
  const period: JobPay["period"] | null = s && (s.period === "year" || s.period === "month" || s.period === "hour") ? s.period : null;
  const min = s && typeof s.min === "number" && s.min > 0 ? s.min : null;
  const max = s && typeof s.max === "number" && s.max > 0 ? s.max : null;
  const pay: JobPay | null = period && (min !== null || max !== null) ? { min, max, period } : null;
  const postedISO = dateOnly(job.posted_at);
  const posted = postedISO ? Date.parse(postedISO) : NaN;
  const isNew = Number.isFinite(posted) && Date.now() - posted <= (NEW_DAYS + 1) * 86_400_000;
  const localCity = cities.find((c) => c.name.toLowerCase() === city.toLowerCase() && c.state === state.toUpperCase())?.slug;
  const localRole = localRoleFor(job);
  // The API files some kept jobs (controllers, a few legal roles) under "Accounting / Audit / Tax Services": do not show that label (feature 45)
  const rawIndustry = (job.industry || "").trim();
  const industry = /accounting|audit|\btax\b/i.test(rawIndustry) ? "" : rawIndustry;
  return {
    id: String(job.id),
    title: (job.title || "").trim() || "Open position",
    practice: job.practice_area ? practiceAreaLabel(job.practice_area) : roleFamilyLabel(job.role_family || "other"),
    employer: industry ? `Confidential employer · ${industry}` : "Confidential employer",
    location: locationText(city, state, remote),
    city,
    state,
    remote,
    pay,
    years: null,
    mode: remote ? "Remote" : "On-site or hybrid",
    postedISO,
    isNew,
    source: "api",
    localCity,
    localRole,
  };
}

export function staticJobToView(j: Job): JobView {
  const c = findCity(j.city);
  const cityName = c ? c.name : j.city;
  const state = c ? c.state : "";
  const role = findRole(j.role);
  const practiceName = (role ? role.name : j.role.replace(/-/g, " ")).replace(/\s+(attorney|lawyer)$/i, "");
  return {
    id: j.id,
    title: j.title,
    practice: practiceName.charAt(0).toUpperCase() + practiceName.slice(1),
    employer: `${j.firmType} · ${j.firmSize}`,
    location: `${j.area}${c && !j.area.includes(c.name) ? `, ${c.name}` : ""}`,
    city: cityName,
    state,
    remote: false,
    pay: { min: j.band[0] * 1000, max: j.band[1] * 1000, period: "year" },
    years: j.years,
    mode: j.mode === "on-site" ? "On-site" : "Hybrid",
    postedISO: dateOnly(j.posted),
    isNew: false,
    source: "static",
    localCity: j.city,
    localRole: j.role,
    urgent: !!j.urgentlyHiring,
  };
}

/** Local salary band for the market comparison: only yearly pay in a known city for a known role. */
export function bandFor(v: JobView) {
  if (!v.pay || v.pay.period !== "year" || !v.localCity || !v.localRole) return undefined;
  return findBand(v.localCity, v.localRole);
}

/** Pay range in thousands for the market comparison chart, or null. */
export function payRangeK(v: JobView): [number, number] | null {
  if (!v.pay || v.pay.period !== "year") return null;
  const lo = v.pay.min ?? v.pay.max;
  const hi = v.pay.max ?? v.pay.min;
  return lo && hi ? [Math.round(lo / 1000), Math.round(hi / 1000)] : null;
}

/** Live-jobs query for a /jobs/[role]/[city] or upload-resume role + city slug pair. */
export function roleCityQuery(roleSlug: string, citySlug: string): JobsQuery {
  const q: JobsQuery = {};
  const c = cities.find((x) => x.slug === citySlug);
  if (c) {
    q.city = c.name;
    q.state = c.state;
  }
  const map: Record<string, Partial<JobsQuery>> = {
    "estate-planning-attorney": { role_family: "attorney", practice_area: "estate_planning" },
    "litigation-attorney": { role_family: "attorney", practice_area: "litigation" },
    "commercial-litigation-attorney": { role_family: "attorney", practice_area: "litigation" },
    "personal-injury-attorney": { practice_area: "personal_injury" },
    "real-estate-attorney": { practice_area: "real_estate" },
    "insurance-defense-attorney": { practice_area: "insurance_defense" },
    "family-law-attorney": { practice_area: "family_law" },
    "employment-attorney": { practice_area: "employment_labor" },
    "legal-assistant": { role_family: "legal_staff", q: "assistant" },
  };
  const hit = map[roleSlug];
  if (hit) Object.assign(q, hit);
  else if (/-paralegal$/.test(roleSlug)) {
    q.role_family = "legal_staff";
    const area = roleSlug.replace(/-paralegal$/, "");
    const paMap: Record<string, string> = { "estate-planning": "estate_planning", litigation: "litigation", "personal-injury": "personal_injury", "real-estate": "real_estate", "family-law": "family_law" };
    if (paMap[area]) q.practice_area = paMap[area];
  }
  return q;
}
