"use client";

import React from "react";
import "@/components/candidate-dossier-card.css";
import type { Teaser } from "@/lib/orion-api";
import { avgPayLabel, formatLocation, stateName, teaserToSummary } from "./candidateSummary";

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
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
  // Already opened in this browser: say so (owner, 9 Dec 2026); clicking still reopens it.
  const actionLabel = unlocked ? "Resume reviewed" : "Show full resume";
  const linkClass = `cdc-link${unlocked ? " is-quiet is-reviewed" : ""}`;

  return (
    <article className="cdc">
      <header className="cdc-top">
        <span className="cdc-loc">
          <PinIcon />
          {formatLocation(teaser.location)}
        </span>
      </header>

      <h3 className="cdc-title">{s.headline}</h3>

      {bars.length > 0 && (
        <p className="cdc-bar">
          <span>Bar:</span>
          {bars.map(stateName).join(", ")}
        </p>
      )}

      {(s.years != null || s.pay) && (
        <div className="cdc-panel">
          {s.years != null && (
            <p className="cdc-cell is-key">
              <span>Experience</span>
              <strong>
                {s.years}
                <small>{s.years === 1 ? "yr" : "yrs"}</small>
              </strong>
            </p>
          )}
          {s.pay && (
            <p className="cdc-cell">
              <span>Expected base</span>
              <strong>{avgPayLabel(s.pay)}</strong>
            </p>
          )}
        </div>
      )}

      {skills.length > 0 && (
        <ul className="cdc-skills" aria-label="Core skills">
          {skills.map((sk) => (
            <li key={sk}>{sk}</li>
          ))}
        </ul>
      )}

      <footer className="cdc-foot">
        <button
          type="button"
          className={linkClass}
          onClick={onOpen}
          aria-label={unlocked ? `Resume reviewed, open it again: ${s.headline}` : `${actionLabel}: ${s.headline}`}
        >
          {unlocked ? (
            <>
              <CheckIcon /> {actionLabel}
            </>
          ) : (
            <>
              {actionLabel} <ArrowIcon />
            </>
          )}
        </button>
      </footer>
    </article>
  );
}
