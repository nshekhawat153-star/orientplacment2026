"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { INDUSTRY_LABEL, hubBlock, type Industry, type LibraryItem } from "./resourceConfig";

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const INDUSTRY_ORDER: Industry[] = ["legal", "finance", "executive"];
/** One short line under each industry heading. */
const BLOCK_LINE: Record<Industry, string> = {
  legal: "For law firms hiring attorneys, paralegals and legal staff.",
  finance: "For teams hiring accountants, controllers and finance leaders.",
  executive: "For leadership hires, including the ones you want kept quiet.",
};

/** Scrolls to the block named by the address hash (smooth, or instant for reduced motion). */
const scrollToHash = () => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!INDUSTRY_ORDER.includes(id as Industry)) return;
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
};

/** Hero and one block per industry (four guides each). Links such as /resources#legal scroll to the block; old ?industry= links are turned into the same hash. */
export function ResourceHub() {
  // Old links (the old ?industry=finance query) become /resources#finance (no extra history entry); an invalid value just drops the query.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("industry")) {
      const i = url.searchParams.get("industry") ?? "";
      const hash = INDUSTRY_ORDER.includes(i as Industry) ? `#${i}` : "";
      window.history.replaceState(window.history.state, "", url.pathname + hash);
    }
    // Wait a frame so layout (fonts, images) has settled before measuring.
    const raf = window.requestAnimationFrame(scrollToHash);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, []);

  const linkCard = (r: LibraryItem, i: Industry) => (
    <li key={`${i}-${r.id}`} className="rx-card">
      {r.img && (
        <div className="rx-photo">
          <Image src={r.img.src} alt={r.img.alt} width={r.img.w} height={r.img.h} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px" />
        </div>
      )}
      <div className="rx-body">
        <h4>{r.title}</h4>
        <p className="rx-line">{r.card}</p>
        <Link href={r.href} className="rx-go rx-stretch">
          {r.cta}
          <Arrow />
        </Link>
      </div>
    </li>
  );

  return (
    <>
      <section className="hp-hero rx-hero">
        <Image src="/images/resources/hero-documents.jpg" alt="Two colleagues going over a form together at a table" fill sizes="100vw" priority className="hp-hero-img" />
        <div className="hp-wrap">
          <div className="rx-hero-copy">
            <h1>
              Hiring guides for <em>legal, finance and executive</em> roles
            </h1>
            <p className="hp-lead">Hiring takes enough of your week. Pick your industry and see where to post, where to look and what it costs.</p>
          </div>
        </div>
      </section>

      <section className="rx-sec rx-lib" aria-labelledby="rx-lib-h">
        <div className="hp-wrap">
          <h2 id="rx-lib-h">
            Guides by industry
          </h2>
          {INDUSTRY_ORDER.map((i) => (
            <div key={i} className="rx-block" id={i} aria-labelledby={`rx-h-${i}`}>
              <div className="rx-block-head">
                <h3 id={`rx-h-${i}`} className="rx-h">
                  {INDUSTRY_LABEL[i]}
                </h3>
                <p>{BLOCK_LINE[i]}</p>
              </div>
              <ul className={`rx-grid${hubBlock(i).length === 4 ? " is-4" : ""}`}>{hubBlock(i).map((r) => linkCard(r, i))}</ul>
            </div>
          ))}
        </div>
      </section>

    </>
  );
}
