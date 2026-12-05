import React from "react";
import Link from "next/link";

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

/** Renders the small inline markup used in the guide data files: **bold** and [label](url). External links open in a new tab. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter((p) => p !== "");
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        const m = LINK.exec(p);
        if (m) {
          const [, label, href] = m;
          if (/^https?:\/\//.test(href)) {
            return (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="guide-ext">
                {label}
                <span className="guide-sr"> (opens in a new tab)</span>
              </a>
            );
          }
          return (
            <Link key={i} href={href} className="guide-int">
              {label}
            </Link>
          );
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </>
  );
}
