"use client";

import React, { useState } from "react";
import "./fc-redesign.css";
import { ParsedSeat } from "../candidateData";
import Link from "next/link";
import { roles, cities } from "@/data";
import type { Teaser } from "@/lib/orion-api";
import { TeaserCard } from "./TeaserCard";

const PAGE_SIZE = 6;

interface ScreenResultsProps {
  /** The list is the default selection: no search typed and no filters set */
  browsing: boolean;
  seat: ParsedSeat;
  teasers: Teaser[];
  totalMatches: number;
  understood: string | null;
  relaxed: string[];
  status: "idle" | "loading" | "error" | "done";
  errorMessage: string | null;
  onRetry: () => void;
  unlockedIds: string[];
  onUpdateSeat: (updated: Partial<ParsedSeat>) => void;
  onClearFilters: () => void;
  onOpenTeaser: (teaser: Teaser) => void;
}

const EXP_OPTIONS: Array<{ id: ParsedSeat["years"]; label: string }> = [
  { id: "any", label: "Any experience" },
  { id: "1-3", label: "1–3 years" },
  { id: "3-6", label: "3–6 years" },
  { id: "6+", label: "6+ years" },
];

const MODE_OPTIONS: Array<{ id: ParsedSeat["mode"]; label: string }> = [
  { id: "any", label: "Any office" },
  { id: "on-site", label: "On-site" },
  { id: "hybrid", label: "Hybrid" },
  { id: "remote", label: "Remote" },
];

