import { Candidate, candidates as rawCandidates, roles, cities } from "@/data";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";

export interface EnrichedCandidate extends Candidate {
  fullName: string;
  initials: string;
  spokeDate: string;
  schoolText: string;
  leavingReason: string;
  officePref: string;
  firmNameSample: string;
  schoolNameSample: string;
}

export interface ParsedSeat {
  role: string | null;
  city: string | null;
  years: "any" | "1-3" | "3-6" | "6+";
  mode: "any" | "on-site" | "hybrid" | "remote";
  pay: number | null;
  must?: string[];
}

export const TERMS_DATA = {
  fee: "On hire",
  feeLong: "One fee, only if you hire",
  guarantee: "90 days",
  payment: "Net 15 days from start",
  excl: "Non-exclusive",
};

// Known sample details for candidate identities
const CANDIDATE_METADATA: Record<
  string,
  {
    name: string;
    initials: string;
    spoke: string;
    school: string;
    leaving: string;
    office: string;
    firmSample: string;
    schoolSample: string;
  }
> = {
  "EP-TX-0412": {
    name: "Jordan Ellis",
    initials: "JE",
    spoke: "12 Nov",
    school: "Texas law school, J.D. 2021",
    leaving: "Wants a firm where she can build a practice; current boutique has no path to partner.",
    office: "4 days in office is fine; hybrid acceptable",
    firmSample: "Ellis, Morgan & Vance LLP",
    schoolSample: "University of Houston Law Center",
  },
  "EP-TX-0476": {
    name: "Sam Ortega",
    initials: "SO",
    spoke: "10 Nov",
    school: "Texas law school, J.D. 2022",
    leaving: "Lengthy commute across Houston; seeks firm in West Houston, Katy, or hybrid schedule.",
    office: "On-site or hybrid (3 days)",
    firmSample: "Ortega & Sterling Legal Group",
    schoolSample: "South Texas College of Law",
  },
  "EP-TX-0451": {
    name: "Riley Chen",
    initials: "RC",
    spoke: "7 Nov",
    school: "Texas law school, J.D. 2016; LL.M. Taxation",
    leaving: "Seeks clear equity partner track with direct origination credit for high-net-worth clients.",
    office: "Hybrid, 3 days in office",
    firmSample: "Chen, Bradford & Sterling LLP",
    schoolSample: "UT Austin School of Law",
  },
  "EP-TX-0503": {
    name: "Morgan Hale",
    initials: "MH",
    spoke: "13 Nov",
    school: "Texas law school, J.D. 2020",
    leaving: "Relocating from Austin to Houston for family; available for immediate start in January.",
    office: "On-site or hybrid from start",
    firmSample: "Hale & Montgomery Partners",
    schoolSample: "SMU Dedman School of Law",
  },
  "EP-TX-0467": {
    name: "Avery Brooks",
    initials: "AB",
    spoke: "14 Nov",
    school: "Texas law school, J.D. 2024",
    leaving: "Firm is consolidating operations and closing its regional office; available immediately.",
    office: "On-site preferred",
    firmSample: "Brooks & Holloway Attorneys",
    schoolSample: "Baylor University School of Law",
  },
  "EP-TX-0388": {
    name: "Elena Ramos",
    initials: "ER",
    spoke: "15 Nov",
    school: "Texas law school, J.D. 2023",
    leaving: "Seeking dedicated probate and trust litigation group with courtroom exposure.",
    office: "Hybrid or on-site",
    firmSample: "Ramos Law & Associates",
    schoolSample: "South Texas College of Law",
  },
  "PI-TX-0158": {
    name: "Casey Ward",
    initials: "CW",
    spoke: "11 Nov",
    school: "Texas law school, J.D. 2022",
    leaving: "Current firm caps second-chair trial opportunities; ready to handle heavy jury trials.",
    office: "On-site",
    firmSample: "Ward, Keller & Vance Trial Lawyers",
    schoolSample: "Texas A&M University School of Law",
  },
  "PL-TX-0611": {
    name: "Taylor Reed",
    initials: "TR",
    spoke: "12 Nov",
    school: "Certified Paralegal Certificate, NALA",
    leaving: "Wants hybrid flexibility and higher volume trust administration responsibilities.",
    office: "Hybrid preferred (2–3 days)",
    firmSample: "Reed & Mitchell Legal Services",
    schoolSample: "Houston Community College Paralegal Studies",
  },
};

