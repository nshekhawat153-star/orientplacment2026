import Link from "next/link";
import { Rich } from "./Rich";
import type { LinkItem } from "./types";

/** Related guides row plus the small-print sources line. */
export function GuideFooter({ related, sources }: { related: LinkItem[]; sources: string }) {
  return (
    <section className="rs-sec is-paper guide-foot" aria-label="Related guides and sources">
      <div className="rs-wrap rs-narrow">
        <h2 className="rs-h3">Related guides</h2>
        <ul className="guide-related">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="rs-chip">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="guide-sources">
          <Rich text={sources} />
        </p>
      </div>
    </section>
  );
}
