// Shared by /submit-job and the find-candidates "Custom search" modal:
// turns free text into values for the job-details step.
import { roles, cities, parsePosting } from "@/data";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { isLeadEmail } from "@/lib/crm-lead";

// Job title dropdown shows titles only; the industry stays in the data for the CRM notes (owner, 9 Dec 2026).
export const ROLE_SELECT_OPTIONS = ROLE_OPTIONS.map(({ value, label }) => ({ value, label }));

export const WORKPLACE = ["On-site", "Hybrid", "Remote"] as const;

/** Pay inputs keep digits only in state (full dollars); show them with thousands separators. */
export function formatDollars(digits: string): string {
  const n = Number(digits);
  return digits && Number.isFinite(n) ? n.toLocaleString("en-US") : "";
}

/** Lowest yearly salary we accept: guards against "90" typed for "90,000". */
export const MIN_YEARLY_PAY = 1000;

export const EXPERIENCE_OPTIONS = ["1–3 years", "3–6 years", "6–10 years", "10+ years"] as const;
export const START_OPTIONS = ["ASAP", "Within 30 days", "Within 60–90 days", "Flexible"] as const;

export interface JobDetailsValues {
  role: string;
  city: string;
  workplace: string;
  payLo: string;
  payHi: string;
}

/** Match the free-text location from a job link to a city in the list ("Austin, TX" or "Austin, Texas"). Null when none fits. */
export function matchCity(location: string): string | null {
  const low = location.toLowerCase();
  for (const o of US_CITY_OPTIONS) {
    if (o.value === "Remote (US)") continue;
    if (low.includes(o.label.toLowerCase())) return o.value;
  }
  for (const o of US_CITY_OPTIONS) {
    if (o.value === "Remote (US)") continue;
    const [name] = o.label.split(", ");
    const state = (o.hint || "").toLowerCase();
    if (state && low.includes(name.toLowerCase()) && low.includes(state)) return o.value;
  }
  return null;
}

/** Longest role title (never a catch-all "Other ...") that appears as whole words in the text. */
const ROLE_BY_LENGTH = ROLE_OPTIONS.filter((o) => !/^other\b/i.test(o.label)).sort((a, b) => b.label.length - a.label.length);
export function roleFromText(text: string): string {
  const low = ` ${text.toLowerCase().replace(/[^a-z0-9&/+.' -]+/g, " ")} `;
  for (const o of ROLE_BY_LENGTH) {
    const l = o.label.toLowerCase();
    let i = low.indexOf(l);
    while (i !== -1) {
      const before = low[i - 1];
      const after = low[i + l.length];
      if (!/[a-z0-9]/.test(before || " ") && !/[a-z0-9]/.test(after || " ")) return o.value;
      i = low.indexOf(l, i + 1);
    }
  }
  return "";
}

export function matchRole(title: string | null | undefined, slug?: string): string {
  const t = (title || "").trim().toLowerCase();
  if (t) {
    const hit = ROLE_OPTIONS.find((o) => o.label.toLowerCase() === t);
    if (hit) return hit.value;
  }
  if (slug) {
    const r = roles.find((x) => x.slug === slug);
    const hit = r && ROLE_OPTIONS.find((o) => o.label.toLowerCase() === r.name.toLowerCase());
    if (hit) return hit.value;
  }
  return "";
}

/** Job-details values from pasted text or a search. Only values that match our lists are used; the rest stay empty. */
export function detailsFromText(text: string): JobDetailsValues {
  const p = parsePosting(text);
  const slugCity = p.city ? cities.find((c) => c.slug === p.city) : undefined;
  const cityLabel = slugCity ? `${slugCity.name}, ${slugCity.state}` : "";
  const low = text.toLowerCase();
  return {
    city: US_CITY_OPTIONS.some((o) => o.value === cityLabel) ? cityLabel : "",
    role: matchRole(null, p.role) || roleFromText(text),
    workplace: p.mode === "hybrid" ? (/hybrid/.test(low) || !/\bremote\b/.test(low) ? "Hybrid" : "Remote") : p.mode === "on-site" ? "On-site" : "",
    // parsePosting reports thousands; the form holds full dollars
    payLo: p.lo ? String(p.lo * 1000) : "",
    payHi: p.hi && p.hi !== p.lo ? String(p.hi * 1000) : "",
  };
}

/** Job-details step check, same texts as /submit-job. Empty string when valid. */
export function validateJobDetails(v: JobDetailsValues): string {
  const lo = Number(v.payLo) || 0;
  const hi = Number(v.payHi) || 0;
  if (!v.role) return "Choose a job title.";
  if (!v.city) return "Choose a location.";
  if (!v.workplace) return "Choose a work mode.";
  if (!(lo > 0) || !(hi > 0)) return "Add the yearly base salary, from and to.";
  if (lo < MIN_YEARLY_PAY || hi < MIN_YEARLY_PAY) return "Enter the yearly salary in full dollars, like 90,000.";
  if (lo > hi) return "The 'from' salary should be lower than the 'to' salary.";
  return "";
}

export interface AboutRoleValues {
  experience: string;
  mustHaves: string;
  start: string;
}

/** Notes lines shared by /submit-job and the custom search modal (only non-empty lines). */
export function jobNotes(workplace: string, industry: string | undefined, about: AboutRoleValues, extra: string[] = []): string {
  return [
    `Work mode: ${workplace}`,
    industry ? `Industry: ${industry}` : "",
    about.mustHaves.trim() ? `Must-haves: ${about.mustHaves.trim()}` : "",
    about.start ? `Start: ${about.start}` : "",
    ...extra,
  ]
    .filter(Boolean)
    .join("\n");
}

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  company: string;
}

/** Contact-step check, same texts and order as /submit-job. Empty string when valid. */
export function validateContact(v: ContactValues): string {
  if (!v.name.trim()) return "Please add your name.";
  if (!isLeadEmail(v.email)) return "Please add a valid work email (e.g. name@yourfirm.com).";
  if (v.phone.replace(/\D/g, "").length < 10) return "Please add a valid phone number.";
  if (!v.company.trim()) return "Please add your company name.";
  return "";
}
