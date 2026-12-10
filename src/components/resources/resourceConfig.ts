/**
 * The free resources, each delivered by email (see src/lib/resource-email.ts).
 * One entry per resource: the copy for its own page, its card on /resources and its request popup.
 * Facts follow CLAUDE.md: verified only, no fee percentage, no phone numbers.
 */
export type ResourceId = "salary" | "kit" | "post" | "hire" | "firms";

export type Resource = {
  id: ResourceId;
  href: string;
  audience: "employer" | "candidate" | "both";
  /** Card and popup title */
  title: string;
  /** One line on the card */
  card: string;
  /** Page H1, then its italic accent (homepage heading style) */
  h1: string;
  accent: string;
  /** Page and popup lead: what to tell us, what we send */
  lead: string;
  /** What arrives in the inbox (three short lines) */
  gets: string[];
  submit: string;
  img: { src: string; alt: string; w: number; h: number };
};

export const RESOURCES: Record<ResourceId, Resource> = {
  salary: {
    id: "salary",
    href: "/salaries",
    audience: "both",
    title: "Salary guide",
    card: "Attorney and paralegal pay by role, city and years of experience.",
    h1: "Attorney and paralegal",
    accent: "salary guide.",
    lead: "Tell us the role, the city and the experience level. We'll email you the pay band, whether you're setting an offer or checking your own pay.",
    gets: [
      "The base pay range for 1–3, 4–7 and 8+ years",
      "The median and the typical experience for the role",
      "From our placement data, updated October 2026",
    ],
    submit: "Email me the pay band",
    img: { src: "/images/resources/tool-salary-guides.jpg", alt: "A stack of hardcover books beside an open notebook and pen on a dark desk", w: 1000, h: 563 },
  },
  kit: {
    id: "kit",
    href: "/hiring-kit",
    audience: "employer",
    title: "Hiring kit",
    card: "A job description, interview questions, a scorecard and an offer outline.",
    h1: "A hiring kit,",
    accent: "ready to edit.",
    lead: "Choose the role and we'll email you a kit you can edit and use today.",
    gets: [
      "A job description written for the role",
      "Interview questions and a weighted scorecard",
      "An offer outline to adapt for your firm",
    ],
    submit: "Email me the hiring kit",
    img: { src: "/images/resources/tool-hiring-kits.jpg", alt: "Pages of open books laid out side by side in a grid", w: 1000, h: 667 },
  },
  post: {
    id: "post",
    href: "/where-to-post-a-job",
    audience: "employer",
    title: "Where to post a job",
    card: "The legal job boards that fit your open position, with published prices.",
    h1: "Where to post",
    accent: "your legal job.",
    lead: "Tell us who you're hiring and we'll email you the job boards worth paying for, and the free ones too.",
    gets: [
      "The boards that fit attorney, new-lawyer or paralegal hiring",
      "Published prices where the board shares them",
      "Five tips for a posting people answer",
    ],
    submit: "Email me the job boards",
    img: { src: "/images/resources/tool-where-to-post.jpg", alt: "An empty office hallway lined with glass-panel walls and pendant lamps", w: 1000, h: 668 },
  },
  hire: {
    id: "hire",
    href: "/where-to-hire-from",
    audience: "employer",
    title: "Where to hire from",
    card: "Law schools, bar groups, paralegal programs and lateral sources worth knowing.",
    h1: "Where to find",
    accent: "attorneys and paralegals.",
    lead: "Tell us who you're hiring and we'll email you the sources worth your time, and how to reach each one.",
    gets: [
      "Where to start for your role, and what to try next",
      "How to reach each source, step by step",
      "Checked against each organization's own pages",
    ],
    submit: "Email me the sources",
    img: { src: "/images/resources/tool-where-to-hire.jpg", alt: "A long library hall with marble busts beside shelves of old books", w: 1000, h: 667 },
  },
  firms: {
    id: "firms",
    href: "/best-law-firms",
    audience: "candidate",
    title: "Best firms to work for",
    card: "A confidential list of firms that fit your practice area and city.",
    h1: "The best law firms",
    accent: "to work for.",
    lead: "Tell us what you practice and where. Our team will email you a list of firms that fit, confidentially and free.",
    gets: [
      "Firms we work with that match your practice and city",
      "Questions to ask in your interviews, sent right away",
      "Confidential: no firm sees your name until you say yes",
    ],
    submit: "Send me the list",
    img: { src: "/images/resources/job-seekers-courthouse.jpg", alt: "A tall stone courthouse-style building rising above a city street at dusk", w: 900, h: 1200 },
  },
};

export const EMPLOYER_RESOURCES: ResourceId[] = ["salary", "kit", "post", "hire"];
