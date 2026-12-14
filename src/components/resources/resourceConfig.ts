/**
 * The resource library behind /resources.
 *
 * HOW TO ADD A RESOURCE: add ONE entry to the LIBRARY list at the bottom of this file. The hub (cards, filters, featured slot) renders from it.
 *  - Link resource (a tool or page, no email): { delivery: "link", id, hub, title, card, href, cta, type, industries, icon }. Nothing else to wire.
 *  - Email resource: add it to RESOURCES (its page copy, card and popup copy), widen ResourceId, then wire its popup fields in
 *    ResourceRequestForm.tsx and its email in src/lib/resource-email.ts, then add it to LIBRARY.
 * Filters only offer industries and types that at least one resource has for the chosen audience, so an empty industry never shows.
 * Facts follow CLAUDE.md: verified only, no fee percentage, no phone numbers.
 */
export type Industry = "legal" | "finance" | "executive";
export type ResourceType = "guide" | "template" | "tool";
/** Which side of the hub's audience switch the resource appears on. */
export type Hub = "employer" | "candidate";

export type ResourceId = "salary" | "kit" | "post" | "hire";

export type Resource = {
  id: ResourceId;
  href: string;
  audience: "employer" | "candidate" | "both";
  /** Card and popup title */
  title: string;
  /** What the email holds, for "We've sent your …" */
  noun: string;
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
  /* Library fields (the /resources hub) */
  hub: Hub;
  industries: Industry[];
  type: ResourceType;
  delivery: "email";
  featured?: boolean;
};

/** A library entry that links straight to a page (no popup, no email). */
export type LinkResource = {
  id: string;
  delivery: "link";
  hub: Hub;
  title: string;
  card: string;
  href: string;
  /** Button label */
  cta: string;
  type: ResourceType;
  industries: Industry[];
  /** Small icon panel shown instead of a photo */
  icon: "salary" | "jobs";
  featured?: boolean;
};

export const RESOURCES: Record<ResourceId, Resource> = {
  salary: {
    id: "salary",
    href: "/salaries",
    audience: "both",
    title: "Salary guide",
    noun: "salary guide",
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
    hub: "employer",
    industries: ["legal"],
    type: "guide",
    delivery: "email",
    featured: true,
  },
  kit: {
    id: "kit",
    href: "/hiring-kit",
    audience: "employer",
    title: "Hiring kit",
    noun: "hiring kit",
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
    hub: "employer",
    industries: ["legal"],
    type: "template",
    delivery: "email",
  },
  post: {
    id: "post",
    href: "/where-to-post-a-job",
    audience: "employer",
    title: "Where to post a job",
    noun: "list of job boards",
    card: "The legal job boards that fit your open position, with published prices.",
    h1: "Where to post",
    accent: "your legal job.",
    lead: "Tell us who you're hiring and we'll email you the job boards worth paying for, and the no-cost ones too.",
    gets: [
      "The boards that fit attorney, new-lawyer or paralegal hiring",
      "Published prices where the board shares them",
      "Five tips for a posting people answer",
    ],
    submit: "Email me the job boards",
    img: { src: "/images/resources/tool-where-to-post.jpg", alt: "An empty office hallway lined with glass-panel walls and pendant lamps", w: 1000, h: 668 },
    hub: "employer",
    industries: ["legal"],
    type: "guide",
    delivery: "email",
  },
  hire: {
    id: "hire",
    href: "/where-to-hire-from",
    audience: "employer",
    title: "Where to hire from",
    noun: "list of hiring sources",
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
    hub: "employer",
    industries: ["legal"],
    type: "guide",
    delivery: "email",
  },
};

export const EMPLOYER_RESOURCES: ResourceId[] = ["salary", "kit", "post", "hire"];

export type LibraryItem = Resource | LinkResource;
export type LibraryId = string;

/** Everything the hub renders, in order. Add new resources here. */
export const LIBRARY: LibraryItem[] = [
  ...EMPLOYER_RESOURCES.map((id) => RESOURCES[id]),
  {
    id: "salary-check",
    delivery: "link",
    hub: "candidate",
    title: "Salary check",
    card: "Put your current base next to your city and level. Instant, nothing to sign up for.",
    href: "/salary-check",
    cta: "Open tool",
    type: "tool",
    industries: ["legal"],
    icon: "salary",
  },
  {
    id: "open-jobs",
    delivery: "link",
    hub: "candidate",
    title: "Open jobs",
    card: "Open legal and finance positions, with the pay shown when the employer shares it.",
    href: "/jobs",
    cta: "Browse open jobs",
    type: "tool",
    industries: ["legal", "finance"],
    icon: "jobs",
  },
];

export const INDUSTRY_LABEL: Record<Industry, string> = { legal: "Legal", finance: "Finance and accounting", executive: "Executive" };
export const TYPE_LABEL: Record<ResourceType, string> = { guide: "Guides", template: "Templates", tool: "Tools" };
export const TYPE_SINGULAR: Record<ResourceType, string> = { guide: "Guide", template: "Template", tool: "Tool" };
