"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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

/** ?industry= from the address; anything else means "all". */
const readIndustry = (): string => {
  const i = new URLSearchParams(window.location.search).get("industry");
  return INDUSTRY_ORDER.includes(i as Industry) ? (i as string) : "all";
};
const hrefFor = (industry: string, pathname: string) => (industry === "all" ? pathname : `${pathname}?industry=${industry}`);

/** Hero (with the industry switch) and one block per industry (four guides each). Every card is in the server HTML; the switch only hides blocks. */
export function ResourceHub() {
  const router = useRouter();
  const pathname = usePathname();
  const [industry, setIndustry] = useState("all");

  // Apply the address once after load (the server render always shows everything) and drop an invalid value from the address bar.
  /* eslint-disable react-hooks/set-state-in-effect -- reads the address bar once after hydration */
  useEffect(() => {
    const i = readIndustry();
    setIndustry(i);
    const want = hrefFor(i, window.location.pathname);
    if (window.location.search && want !== window.location.pathname + window.location.search) router.replace(want, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const pick = (value: string) => {
    setIndustry(value);
    router.replace(hrefFor(value, pathname), { scroll: false });
  };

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

  const chip = (value: string, label: string) => (
    <button key={value} type="button" className="rx-chip" aria-pressed={industry === value} onClick={() => pick(value)}>
      {label}
    </button>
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
            <div className="rx-chips" role="group" aria-label="Industry">
              {chip("all", "All")}
              {INDUSTRY_ORDER.map((i) => chip(i, INDUSTRY_LABEL[i]))}
            </div>
          </div>
        </div>
      </section>

      <section className="rx-sec rx-lib" aria-labelledby="rx-lib-h">
        <div className="hp-wrap">
          <h2 id="rx-lib-h">
            Guides by industry
          </h2>
          {INDUSTRY_ORDER.map((i) => (
            <div key={i} className="rx-block" id={i} hidden={industry !== "all" && industry !== i} aria-labelledby={`rx-h-${i}`}>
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