export function ScreenResults({
  browsing,
  seat,
  teasers,
  totalMatches,
  understood,
  relaxed,
  status,
  errorMessage,
  onRetry,
  unlockedIds,
  onUpdateSeat,
  onClearFilters,
  onOpenTeaser,
}: ScreenResultsProps) {
  const cityActive = !!seat.city && seat.city !== "any";
  const noMatches = status === "done" && teasers.length === 0;
  const total = Math.max(totalMatches || 0, teasers.length);

  // Pagination over the (at most 10) teasers a search returns. A new search starts on page 1.
  const [pg, setPg] = useState<{ page: number; list: Teaser[] }>({ page: 1, list: teasers });
  const pages = Math.max(1, Math.ceil(teasers.length / PAGE_SIZE));
  const page = pg.list === teasers ? Math.min(pg.page, pages) : 1;
  const visible = teasers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const goTo = (p: number) => {
    setPg({ page: p, list: teasers });
    document.getElementById("fcr-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="fcr" aria-labelledby="fcr-title">
      <div className="fcr-wrap">
        <h2 id="fcr-title" className="fcr-h2" style={{ marginTop: "clamp(32px, 5vw, 56px)", marginBottom: 20 }}>
          {status === "loading" ? (
            <>
              Finding <em>candidates</em>
            </>
          ) : status === "error" ? (
            <>
              We couldn&apos;t load <em>candidates</em>
            </>
          ) : status === "idle" ? (
            <>
              Find your <em>candidates</em>
            </>
          ) : noMatches ? (
            <>
              No <em>candidates</em> found
            </>
          ) : browsing ? (
            <>
              All <em>candidates</em>
            </>
          ) : (
            <>
              {total} <em>{total === 1 ? "candidate" : "candidates"}</em>{" "}
              {total > teasers.length ? `match, showing the top ${teasers.length}` : "match"}
            </>
          )}
        </h2>

        {status === "done" && understood && !browsing && (
          <p className="fc-api-note">
            Showing: <b>{understood}</b>
          </p>
        )}
        {status === "done" && relaxed.length > 0 && teasers.length > 0 && (
          <p className="fc-api-relaxed" role="status">
            No exact match, showing close matches.
          </p>
        )}
        {status === "idle" && (
          <p className="fc-api-note">Describe the role above and we&apos;ll show the closest candidates.</p>
        )}
        {status === "done" && browsing && teasers.length > 0 && (
          <p className="fc-api-note">A selection of our candidates. Describe your role above, or use the filters, to narrow it down.</p>
        )}

        {/* "WHAT WE UNDERSTOOD" LIVE TAG PILLS RAIL */}
        <div className="fc-understood">
          <div className="fc-tags-rail">
            <span className={`fc-tag-pill ${!seat.role ? "empty" : ""}`}>
              <span className="k">Role</span>
              <select value={seat.role || ""} onChange={(e) => onUpdateSeat({ role: e.target.value || null })} aria-label="Select role">
                <option value="">Any role</option>
                {roles.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </span>

            <span className={`fc-tag-pill ${!cityActive ? "empty" : ""}`}>
              <span className="k">City</span>
              <select value={cityActive ? (seat.city as string) : ""} onChange={(e) => onUpdateSeat({ city: e.target.value || null })} aria-label="Select market">
                <option value="">Any market</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </span>

            <span className={`fc-tag-pill ${seat.years === "any" ? "empty" : ""}`}>
              <span className="k">Experience</span>
              <select value={seat.years} onChange={(e) => onUpdateSeat({ years: e.target.value as ParsedSeat["years"] })} aria-label="Select experience level">
                {EXP_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </span>

            <span className={`fc-tag-pill ${seat.mode === "any" ? "empty" : ""}`}>
              <span className="k">Office</span>
              <select value={seat.mode} onChange={(e) => onUpdateSeat({ mode: e.target.value as ParsedSeat["mode"] })} aria-label="Select office arrangement">
                {MODE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </span>

            <span className={`fc-tag-pill ${!seat.pay ? "empty" : ""}`}>
              <span className="k">Max Base</span>
              <span style={{ color: "#1D4ED8", fontWeight: 700 }}>$</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="—"
                value={seat.pay ?? ""}
                onChange={(e) => onUpdateSeat({ pay: e.target.value ? Number(e.target.value) : null })}
                aria-label="Top of pay band in thousands"
              />
              <span style={{ color: "#1D4ED8", fontWeight: 700 }}>k</span>
            </span>
          </div>

        </div>

        {noMatches && (
          <div className="fcr-none">
            <div className="fcr-none-main">
              <h3>We don&apos;t have a match for this search yet</h3>
              <p>
                Our network grows every week, and many lateral attorneys and paralegals aren&apos;t listed here. Try loosening
                a filter, or tell us about your open position and we&apos;ll look through our network for you.
              </p>
            </div>

            <div className="fcr-none-actions">
              <Link href="/submit-job" className="fcr-none-btn is-primary">
                Submit an open position
              </Link>
              <button type="button" className="fcr-none-clear" onClick={onClearFilters}>
                Clear all filters
              </button>
            </div>
          </div>
        )}


        {status === "loading" && (
          <div className="fc-cards-grid fcr-grid" role="status" aria-busy="true" aria-label="Finding candidates">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="fc-api-skel-card" aria-hidden="true">
                <span className="fc-skel-bar fc-api-skel-loc" />
                <span className="fc-skel-bar fc-api-skel-title" />
                <span className="fc-skel-bar fc-api-skel-title is-short" />
                <span className="fc-skel-bar fc-api-skel-pay" />
                <span className="fc-skel-bar fc-api-skel-facts" />
                <span className="fc-skel-bar fc-api-skel-why" />
                <span className="fc-skel-bar fc-api-skel-why is-short" />
                <span className="fc-skel-bar fc-api-skel-cta" />
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="fc-api-error" role="alert">
            <p style={{ margin: 0 }}>{errorMessage || "We couldn't reach the candidate search. Please try again."}</p>
            <button type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        )}

        {status === "done" && teasers.length > 0 && (
          <div className="fc-cards-grid fcr-grid">
            {visible.map((t) => (
              <TeaserCard
                key={t.teaser_id}
                teaser={t}
                unlocked={unlockedIds.includes(t.teaser_id)}
                onOpen={() => onOpenTeaser(t)}
              />
            ))}
          </div>
        )}

        {status === "done" && pages > 1 && (
          <nav className="fcr-pager" aria-label="More candidates">
            <button type="button" className="fcr-pager-btn" onClick={() => goTo(page - 1)} disabled={page === 1} aria-label="Previous page">
              ← Prev
            </button>
            <ol className="fcr-pager-list">
              {Array.from({ length: pages }).map((_, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className={`fcr-pager-num${page === i + 1 ? " is-current" : ""}`}
                    onClick={() => goTo(i + 1)}
                    aria-label={`Page ${i + 1}`}
                    aria-current={page === i + 1 ? "page" : undefined}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="fcr-pager-btn" onClick={() => goTo(page + 1)} disabled={page === pages} aria-label="Next page">
              Next →
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}
