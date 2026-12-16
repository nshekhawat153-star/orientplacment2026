import type { ReactNode } from "react";
import type { Entry } from "@/data/hiring/types";

/** An entry's name, linked. Entries with `parts` (LinkedIn Jobs and Indeed) link each part. */
export function entryName(e: Entry): ReactNode {
  const out = (text: string, url?: string) =>
    url ? (
      <a href={url} target="_blank" rel="nofollow noopener noreferrer">
        {text}
        <span className="hp-sr"> (opens in a new tab)</span>
      </a>
    ) : (
      text
    );
  if (e.parts) {
    return e.parts.map((p, i) => (
      <span key={p.name}>
        {i > 0 && " and "}
        {out(p.name, p.url)}
      </span>
    ));
  }
  return out(e.name, e.url);
}

