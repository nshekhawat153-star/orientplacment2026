/**
 * The resource library behind /resources (the only hub; the four old hub pages were removed in feature 29).
 *
 * HOW TO ADD A RESOURCE: add ONE entry to the LIBRARY list at the bottom of this file. The hub renders from it.
 *  - Industry guide page (opens its own page, no email): generated from src/components/hiring/guideLinks.ts, four per industry
 *    (where to post, where to hire from, salary guide, hiring kit). Copy has one source there and in src/data/hiring/guides.ts.
 *  - Tool or page for job seekers (no email): { delivery: "link", id, hub: "candidate", title, card, href, cta, type: "tool", industries, icon }. It shows in the job-seeker band.
 * Facts follow CLAUDE.md: verified only, no fee percentage, no phone numbers.
 */
import type { Photo } from "@/components/hiring/photos";
import { guideLinks } from "@/components/hiring/guideLinks";

export type Industry = "legal" | "finance" | "executive";
export type ResourceType = "guide" | "template" | "tool";
/** Which side of the hub's audience switch the resource appears on. */
export type Hub = "employer" | "candidate";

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
  /** Small icon panel (job-seeker band) when there is no photo */
  icon?: "salary" | "jobs";
  /** Photo for the card (industry guides) */
  img?: Photo;
  /** Small label on the card (which of the four guides it is) */
  sideLabel?: string;
};

export type LibraryItem = LinkResource;

const INDUSTRY_LIST: Industry[] = ["legal", "finance", "executive"];

/** One library entry per industry guide page: four per industry. */
const guideEntries = (industry: Industry): LinkResource[] =>
  guideLinks(industry).map((g) => ({
    id: g.id,
    delivery: "link",
    hub: "employer",
    title: g.title,
    card: g.line,
    href: g.href,
    cta: g.cta,
    type: "guide",
    industries: [industry],
    img: g.photo,
    sideLabel: g.sideLabel,
  }));

/** Everything the hub renders. Add new resources here. */
export const LIBRARY: LibraryItem[] = [
  ...INDUSTRY_LIST.flatMap(guideEntries),
  {
    id: "salary-check",
    delivery: "link",
    hub: "candidate",
    title: "Salary check",
    card: "Put your current base next to your city and level. Instant, nothing to sign up for.",
    href: "/salary-check",
    cta: "Salary check",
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
    cta: "Open jobs",
    type: "tool",
    industries: ["legal", "finance"],
    icon: "jobs",
  },
];

/** The hub's employer cards for one industry: its four guides. Shared by the hub and the page's ItemList so they never drift apart. */
export const hubBlock = (i: Industry) => LIBRARY.filter((r) => r.hub === "employer" && r.industries.includes(i));

export const INDUSTRY_LABEL: Record<Industry, string> = { legal: "Legal", finance: "Finance and accounting", executive: "Executive" };
export const TYPE_LABEL: Record<ResourceType, string> = { guide: "Guides", template: "Templates", tool: "Tools" };
export const TYPE_SINGULAR: Record<ResourceType, string> = { guide: "Guide", template: "Template", tool: "Tool" };
