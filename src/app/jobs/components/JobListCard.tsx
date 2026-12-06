import React from "react";
import { payText, postedLabel, type JobView } from "@/lib/job-view";

/* Compact job card for the /jobs list (left column).
   Shows only what a candidate scans for: practice, title, employer, pay,
   experience, office and where. Full detail lives in the side pane. */

interface JobListCardProps {
  job: JobView;
  selected: boolean;
  onSelect: (job: JobView) => void;
}

export function JobListCard({ job: j, selected, onSelect }: JobListCardProps) {
  const posted = postedLabel(j);
  return (
    <button
      type="button"
      className={`jl-card${selected ? " is-selected" : ""}`}
      onClick={() => onSelect(j)}
      aria-pressed={selected}
      data-id={j.id}
    >
      <span className="jl-top">
        <span className="jl-practice">{j.practice}</span>
        {(j.isNew || j.urgent) && (
          <span className="jl-urgent">
            <span aria-hidden="true" />
            {j.isNew ? "New" : "Hiring now"}
          </span>
        )}
      </span>

      <span className="jl-title">{j.title}</span>
      <span className="jl-firm">{j.employer}</span>

      <span className="jl-pay">
        {payText(j.pay)}
        {j.pay && j.pay.period === "year" && <small>base</small>}
      </span>

      <span className="jl-facts">
        {j.years && <span>{j.years}</span>}
        <span>{j.mode}</span>
        <span>{j.location}</span>
      </span>

      <span className="jl-foot">
        <span>{posted ? `Posted ${posted}` : "Recently posted"}</span>
        <span className="jl-view" aria-hidden="true">
          View open position
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
    </button>
  );
}
