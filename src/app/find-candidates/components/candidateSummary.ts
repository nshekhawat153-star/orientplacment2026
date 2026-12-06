import type { Teaser } from "@/lib/orion-api";

/** The few fields the gate/terms/profile screens need. Sample candidates and API teasers both satisfy it. */
export interface CandidateSummary {
  id: string;
  headline: string;
  years: number | null;
  /** Expected base pay band in thousands, or null when unknown */
  pay: [number, number] | null;
  area: string;
  modes?: string[];
  location?: string;
  /** Degrees as display labels, e.g. J.D., Bachelor's */
  degrees?: string[];
}

const DEGREE_LABELS: Record<string, string> = {
  jd: "J.D.",
  llm: "LL.M.",
  bachelors: "Bachelor's",
  masters: "Master's",
  associates: "Associate's",
  doctorate: "Doctorate",
  mba: "MBA",
  certificate: "Certificate",
};
export const degreeLabel = (d: string) => DEGREE_LABELS[d.trim().toLowerCase()] || d.trim();

/** Average of a pay band given in thousands, rounded to the nearest $1k: [115,130] -> "$123k" */
export function avgPayLabel(pay: [number, number] | null | undefined): string | null {
  if (!pay) return null;
  return `$${Math.round((pay[0] + pay[1]) / 2)}k`;
}

const STATE_NAMES: Record<string, string> = Object.fromEntries(
  "AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming,PR Puerto Rico"
    .split(",")
    .map((x) => [x.slice(0, 2), x.slice(3)]),
);
/** "TX" -> "Texas". Anything that is not a two-letter US code is returned unchanged. */
export const stateName = (s: string): string => STATE_NAMES[s.trim().toUpperCase()] || s.trim();

export function formatLocation(loc: { city?: string | null; state?: string | null } | null | undefined): string {
  const city = loc?.city?.trim();
  const state = loc?.state?.trim();
  if (city && state) return `${city}, ${state}`;
  return state || city || "United States";
}

export function teaserToSummary(t: Teaser): CandidateSummary {
  const place = formatLocation(t.location);
  const s = t.salary;
  const pay: [number, number] | null =
    s && typeof s.min === "number" && typeof s.max === "number" && Number.isFinite(s.min) && Number.isFinite(s.max) && s.max > 0
      ? [Math.round(s.min / 1000), Math.round(s.max / 1000)]
      : null;
  return {
    id: t.teaser_id,
    headline: t.headline || "Candidate",
    years: typeof t.years_experience === "number" && Number.isFinite(t.years_experience) ? t.years_experience : null,
    pay,
    area: place,
    location: place,
    degrees: (Array.isArray(t.degrees) ? t.degrees : []).filter((x): x is string => typeof x === "string" && x.trim().length > 0).map(degreeLabel),
  };
}
