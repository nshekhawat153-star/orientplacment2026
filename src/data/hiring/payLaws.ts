// Pay-range-in-posting rules. A row is here only if the government page or statute was read on 2026-12-15 and shows the rule and who it covers.
// Left out (see Dev Handoff): California, Massachusetts, Hawaii, Vermont, NYC, DC, Connecticut, Virginia, Maine, Delaware, Cleveland, Jersey City, Colorado threshold detail.
// Not legal advice. "From" is the date on the official page, or "In effect" when the page gives none.
import type { PayLaw } from "./types";

export const PAY_LAW_LINE = "Rules change. Check the official page before you post.";
const CHECKED = "2026-12-15";

export const PAY_LAWS: PayLaw[] = [
  {
    place: "Colorado",
    rule: "Pay and benefits go in every job posting, internal and public.",
    from: "In effect",
    whoItCovers: "Employers covered by the Equal Pay for Equal Work Act",
    source: "https://cdle.colorado.gov/dlss/labor-laws-by-topic/equal-pay-for-equal-work-act",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "Illinois",
    rule: "Pay scale and benefits go in every posting for work done at least partly in Illinois.",
    from: "January 1, 2025",
    whoItCovers: "Employers with 15 or more employees",
    source: "https://labor.illinois.gov/laws-rules/conmed/equal-pay-act-salary-transparency.html",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "Maryland",
    rule: "A pay range and benefits go in postings for work done at least partly in Maryland.",
    from: "October 1, 2024",
    whoItCovers: "Postings for work in Maryland, including remote work aimed at Maryland workers",
    source: "https://labor.maryland.gov/labor/wages/esswagerangefaq.shtml",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "Minnesota",
    rule: "The starting salary range and a general description of benefits go in every posting.",
    from: "In effect",
    whoItCovers: "Employers with 30 or more employees at one or more Minnesota sites",
    source: "https://www.revisor.mn.gov/statutes/cite/181.173",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "New Jersey",
    rule: "The hourly wage or salary (or a range) and a description of benefits go in postings.",
    from: "June 1, 2025",
    whoItCovers: "Employers with 10 or more employees over 20 weeks who do business or take applications in New Jersey",
    source: "https://www.nj.gov/labor/myworkrights/wages/pay-transparency/",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "New York State",
    rule: "A compensation range (minimum and maximum) goes in postings for jobs, promotions and transfers.",
    from: "In effect",
    whoItCovers: "Employers with 4 or more employees",
    source: "https://dol.ny.gov/pay-transparency",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
  {
    place: "Washington",
    rule: "The wage scale or salary range, benefits and other compensation go on the posting.",
    from: "In effect",
    whoItCovers: "Employers with 15 or more employees",
    source: "https://www.lni.wa.gov/workers-rights/wages/equal-pay-opportunities-act/",
    checked: CHECKED,
    evidence: "VERIFIED",
  },
];

/** 2-letter state -> the row names that apply to it. */
const STATE_TO_PLACE: Record<string, string> = { CO: "Colorado", IL: "Illinois", MD: "Maryland", MN: "Minnesota", NJ: "New Jersey", NY: "New York State", WA: "Washington" };

export function payLawFor(state: string | null): PayLaw | null {
  if (!state) return null;
  const place = STATE_TO_PLACE[state];
  return PAY_LAWS.find((p) => p.place === place) ?? null;
}
