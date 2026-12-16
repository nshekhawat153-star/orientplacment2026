import type { Entry, Industry, Seniority } from "./types";

export const ALL3: Industry[] = ["legal", "finance", "executive"];
export const SEN: Seniority[] = ["entry", "mid", "senior"];
export const CHECKED = "2026-12-15";

/** Defaults: national, remote-friendly, steady, all seniorities, all families, snippet-level evidence. */
export function entry(e: Partial<Entry> & Pick<Entry, "id" | "name" | "side" | "kind" | "industries" | "rank" | "summary" | "bestFor" | "howTo">): Entry {
  return {
    families: "*",
    seniority: SEN,
    reach: "national",
    remoteFriendly: true,
    speed: "steady",
    evidence: "SNIPPET",
    ...e,
  };
}

export function price(text: string, source: string) {
  return { text, checked: CHECKED, source };
}
