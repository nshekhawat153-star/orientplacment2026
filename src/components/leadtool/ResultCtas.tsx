import Link from "next/link";
import { Arrow } from "@/components/guide/Arrow";

export type CtaItem = { label: string; href: string; external?: boolean };

/** The band under a result: one primary button and one or two quieter ones. */
export function ResultCtas({ title, primary, others }: { title?: string; primary: CtaItem; others: CtaItem[] }) {
  return (
    <div className="lt-ctas">
      {title && <p className="lt-ctas-title">{title}</p>}
      <div className="lt-ctas-row">
        <Link href={primary.href} className="rs-btn">
          {primary.label}
          <Arrow />
        </Link>
        {others.map((o) =>
          o.external ? (
            <a key={o.href} href={o.href} className="lt-btn-outline" target="_blank" rel="noopener noreferrer">
              {o.label}
              <span className="lt-sr"> (opens in a new tab)</span>
            </a>
          ) : (
            <Link key={o.href} href={o.href} className="lt-btn-outline">
              {o.label}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