// Generic fallback enrichment
export function enrichCandidate(c: Candidate): EnrichedCandidate {
  const meta = CANDIDATE_METADATA[c.id] || {
    name: "Alex Sterling",
    initials: c.id.slice(0, 2),
    spoke: "14 Nov",
    school: "Texas law school, J.D.",
    leaving: "Seeking career progression, collegiate culture, and compensation commensurate with performance.",
    office: c.modes.includes("hybrid") ? "Hybrid or on-site" : "On-site",
    firmSample: "Sterling & Associates LLP",
    schoolSample: "University of Houston Law Center",
  };

  return {
    ...c,
    fullName: meta.name,
    initials: meta.initials,
    spokeDate: meta.spoke,
    schoolText: meta.school,
    leavingReason: meta.leaving,
    officePref: meta.office,
    firmNameSample: meta.firmSample,
    schoolNameSample: meta.schoolSample,
  };
}

export const allEnrichedCandidates: EnrichedCandidate[] = rawCandidates.map(enrichCandidate);

// Natural Language Parser
export function parseSeatInput(text: string): ParsedSeat {
  const seat: ParsedSeat = {
    role: null,
    city: null,
    years: "any",
    mode: "any",
    pay: null,
  };

  const lower = text.toLowerCase();

  // Role detection
  if (/paralegal|legal assistant/i.test(lower)) {
    seat.role = /litigat|trial|discovery/i.test(lower) ? "litigation-paralegal" : "estate-planning-paralegal";
  } else if (/real estate|condo|property/i.test(lower)) {
    // Checked before "estate" so "real estate attorney" is not read as estate planning
    seat.role = "real-estate-attorney";
  } else if (/estate|trust|probate|wills?\b/i.test(lower)) {
    seat.role = "estate-planning-attorney";
  } else if (/personal injury|\bp\.?i\.?\b|plaintiff/i.test(lower)) {
    seat.role = "personal-injury-attorney";
  } else if (/litigat|trial/i.test(lower)) {
    seat.role = "litigation-attorney";
  } else {
    // Try matching any known role slug or name
    for (const r of roles) {
      if (lower.includes(r.name.toLowerCase()) || lower.includes(r.short.toLowerCase())) {
        seat.role = r.slug;
        break;
      }
    }
  }

  // City detection
  if (/houston|katy|sugar land|woodlands/i.test(lower)) {
    seat.city = "houston-tx";
  } else if (/dallas|fort worth|dfw|plano/i.test(lower)) {
    seat.city = "dallas-tx";
  } else if (/austin/i.test(lower)) {
    seat.city = "austin-tx";
  } else if (/san antonio/i.test(lower)) {
    seat.city = "san-antonio-tx";
  } else if (/remote|anywhere|texas|nationwide/i.test(lower)) {
    seat.city = "any";
  } else {
    for (const c of cities) {
      if (lower.includes(c.name.toLowerCase())) {
        seat.city = c.slug;
        break;
      }
    }
  }

  // Experience detection
  const rangeMatch = lower.match(/(\d{1,2})\s*(?:-|–|to)\s*(\d{1,2})\s*\+?\s*(?:years|yrs|yr)/i);
  let avgYears: number | null = null;
  if (rangeMatch) {
    avgYears = (Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2;
  } else {
    const singleMatch = lower.match(/(\d{1,2})\s*\+?\s*(?:years|yrs|yr)/i);
    if (singleMatch) avgYears = Number(singleMatch[1]);
  }
  if (avgYears !== null) {
    seat.years = avgYears < 3 ? "1-3" : avgYears <= 6 ? "3-6" : "6+";
  }

  // Mode detection
  if (/hybrid/i.test(lower)) {
    seat.mode = "hybrid";
  } else if (/on-?site|in office|in-office/i.test(lower)) {
    seat.mode = "on-site";
  } else if (/remote/i.test(lower)) {
    seat.mode = "remote";
  }

  // Pay detection: e.g. "$145k", "$145,000", "145k"
  const payMatch =
    lower.match(/\$\s*(\d{2,3})(?:,\d{3}|k)?/i) || lower.match(/(\d{2,3})\s*k\b/i);
  if (payMatch) {
    seat.pay = Number(payMatch[1]);
  }

  return seat;
}

// ---------------------------------------------------------------------------------------------
// Filter bar state (the /find-candidates rail). Role and city hold the same values the forms use:
// a ROLE_OPTIONS title and a US_CITY_OPTIONS value. ParsedSeat above stays as it is: the homepage hero
// preview, /submit-job and the sample resume page still read its slugs.
// ---------------------------------------------------------------------------------------------
export type PayBandId = "any" | "lt75" | "75-100" | "100-150" | "150-200" | "200-300" | "300+";

export interface PayBand {
  id: PayBandId;
  label: string;
  /** Yearly base in thousands: inclusive floor and exclusive ceiling (null = open ended) */
  min: number | null;
  max: number | null;
}

export const PAY_BANDS: PayBand[] = [
  { id: "any", label: "Any pay", min: null, max: null },
  { id: "lt75", label: "Under $75k", min: null, max: 75 },
  { id: "75-100", label: "$75k–$100k", min: 75, max: 100 },
  { id: "100-150", label: "$100k–$150k", min: 100, max: 150 },
  { id: "150-200", label: "$150k–$200k", min: 150, max: 200 },
  { id: "200-300", label: "$200k–$300k", min: 200, max: 300 },
  { id: "300+", label: "$300k+", min: 300, max: null },
];

export function payBandFor(k: number | null): PayBandId {
  if (k === null || !Number.isFinite(k) || k <= 0) return "any";
  const hit = PAY_BANDS.find((b) => b.id !== "any" && (b.min === null || k >= b.min) && (b.max === null || k < b.max));
  return hit ? hit.id : "any";
}

export interface FilterSeat {
  /** A ROLE_OPTIONS value (job title), or null = any role */
  role: string | null;
  /** A US_CITY_OPTIONS value ("San Francisco, CA", "Remote (US)"), or null = any city */
  city: string | null;
  years: "any" | "1-3" | "3-6" | "6+";
  pay: PayBandId;
  mode: "any" | "on-site" | "hybrid" | "remote";
}

export const EMPTY_FILTER_SEAT: FilterSeat = { role: null, city: null, years: "any", pay: "any", mode: "any" };

/** The "Other ..." catch-alls of the role list, said in plain words for the search query */
const CATCH_ALL_WORDS: Record<string, string> = {
  "Other legal role": "legal professional",
  "Other finance role": "finance professional",
  "Other leadership role": "senior leader",
};
const REMOTE_CITY = "Remote (US)";

/** Plain-English query built from the filter bar (sent to the API's /search). */
export function composeFilterQuery(seat: FilterSeat): string {
  let q = seat.role ? CATCH_ALL_WORDS[seat.role] || seat.role : "attorney or paralegal";
  if (seat.city && seat.city !== REMOTE_CITY) q += ` in ${seat.city}`;
  if (seat.years !== "any") q += `, ${seat.years} years of experience`;
  if (seat.mode === "on-site" || seat.mode === "hybrid") q += `, ${seat.mode}`;
  else if (seat.mode === "remote" || seat.city === REMOTE_CITY) q += ", remote";
  const band = PAY_BANDS.find((b) => b.id === seat.pay);
  if (band && band.id !== "any") q += `, ${band.id === "lt75" ? "under $75k" : band.label} base salary`;
  return q;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (phrase: string) => new RegExp(`(?<![a-z0-9])${esc(phrase)}(?![a-z0-9])`, "i");

const CATCH_ALL_TITLES = new Set(Object.keys(CATCH_ALL_WORDS));
const ROLE_TITLES = ROLE_OPTIONS.map((o) => o.value).filter((v) => !CATCH_ALL_TITLES.has(v));
const ROLE_MATCHERS = [...ROLE_TITLES].sort((a, b) => b.length - a.length).map((t) => ({ title: t, re: wordRe(t) }));
const attorneyPractices = ROLE_TITLES.filter((t) => / Attorney$/.test(t)).map((t) => t.replace(/ Attorney$/, ""));
const paralegalPractices = ROLE_TITLES.filter((t) => / Paralegal$/.test(t)).map((t) => t.replace(/ Paralegal$/, ""));
const byLength = (a: string, b: string) => b.length - a.length;
const ATTORNEY_PRACTICES = [...attorneyPractices].sort(byLength).map((p) => ({ p, re: wordRe(p) }));
const PARALEGAL_PRACTICES = [...paralegalPractices].sort(byLength).map((p) => ({ p, re: wordRe(p) }));

/**
 * Best ROLE_OPTIONS title for typed text. Order: (1) the longest title that appears in the text,
 * (2) paralegal / attorney with a practice area that has a title in the list, (3) a few loose phrases.
 * Returns null when nothing in the list fits (the filter stays on "Any role").
 */
export function matchRoleTitle(text: string): string | null {
  const t = text.toLowerCase();
  const exact = ROLE_MATCHERS.find((m) => m.re.test(t))?.title ?? null;
  // "probate paralegal" is a title of its own, but "paralegal ... probate team" only names the generic one: look for the practice
  if (exact && exact !== "Paralegal") return exact;
  if (/paralegal|legal assistant/.test(t)) {
    for (const m of PARALEGAL_PRACTICES) if (m.re.test(t)) return `${m.p} Paralegal`;
    if (/litigat|trial|discovery/.test(t)) return "Litigation Paralegal";
    if (/estate|trust|probate|wills?\b/.test(t)) return "Estate Planning Paralegal";
    return "Paralegal";
  }
  if (/attorney|lawyer|counsel|associate|litigator/.test(t)) {
    for (const m of ATTORNEY_PRACTICES) if (m.re.test(t)) return `${m.p} Attorney`;
    if (/personal injury|\bp\.?i\.?\b|plaintiff/.test(t)) return "Personal Injury Attorney";
    if (/real estate|condo|property/.test(t)) return "Real Estate Attorney";
    if (/estate|trust|probate|wills?\b/.test(t)) return "Estate Planning Attorney";
    if (/litigat|trial/.test(t)) return "Litigation Attorney";
  }
  return null;
}

// City list entries: "San Francisco, CA" -> name + state. Longest first, so "San Francisco" is tried before "Francisco",
// and ties keep the list's own order (largest city first, so "Columbus" is Columbus, OH).
const CITY_ENTRIES = US_CITY_OPTIONS.filter((o) => o.value !== REMOTE_CITY)
  .map((o, i) => {
    const [name, st] = o.value.split(", ");
    return { value: o.value, name, st, i };
  })
  .sort((a, b) => b.name.length - a.name.length || a.i - b.i)
  .map((c) => ({
    ...c,
    nameRe: new RegExp(`(?<![a-z0-9])${esc(c.name.toLowerCase())}(?![a-z0-9])`, "i"),
  }));
// Cities whose names are also everyday words: only read as a city after "in", "near", "around" or "at"
const AMBIGUOUS_CITY_NAMES = new Set(["normal", "surprise", "reading", "orange", "independence", "mesa", "lancaster", "jackson"]);

/**
 * The US_CITY_OPTIONS value named in typed text, or null. "City, ST" is tried first, then the city name, then
 * "Washington DC" / "DC". A state name alone ("New Jersey") never picks a city.
 */
export function matchCityValue(text: string): string | null {
  const t = text.toLowerCase();
  for (const c of CITY_ENTRIES) {
    // "City, ST" with a normal or missing space or comma
    if (new RegExp(`(?<![a-z0-9])${esc(c.name.toLowerCase())}[,\\s]+${c.st.toLowerCase()}(?![a-z0-9])`, "i").test(t)) return c.value;
  }
  if (/washington\s*,?\s*d\.?\s?c\b|(?<![a-z0-9])d\.?c\.?(?![a-z0-9])/i.test(t) && US_CITY_OPTIONS.some((o) => o.value === "Washington, DC")) {
    return "Washington, DC";
  }
  for (const c of CITY_ENTRIES) {
    if (!c.nameRe.test(t)) continue;
    if (AMBIGUOUS_CITY_NAMES.has(c.name.toLowerCase()) && !new RegExp(`\\b(?:in|near|around|at)\\s+${esc(c.name.toLowerCase())}\\b`).test(t)) continue;
    return c.value;
  }
  return null;
}

/** Reads typed text ("Chief financial officer in Boston, 15+ years, up to $160k, hybrid") into the filter bar. */
export function parseFilterSeat(text: string): FilterSeat {
  const old = parseSeatInput(text);
  return {
    role: matchRoleTitle(text),
    city: matchCityValue(text),
    years: old.years,
    mode: old.mode,
    pay: payBandFor(old.pay),
  };
}

// Matching logic with fit evaluations
export interface CandidateMatchResult {
  candidate: EnrichedCandidate;
  notes: string[];
  warn: boolean;
}

export function matchEnrichedCandidates(seat: ParsedSeat): CandidateMatchResult[] {
  return allEnrichedCandidates
    .filter((c) => {
      // Role match
      if (seat.role && c.role !== seat.role) {
        // Also permit general litigation fallback
        // Litigation attorney searches also include commercial litigation attorneys (not paralegals)
        const bothLitigationAttorneys =
          seat.role.includes("litigation") &&
          c.role.includes("litigation") &&
          seat.role.endsWith("-attorney") &&
          c.role.endsWith("-attorney");
        if (!bothLitigationAttorneys) {
          return false;
        }
      }
      // City match
      if (seat.city && seat.city !== "any") {
        const matchesCity = c.city === seat.city || c.relocate.includes(seat.city);
        if (!matchesCity) return false;
      }
      return true;
    })
    .map((c) => {
      const notes: string[] = [];
      let warn = false;

      // Experience check
      if (seat.years !== "any") {
        if (seat.years === "1-3") {
          if (c.years <= 3) notes.push(`${c.years} yrs, matches your range`);
          else {
            notes.push(`${c.years} yrs, senior for target`);
            warn = true;
          }
        } else if (seat.years === "3-6") {
          if (c.years >= 3 && c.years <= 6) notes.push(`${c.years} yrs, exact match`);
          else {
            notes.push(`${c.years} yrs, outside 3–6 yr target`);
            warn = true;
          }
        } else if (seat.years === "6+") {
          if (c.years >= 6) notes.push(`${c.years} yrs, meets senior target`);
          else {
            notes.push(`${c.years} yrs, junior for 6+ yr target`);
            warn = true;
          }
        }
      }

      // Pay check
      if (seat.pay) {
        if (c.pay[0] <= seat.pay) {
          notes.push(`Asks $${c.pay[0]}k–$${c.pay[1]}k, within your $${seat.pay}k cap`);
        } else {
          notes.push(`Asks $${c.pay[0]}k+, above your $${seat.pay}k budget`);
          warn = true;
        }
      }

      // Mode check
      if (seat.mode !== "any" && seat.mode !== "remote") {
        if (c.modes.includes(seat.mode as "on-site" | "hybrid")) {
          notes.push(`Prefers ${c.modes.join(" / ")}`);
        } else {
          notes.push(`Open only to ${c.modes.join(" / ")}`);
          warn = true;
        }
      }

      return { candidate: c, notes, warn };
    })
    .sort((a, b) => Number(a.warn) - Number(b.warn));
}

/**
 * Find-candidates results: every filter that is set narrows the list; filters left on
 * "any" are ignored, so no filters = everyone and one filter = just that filter.
 * (matchEnrichedCandidates stays soft for the other pages that rank by fit.)
 */
export function filterEnrichedCandidates(seat: ParsedSeat): CandidateMatchResult[] {
  return matchEnrichedCandidates(seat)
    .filter(({ candidate: c }) => {
      if (seat.years === "1-3" && c.years > 3) return false;
      if (seat.years === "3-6" && (c.years < 3 || c.years > 6)) return false;
      if (seat.years === "6+" && c.years < 6) return false;
      if (seat.pay && c.pay[0] > seat.pay) return false;
      if ((seat.mode === "on-site" || seat.mode === "hybrid") && !c.modes.includes(seat.mode)) return false;
      return true;
    })
    .map((r) => ({ ...r, notes: [], warn: false }));
}

// Q&A simulated answer patterns
export const RECRUITER_QA_PATTERNS: Array<[RegExp, string]> = [
  [
    /firm|where|who|boutique|background/i,
    "The candidate is currently practicing at a high-reputation Texas boutique firm with an active docket. I can share the unredacted firm name the moment you both agree to interview.",
  ],
  [
    /pay|salary|base|bonus|money|\$|\d+\s?k\b/i,
    "Their base floor is confirmed. A discretionary origination bonus or clear performance tier would get them very excited to make a move.",
  ],
  [
    /office|remote|hybrid|days|schedule/i,
    "3 to 4 days in the office is completely fine. They are local to the metro area and have an easy commute.",
  ],
  [
    /bar|licen|disciplin|standing/i,
    "State Bar of Texas admitted, active and in good standing with zero grievance history. I personally verified their bar record.",
  ],
  [
    /notice|start|when|available/i,
    "Standard 2 to 4 weeks' notice. They have prepared their case transition files and can begin shortly after an offer.",
  ],
];

// Helper to generate upcoming interview dates
export function generateSlotDates(): string[] {
  const slots: string[] = [];
  const base = new Date();
  base.setDate(base.getDate() + 1);

  let addedDays = 0;
  while (addedDays < 3) {
    const day = base.getDay();
    if (day !== 0 && day !== 6) {
      // Mon-Fri
      const dateStr = base.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
      slots.push(`${dateStr}, 10:00 AM CT`);
      slots.push(`${dateStr}, 1:30 PM CT`);
      slots.push(`${dateStr}, 4:00 PM CT`);
      addedDays++;
    }
    base.setDate(base.getDate() + 1);
  }
  return slots;
}

