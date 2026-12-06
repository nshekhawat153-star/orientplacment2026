/**
 * Shared shapes for the two national guide pages. Text fields may use a tiny inline markup,
 * rendered by <Rich>: **bold** and [label](url). http(s) URLs open in a new tab with rel="noopener noreferrer".
 */
export type Rich = string;

export type Venue = {
  name: string;
  text: Rich;
  bestFor?: string;
  source?: Rich;
};

export type Bullet = Rich;

export type TableCell = Rich;

export type DataTableDef = {
  caption: string;
  columns: string[];
  rows: TableCell[][]; // first cell of each row is the row header
  note?: Rich;
};

export type Faq = { q: string; a: string };

export type LinkItem = { label: string; href: string };

export type GuideMeta = {
  title: string;
  description: string;
  path: string;
  ogImage: { file: string; width: number; height: number; alt: string };
};

export type GuideHeroData = {
  h1: string;
  lead: string;
  photo: { src: string; alt: string; width: number; height: number };
};

export const SITE = "https://www.orionplacement.com";
export const CHECKED = "4 December 2026";
