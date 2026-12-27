"use client";

import React, { useState } from "react";
import "./home-reviews.css";
import { trust } from "@/data";
import {
  FEATURED_REVIEW,
  EMPLOYER_REVIEWS,
  CANDIDATE_REVIEWS,
  REVIEWS_COPY,
  type HomeReview,
} from "@/data/homeReviews";
import { GMark } from "./icons";

function initials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts[0][0] + (parts[1]?.[0] || parts[0][1] || "")).toUpperCase();
}

function Marked({ text, marks }: { text: string; marks: string[] }) {
  if (!marks.length) return <>{text}</>;
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`, "g"));
  return (
    <>
      {parts.map((p, i) => (marks.includes(p) ? <mark key={i}>{p}</mark> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </>
  );
}

const StarRow = ({ size = 14 }: { size?: number }) => (
  <span className="hrv-stars" role="img" aria-label="5 out of 5 stars">
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
        <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" fill="currentColor" />
      </svg>
    ))}
  </span>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

function Attribution({ r }: { r: HomeReview }) {
  return (
    <figcaption className="hrv-attr">
      <span className="hrv-avatar" aria-hidden="true">
        {initials(r.name)}
      </span>
      <span className="hrv-who">
        <span className="hrv-name">{r.name}</span>
        <span className="hrv-byline">{r.byline}</span>
      </span>
      <span className="hrv-g" title="Google review">
        <GMark />
      </span>
    </figcaption>
  );
}

export function HomeReviews({ initialTab = "employers" }: { initialTab?: "employers" | "candidates" } = {}) {
  const [tab, setTab] = useState<"employers" | "candidates">(initialTab);

  return (
    <section className="hrv" id="reviews" aria-labelledby="hrv-h">
      <div className="hrv-wrap">
        {/* Header: title left, the score right */}
        <div className="hrv-head">
          <div>
            <p className="hrv-eyebrow">
              <span className="hrv-eyebrow-dot" aria-hidden="true" />
              {REVIEWS_COPY.eyebrow}
            </p>
            <h2 id="hrv-h" className="hrv-h2">
              {REVIEWS_COPY.headingStart} <span>{REVIEWS_COPY.headingAccent}</span>
            </h2>
          </div>

          <a className="hrv-score" href={trust.google} target="_blank" rel="noopener noreferrer">
            <span className="hrv-score-num">{trust.rating}</span>
            <span className="hrv-score-side">
              <StarRow size={16} />
              <span className="hrv-score-count">
                <GMark /> {trust.reviews} Google reviews
              </span>
            </span>
            <span className="hrv-sr"> (opens Google)</span>
          </a>
        </div>

        {/* One review, large */}
        <figure className="hrv-featured">
          <span className="hrv-quote-mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="hrv-featured-q">
            <Marked text={FEATURED_REVIEW.quote} marks={FEATURED_REVIEW.marks} />
          </blockquote>
          <Attribution r={FEATURED_REVIEW} />
        </figure>

        {/* Firms / candidates */}
        <div className="hrv-tabs" role="tablist" aria-label={REVIEWS_COPY.tabsLabel}>
          <span className={`hrv-tab-pill${tab === "candidates" ? " is-right" : ""}`} aria-hidden="true" />
          <button
            type="button"
            role="tab"
            id="hrv-tab-employers"
            aria-selected={tab === "employers"}
            aria-controls="hrv-panel-employers"
            className="hrv-tab"
            onClick={() => setTab("employers")}
          >
            {REVIEWS_COPY.tabEmployers} <span>{EMPLOYER_REVIEWS.length + 1}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="hrv-tab-candidates"
            aria-selected={tab === "candidates"}
            aria-controls="hrv-panel-candidates"
            className="hrv-tab"
            onClick={() => setTab("candidates")}
          >
            {REVIEWS_COPY.tabCandidates} <span>{CANDIDATE_REVIEWS.length}</span>
          </button>
        </div>

        {/* Both lists are always in the HTML. With JavaScript on, only the chosen tab's list shows (html.js, see home-reviews.css);
            with it off, both lists show one under the other. */}
        {(["employers", "candidates"] as const).map((t) => {
          const items = t === "employers" ? EMPLOYER_REVIEWS : CANDIDATE_REVIEWS;
          return (
            <div
              key={t}
              id={`hrv-panel-${t}`}
              role="tabpanel"
              aria-labelledby={`hrv-tab-${t}`}
              className={`hrv-panel${tab === t ? " is-on" : ""}`}
            >
              <h3 className="hrv-panel-label">{t === "employers" ? REVIEWS_COPY.tabEmployers : REVIEWS_COPY.tabCandidates}</h3>
              <div className={`hrv-grid count-${items.length}`}>
                {items.map((r) => (
                  <figure key={r.id} className="hrv-card">
                    <StarRow />
                    <blockquote className="hrv-card-q">
                      <Marked text={r.quote} marks={r.marks} />
                    </blockquote>
                    <Attribution r={r} />
                  </figure>
                ))}
              </div>
            </div>
          );
        })}

        <div className="hrv-foot">
          <a className="hrv-all" href={trust.google} target="_blank" rel="noopener noreferrer">
            Read all {trust.reviews} on Google <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
