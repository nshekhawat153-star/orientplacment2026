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
}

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
  };
}
