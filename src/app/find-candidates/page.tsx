import { Metadata } from "next";
import React from "react";
import { FindCandidatesClient } from "./FindCandidatesClient";

export const metadata: Metadata = {
  title: "Find Attorney & Paralegal Candidates | Orion Placement",
  description:
    "Submit an open position and browse attorney and paralegal candidates in Texas. See redacted resumes first, no upfront fees, and you only pay if you hire.",
  alternates: {
    canonical: "https://www.orionplacement.com/find-candidates",
  },
};

// Runs while the HTML is parsed, before first paint: a link that carries a search
// (?q=) swaps the hero for the results skeleton so nothing jumps once the page wakes up.
const EARLY = `try{if(/[?&]q=[^&]/.test(location.search))document.documentElement.classList.add("fc-q")}catch(e){}`;

function ResultsSkeleton() {
  return (
    <div className="fc-skel" aria-hidden="true">
      <div className="fc-skel-wrap">
        <div className="fc-skel-bar is-h" />
        <div className="fc-skel-pills">
          <span className="fc-skel-bar" />
          <span className="fc-skel-bar" />
          <span className="fc-skel-bar" />
          <span className="fc-skel-bar" />
          <span className="fc-skel-bar" />
        </div>
        <div className="fc-skel-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="fc-skel-card">
              <span className="fc-skel-bar is-s" />
              <span className="fc-skel-bar is-m" />
              <span className="fc-skel-bar is-m" />
              <span className="fc-skel-bar is-l" />
              <span className="fc-skel-bar is-s" />
              <span className="fc-skel-bar is-f" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FindCandidatesPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <ResultsSkeleton />
      <FindCandidatesClient />
    </>
  );
}
