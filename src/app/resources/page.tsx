import type { Metadata } from "next";
import Link from "next/link";
import { ResourceHub } from "@/components/resources/ResourceHub";
import { ResourceRequestCard } from "@/components/resources/ResourceRequestCard";
import { LIBRARY, hubBlock } from "@/components/resources/resourceConfig";
import { CLOSING } from "@/data/hiring/guides";
import "@/components/hiring/hiring.css";
import "./resources.css";
import "@/components/leadtool/leadtool.css";
import "@/components/resources/resources-kit.css";

const SITE = "https://www.orionplacement.com";
const TITLE = "Hiring Guides for Legal, Finance & Executive Roles | Orion";
const DESCRIPTION =
  "Guides to job boards and where to hire from for legal, finance and executive roles, plus salary guides and hiring kits for each industry.";
const OG_IMAGE = `${SITE}/images/resources/hero-documents.jpg`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE}/resources` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE}/resources`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1600, height: 1067, alt: "Two colleagues going over a form together at a table" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

/** Every card the page renders (each industry block), once per URL, in page order. */
const cardList = () => {
  const seen = new Set<string>();
  const out: { name: string; url: string }[] = [];
  for (const r of (["legal", "finance", "executive"] as const).flatMap((i) => hubBlock(i))) {
    if (seen.has(r.href)) continue;
    seen.add(r.href);
    out.push({ name: r.title, url: `${SITE}${r.href}` });
  }
  return out;
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Orion hiring guides",
    itemListElement: cardList().map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: c.url })),
  },
];

const Tick = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const SEEKER = LIBRARY.filter((r) => r.hub === "candidate");

/** Resources hub: a photo-led library in the feature-26 look. The hero and industry blocks live in ResourceHub (client, for the switch). */
export default function ResourcesPage() {
  return (
    <div className="hp rx">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ResourceHub />

      <section className="rx-sec rx-req" aria-labelledby="rx-req-h">
        <div className="hp-wrap">
          <h2 id="rx-req-h" className="rx-sr">
            Request a resource
          </h2>
          <ul className="rx-req-list">
            <ResourceRequestCard candidate={false} />
          </ul>
        </div>
      </section>

      <section className="rx-seek" aria-labelledby="rx-seek-h">
        <div className="hp-wrap rx-seek-grid">
          <div>
            <h2 id="rx-seek-h">Looking for a job?</h2>
            <p>Check your pay, or see what&apos;s open today.</p>
          </div>
          <ul>
            {SEEKER.map((r) => (
              <li key={r.id}>
                <Link href={r.href} className="rx-seek-link">
                  <b>{r.title}</b>
                  <span>{r.card}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hp-closing">
        <div className="hp-wrap">
          <h2>Rather we find the candidates for you?</h2>
          <p>Tell us about your open position and we&apos;ll take it from there. Nothing is owed unless you hire.</p>
          <ul className="hp-checks">
            {CLOSING.checklist.map((t) => (
              <li key={t}>
                <Tick />
                {t}
              </li>
            ))}
          </ul>
          <div className="hp-cta">
            <Link className="is-primary" href={CLOSING.primary.href}>
              {CLOSING.primary.label}
            </Link>
            <Link className="is-secondary" href={CLOSING.secondary.href}>
              {CLOSING.secondary.label}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
