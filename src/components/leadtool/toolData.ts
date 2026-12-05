import { bands, cities, expBands, roles, trust, asOf } from "@/data";
import type { SalaryBand } from "@/data";

/** The small slice of site data the lead tools need, built on the server and passed to the client components as props (keeps the full data file out of the browser bundle). */
export type ToolData = {
  roles: { slug: string; name: string; short: string; kind: "attorney" | "paralegal" | "staff" }[];
  cities: { slug: string; name: string; state: string }[];
  expBands: { key: string; label: string }[];
  bands: Record<string, Record<string, SalaryBand>>;
  calendly: string;
  asOf: string;
};

export function getToolData(): ToolData {
  return {
    roles: roles.map((r) => ({ slug: r.slug, name: r.name, short: r.short, kind: r.kind })),
    cities: cities.map((c) => ({ slug: c.slug, name: c.name, state: c.state })),
    expBands: expBands.map((b) => ({ key: b.key, label: b.label })),
    bands,
    calendly: trust.calendly,
    asOf,
  };
}

export const cityLabel = (c: { name: string; state: string }) => `${c.name}, ${c.state}`;
