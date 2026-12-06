import React from "react";
import Image from "next/image";
import Link from "next/link";
import "./home-industries.css";
import { INDUSTRY_LINKS } from "@/data/navLinks";
import { HOME_INDUSTRY_CARDS } from "@/data/homeIndustries";

/* ------------------------------------------------------------------
   Homepage: the industries we recruit for. Small cards, each one links
   to its industry page. Names and links come from src/data/navLinks (the
   same list the header menu uses); photos, summaries and keywords from
   src/data/homeIndustries. Legal and Executives reuse photos already on the
   site; Finance is in /images/industries (credits in CREDITS.md there).
   ------------------------------------------------------------------ */

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

export function HomeIndustries() {
  const cards = HOME_INDUSTRY_CARDS.map((c) => ({ ...c, link: INDUSTRY_LINKS.find((l) => l.href === `/industries/${c.slug}`) })).filter(
    (c): c is typeof c & { link: NonNullable<typeof c.link> } => !!c.link
  );

  return (
    <section className="hind" id="industries" aria-labelledby="hind-h">
      <div className="hind-wrap">
        <header className="hind-head">
          <p className="hind-eyebrow">
            <span aria-hidden="true" />
            Industries we serve
          </p>
          <h2 id="hind-h" className="hind-h2">
            Find talent in <em>your field.</em>
          </h2>
        </header>

        <ul className="hind-grid">
          {cards.map(({ slug, image, link, summary, keywords }) => (
            <li key={slug}>
              <Link href={link.href} className="hind-card">
                <span className="hind-photo">
                  <Image src={image} alt="" fill sizes="(max-width: 640px) 96px, (max-width: 1100px) 33vw, 360px" />
                </span>
                <span className="hind-body">
                  <span className="hind-name">{link.label}</span>
                  <span className="hind-desc">{summary}</span>
                  <span className="hind-tags">
                    {keywords.map((k) => (
                      <span key={k} className="hind-tag">
                        {k}
                      </span>
                    ))}
                  </span>
                  <span className="hind-go">
                    Explore {link.label.toLowerCase()} <ArrowIcon />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
