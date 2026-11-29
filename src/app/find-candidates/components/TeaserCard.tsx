"use client";

import React from "react";
import "@/components/candidate-dossier-card.css";
import type { Teaser } from "@/lib/orion-api";
import { formatLocation, teaserToSummary } from "./candidateSummary";

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

const PinIcon = () => (
  <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 17.5s5.5-4.9 5.5-9.2a5.5 5.5 0 0 0-11 0c0 4.3 5.5 9.2 5.5 9.2Z" />
    <circle cx="10" cy="8.3" r="1.9" />
  </svg>
);

const clean = (list: unknown): string[] =>
  Array.isArray(list) ? list.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];

/** One anonymous API teaser. Every field may be null or empty: missing fields render nothing. */
export function TeaserCard({
  teaser,
  unlocked,
  onOpen,
}: {
  teaser: Teaser;
  unlocked: boolean;
  onOpen: () => void;
}) {
  const s = teaserToSummary(teaser);
  const skills = clean(teaser.top_skills).slice(0, 3);
  const bars = clean(teaser.bar_admissions);
  const area = teaser.practice_area?.trim();
  const actionLabel = unlocked ? "Open resume" : "Show full resume";
  const linkClass = `cdc-link${unlocked ? " is-quiet" : ""}`;

  return (
    <article className="cdc">
      <header className="cdc-top">
        <span className="cdc-loc">
          <PinIcon />
          {formatLocation(teaser.location)}
        </span>
      </header>

      <h3 className="cdc-title">{s.headline}</h3>

      {s.pay && (
        <p className="cdc-pay">
          ${s.pay[0]}k–${s.pay[1]}k <span>base</span>
        </p>
      )}
      {s.years != null && (
        <p className="cdc-facts" style={s.pay ? undefined : { marginTop: 22 }}>
          {s.years} {s.years === 1 ? "year" : "years"}
        </p>
      )}

      {(area || bars.length > 0) && (
        <div className="fc-api-chips">
          {area && <span className="fc-api-chip">{area}</span>}
          {bars.length > 0 && <span className="fc-api-chip is-bar">Bar: {bars.join(", ")}</span>}
        </div>
      )}

      {skills.length > 0 && <p className="cdc-why">{skills.join(" · ")}</p>}

      <footer className="cdc-foot">
        <button type="button" className={linkClass} onClick={onOpen} aria-label={`${actionLabel}: ${s.headline}`}>
          {actionLabel} <ArrowIcon />
        </button>
      </footer>
    </article>
  );
}
