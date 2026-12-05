// Industry pages content. Copy uses only terms already on the site (see docs/voice-and-terms-guide.md).
// No statistics, no client names, no results claims for finance or executive searches.
export interface Industry {
  slug: "legal" | "finance" | "executives";
  name: string;
  /** Page <title> (<= 60 chars) */
  title: string;
  /** Meta description (<= 155 chars) */
  description: string;
  /** false = noindex (copy awaiting owner approval) */
  indexable: boolean;
  eyebrow: string;
  h1: string;
  h1Accent: string;
  lead: string;
  trustItems: string[];
  whoKicker: string;
  whoTitle: string;
  whoLead: string;
  who: Array<{ title: string; text: string }>;
  steps: Array<{ t: string; d: string }>;
  faq: Array<{ q: string; a: string }>;
  /** Legal only: extra links into the existing candidate database and employer page */
  legalLinks?: boolean;
}

const STEPS: Industry["steps"] = [
  {
    t: "Share your open position",
    d: "Paste your posting or tell us about the open position. It takes a few minutes and there are no upfront fees.",
  },
  {
    t: "See a redacted resume first",
    d: "We send candidate submissions as a redacted resume (also called a blind resume). Seeing one commits you to nothing.",
  },
  {
    t: "Sign, then meet the candidate",
    d: "Justin, the owner, sends our fee agreement. Once it is signed, we release details with the candidate’s approval and you set up interviews.",
  },
];

export const industries: Industry[] = [
  {
    slug: "legal",
    name: "Legal",
    title: "Legal Recruiting for Law Firms | Orion Placement",
    description:
      "Legal recruiters for attorneys and paralegals. Contingency basis, no upfront fees, and you only pay if you hire. 90-day replacement guarantee.",
    indexable: true,
    eyebrow: "Legal recruiting",
    h1: "Legal recruiters for",
    h1Accent: "your law firm.",
    lead: "We help law firms hire attorneys and paralegals. We work on a contingency basis with no upfront fees, so you only pay if you hire our candidate and they start working for you.",
    trustItems: ["No upfront fees", "90-day replacement guarantee", "Non-exclusive"],
    whoKicker: "Who we help",
    whoTitle: "Law firms hiring",
    whoLead: "If you have an open position and would like a few good candidates to look at, we’d be glad to help.",
    who: [
      { title: "Attorneys", text: "Associate attorneys, of counsel and lateral moves across practice areas." },
      { title: "Paralegals and legal staff", text: "Paralegals, legal assistants and legal secretaries for your team." },
      { title: "Firms of any size", text: "Boutique firms and larger practices that want help with one open position or several." },
    ],
    steps: STEPS,
    faq: [
      {
        q: "How does the fee work?",
        a: "We work on a contingency basis with no upfront fees. You only pay if you hire our candidate and they start working for you. The fee is set out in our fee agreement.",
      },
      {
        q: "What if the hire doesn’t work out?",
        a: "Our 90-day replacement guarantee applies: if the hire leaves or is let go within 90 days of the start date, we search again and send replacements at no extra fee.",
      },
      {
        q: "Is it exclusive?",
        a: "No. Our fee agreement is non-exclusive, so your referrals and job posts carry on as usual.",
      },
    ],
    legalLinks: true,
  },
  {
    slug: "finance",
    name: "Finance",
    title: "Finance Recruiting | Orion Placement",
    description:
      "Recruiting help for finance and accounting hires. Contingency basis, no upfront fees, and you only pay if you hire our candidate.",
    indexable: false,
    eyebrow: "Finance recruiting",
    h1: "Recruiting for",
    h1Accent: "finance teams.",
    lead: "If you’re hiring finance or accounting professionals, tell us about your open position. We work on a contingency basis with no upfront fees, and you only pay if you hire.",
    trustItems: ["No upfront fees", "90-day replacement guarantee", "Non-exclusive"],
    whoKicker: "Who we help",
    whoTitle: "Teams hiring",
    whoLead: "Share your open position and we’ll tell you honestly whether we can help.",
    who: [
      { title: "Finance and accounting professionals", text: "Tell us about the role, the team and what you need, and we’ll take it from there." },
      { title: "Firms and finance teams", text: "Whether it is one open position or a few, we work with you on your terms." },
    ],
    steps: STEPS,
    faq: [
      {
        q: "How does the fee work?",
        a: "We work on a contingency basis with no upfront fees. You only pay if you hire our candidate and they start working for you.",
      },
      {
        q: "Is there a replacement guarantee?",
        a: "Yes. Our 90-day replacement guarantee applies: if the hire leaves or is let go within 90 days of the start date, we search again at no extra fee.",
      },
      {
        q: "Is it exclusive?",
        a: "No. Our fee agreement is non-exclusive.",
      },
    ],
  },
  {
    slug: "executives",
    name: "Executives",
    title: "Executive Search | Orion Placement",
    description:
      "Help with senior leadership hires. Contingency basis, no upfront fees, and you only pay if you hire our candidate. Non-exclusive.",
    indexable: false,
    eyebrow: "Executive search",
    h1: "Help with",
    h1Accent: "senior leadership hires.",
    lead: "Hiring for a senior leadership role is a big decision, and we’d be glad to help. We work on a contingency basis with no upfront fees, and you only pay if you hire.",
    trustItems: ["No upfront fees", "90-day replacement guarantee", "Non-exclusive"],
    whoKicker: "Who we help",
    whoTitle: "Organizations hiring",
    whoLead: "Tell us about the position and what matters most. Confidentiality matters to candidates and to you, and we treat it that way.",
    who: [
      { title: "Senior leadership positions", text: "Share what the position needs and we’ll talk through how we can help." },
      { title: "Firms and companies", text: "Whether it is one open position or several, you stay in control and we stay non-exclusive." },
    ],
    steps: STEPS,
    faq: [
      {
        q: "How does the fee work?",
        a: "We work on a contingency basis with no upfront fees. You only pay if you hire our candidate and they start working for you.",
      },
      {
        q: "Is there a replacement guarantee?",
        a: "Yes. Our 90-day replacement guarantee applies: if the hire leaves or is let go within 90 days of the start date, we search again at no extra fee.",
      },
      {
        q: "Is it exclusive?",
        a: "No. Our fee agreement is non-exclusive.",
      },
    ],
  },
];

export function findIndustry(slug: string): Industry | undefined {
  return industries.find((i) => i.slug === slug);
}
