import Link from "next/link";

export function ChipList({ items, allHref, allLabel }: { items: { label: string; href: string }[]; allHref: string; allLabel: string }) {
  return (
    <>
      <ul className="rs-chips">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="rs-chip">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="rs-all">
        <Link href={allHref} className="rs-textlink">
          {allLabel} <span aria-hidden="true">&rarr;</span>
        </Link>
      </p>
    </>
  );
}
