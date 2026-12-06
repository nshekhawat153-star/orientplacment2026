// Homepage "Industries we serve" cards. Kept out of the component so the copy can be edited in one place.
// Wording uses only terms already on the site (see docs/voice-and-terms-guide.md): no statistics, no client
// names and no results claims, especially for finance and executive searches.
export interface HomeIndustryCard {
  /** Matches /industries/<slug> */
  slug: "legal" | "executives" | "finance";
  image: string;
  /** Short warm line for the selector on the left */
  blurb: string;
  /** What we help with, for the card on the right */
  summary: string;
  /** Roles and keywords, shown as three small tags */
  keywords: [string, string, string];
}

export const HOME_INDUSTRY_CARDS: HomeIndustryCard[] = [
  {
    slug: "legal",
    image: "/images/resources/job-seekers-courthouse.jpg",
    blurb: "Attorneys, of counsel and paralegals",
    summary: "Your attorneys are busy with clients, and an open position adds to everyone's caseload. Tell us the practice area and the pay, and we'll send redacted resumes of people worth meeting.",
    keywords: ["Associate attorneys", "Of counsel", "Paralegals"],
  },
  {
    slug: "executives",
    image: "/images/hero-executive-boardroom.jpg",
    blurb: "Confidential senior leadership searches",
    summary: "A leadership hire shapes the whole company, and you may not want the search to be public. We keep it confidential, we're non-exclusive, and you stay in control of every conversation.",
    keywords: ["Senior leadership", "Executive search", "Firms and companies"],
  },
  {
    slug: "finance",
    image: "/images/industries/finance.jpg",
    blurb: "Accounting and finance professionals",
    summary: "Month-end and audit season don't wait for an empty seat. Tell us about the role and your team, and we'll send accounting and finance candidates worth meeting.",
    keywords: ["Accounting professionals", "Finance professionals", "Finance teams"],
  },
];
