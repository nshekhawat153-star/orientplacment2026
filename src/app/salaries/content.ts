import type { Faq, GuideMeta, LinkItem } from "@/components/guide/types";
import { SITE } from "@/components/guide/types";

export const meta: GuideMeta = {
  title: "Attorney & Paralegal Salary Guide | Orion Placement",
  description: "Check attorney and paralegal pay by role, city and years of experience. Enter your details and see pay bands from Orion placement data, free.",
  path: "/salaries",
  ogImage: {
    file: `${SITE}/images/resources/tool-salary-guides.jpg`,
    width: 1000,
    height: 563,
    alt: "A stack of hardcover books beside an open notebook and pen on a dark desk",
  },
};

export const hero = {
  h1: "Attorney and paralegal salary guide",
  lead: "Tell us the role, the city and the experience level, and we'll show you the pay band. It's free, and it works whether you're setting an offer or checking your own pay.",
};

export const BLS_OEWS = "https://www.bls.gov/oes/";
export const BLS_OOH_PARALEGALS = "https://www.bls.gov/ooh/legal/paralegals-and-legal-assistants.htm";

export const earnAttorney = [
  `Pay depends on practice area, city, years of experience and firm size. The [U.S. Bureau of Labor Statistics](${BLS_OEWS}) reports a national median of $159,670 a year for lawyers (OEWS, May 2025).`,
  "That figure covers all lawyers and leaves out bonuses. Our bands are city-level and show three experience levels, so they're more useful for setting an offer.",
];

export const earnParalegal = [
  `The BLS [Occupational Outlook Handbook](${BLS_OOH_PARALEGALS}) lists median pay of $62,890 a year for paralegals and legal assistants combined (2025).`,
  "Paralegals and legal assistants vary by city and practice area. Our bands cover estate planning and litigation paralegals and legal assistants in Houston.",
];

export const changes = [
  "**Practice area.** Litigation, estate planning and real estate work are priced differently.",
  "**City.** The same role pays differently from one market to the next.",
  "**Years of experience.** Our bands show three levels so you can match the person, not just the title.",
  "**Firm size.** Small, mid-size and large firms structure pay in different ways.",
  "**On-site or hybrid.** Where and how someone works can move an offer.",
  "**Bonus and billing expectations.** A higher base can come with higher billing targets, so look at both.",
];

export const howWeBuild = [
  "Our bands come from Orion placement data and market records we've verified, last updated October 2026. They show base pay, not bonuses. We refresh them as we place more candidates.",
];

export const faqs: Faq[] = [
  {
    q: "What is a fair salary for an attorney?",
    a: "It depends on practice area, city and experience. Use the tool above to see a pay band for your role, city and years of experience. For context, the U.S. Bureau of Labor Statistics reports a national median of $159,670 a year for all lawyers (OEWS, May 2025).",
  },
  { q: "Do the bands include bonuses?", a: "No. The bands show base pay only. Bonuses and equity are separate." },
  {
    q: "Where do your numbers come from?",
    a: "Our bands come from Orion placement data and market records we've verified, last updated October 2026. The national figures we quote come from the U.S. Bureau of Labor Statistics.",
  },
  {
    q: "How is a paralegal's pay different from a legal assistant's?",
    a: "Their duties and pay often differ, so write the job description around the actual work. Our hiring kit has a starting point for each.",
  },
  {
    q: "Can I use this to set an offer?",
    a: "Yes, as a starting point. Add your own local market knowledge, and consider a legal recruiter for hard-to-fill roles.",
  },
];

export const hiringOrHunting = [
  "**Hiring?** Build a job description and interview questions with the [hiring kit](/hiring-kit), or [request candidates](/find-candidates) and we'll do the legwork.",
  "**Job hunting?** Compare your own pay with [Salary Check](/salary-check), or browse [open jobs](/jobs).",
];

export const related: LinkItem[] = [
  { label: "Hiring kit", href: "/hiring-kit" },
  { label: "Salary check", href: "/salary-check" },
  { label: "Best firms to work for", href: "/best-law-firms" },
  { label: "Where to post a job", href: "/where-to-post-a-job" },
  { label: "Where to hire from", href: "/where-to-hire-from" },
];

export const sourcesLine = `Sources: [BLS Occupational Employment and Wage Statistics](${BLS_OEWS}) and the [BLS Occupational Outlook Handbook, paralegals and legal assistants](${BLS_OOH_PARALEGALS}). Orion bands: Orion placement data and verified market records, October 2026.`;
