// Homepage "Industries we serve" cards. Kept out of the component so the copy can be edited in one place.
// Wording uses only terms already on the site (see docs/voice-and-terms-guide.md): no statistics, no client
// names and no results claims, especially for finance and executive searches.
export interface HomeIndustryCard {
  /** Matches /industries/<slug> */
  slug: "legal" | "executives" | "finance";
  image: string;
  /** What we help with, one line */
  summary: string;
  /** Roles and keywords, shown as three small tags */
  keywords: [string, string, string];
}

export const HOME_INDUSTRY_CARDS: HomeIndustryCard[] = [
  {
    slug: "legal",
    image: "/images/resources/job-seekers-courthouse.jpg",
    summary: "Attorneys and paralegals for law firms, from one open position to several.",
    keywords: ["Associate attorneys", "In-house counsel", "Paralegals"],
  },
  {
    slug: "executives",
    image: "/images/hero-executive-boardroom.jpg",
    summary: "Help with senior leadership hires, with you in control and us non-exclusive.",
    keywords: ["Senior leadership", "Executive search", "Firms and companies"],
  },
  {
    slug: "finance",
    image: "/images/industries/finance.jpg",
    summary: "Finance and accounting professionals for the teams that need them.",
    keywords: ["Finance", "Accounting", "Finance teams"],
  },
];
