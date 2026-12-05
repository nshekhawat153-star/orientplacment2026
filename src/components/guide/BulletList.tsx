import Link from "next/link";
import { Rich } from "./Rich";
import type { LinkItem } from "./types";

export function BulletList({ items, link, sources }: { items: string[]; link?: LinkItem; sources?: string }) {
  return (
    <>
      <ul className="guide-list">
        {items.map((i) => (
          <li key={i}>
            <Rich text={i} />
          </li>
        ))}
      </ul>
      {link && (
        <p className="rs-all">
          <Link href={link.href} className="rs-textlink">
            {link.label} <span aria-hidden="true">&rarr;</span>
          </Link>
        </p>
      )}
    </>
  );
}
