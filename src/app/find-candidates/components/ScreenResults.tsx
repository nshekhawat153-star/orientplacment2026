"use client";

import React from "react";
import "./fc-redesign.css";
import { PAY_BANDS, type FilterSeat, type PayBandId } from "../candidateData";
import Link from "next/link";
import { SearchSelect } from "@/components/SearchSelect";
import { ROLE_OPTIONS } from "@/data/roleOptions";
import { US_CITY_OPTIONS } from "@/data/usCities";
import type { Teaser } from "@/lib/orion-api";
import { TeaserCard } from "./TeaserCard";

/** Page numbers to show: all of them up to 7 pages, else 1 … p-1 p p+1 … N (0 marks an ellipsis). */
function pagerItems(page: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: number[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(0);
    out.push(n);
  });
  return out;
}

interface ScreenResultsProps {
  /** The list is the default selection: no search typed and no filters set */
  browsing: boolean;
  seat: FilterSeat;
  teasers: Teaser[];
  totalMatches: number;
  /** Current page (1-based), page count, page size, whether a page request is in flight, and the page-change handler */
  page: number;
  totalPages: number;
  pageSize: number;
  paging: boolean;
  onPage: (page: number) => void;
  understood: string | null;
  relaxed: string[];
  status: "idle" | "loading" | "error" | "done";
  errorMessage: string | null;
  onRetry: () => void;
  unlockedIds: string[];
  onUpdateSeat: (updated: Partial<FilterSeat>) => void;
  onClearFilters: () => void;
  onOpenTeaser: (teaser: Teaser) => void;
  /** Opens the custom search modal from the bottom section */
  onRequestCandidate: () => void;
}

const EXP_OPTIONS: Array<{ id: FilterSeat["years"]; label: string }> = [
  { id: "any", label: "Any experience" },
  { id: "1-3", label: "1–3 years" },
  { id: "3-6", label: "3–6 years" },
  { id: "6+", label: "6+ years" },
];

const MODE_OPTIONS: Array<{ id: FilterSeat["mode"]; label: string }> = [
  { id: "any", label: "Any work mode" },
  { id: "on-site", label: "On-site" },
  { id: "hybrid", label: "Hybrid" },
  { id: "remote", label: "Remote" },
];

export function ScreenResults({
  browsing,
  seat,
  teasers,
  totalMatches,
  page,
  totalPages,
  pageSize,
  paging,
  onPage,
  understood,
  relaxed,
  status,
  errorMessage,
  onRetry,
  unlockedIds,
  onUpdateSeat,
  onClearFilters,
  onOpenTeaser,
  onRequestCandidate,
}: ScreenResultsProps) {
  // A search can build fresh resumes when none on file fit, which takes longer: say so after a few seconds
  const [slow, setSlow] = React.useState(false);
  React.useEffect(() => {
    if (status !== "loading") return;
    const t = window.setTimeout(() => setSlow(true), 6000);
    return () => {
      window.clearTimeout(t);
      setSlow(false);
    };
  }, [status]);
  const noMatches = status === "done" && teasers.length === 0;
  const total = Math.max(totalMatches || 0, teasers.length);

  const pages = Math.max(1, totalPages);
  const goTo = (p: number) => {
    if (p < 1 || p > pages || p === page) return;
    onPage(p);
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
              {total.toLocaleString("en-US")} <em>{total === 1 ? "candidate" : "candidates"}</em> match{total > 50 ? <>, showing the top 50</> : null}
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
          <p className="fc-api-note">Describe your role above, or use the filters, to narrow it down.</p>
        )}

        {/* "WHAT WE UNDERSTOOD" LIVE TAG PILLS RAIL */}
        <div className="fc-understood">
          <div className="fc-tags-rail" role="group" aria-label="Filter candidates">
            <span className={`fc-tag-pill is-search ${!seat.role ? "empty" : ""}`}>
              <span className="k">Role</span>
              <SearchSelect
                variant="compact"
                options={ROLE_OPTIONS}
                value={seat.role || ""}
                onChange={(v) => onUpdateSeat({ role: v || null })}
                placeholder="Any role"
                searchPlaceholder="Search roles"
                emptyText="No matching role"
                ariaLabel="Role"
                clearable
              />
            </span>

            <span className={`fc-tag-pill is-search ${!seat.city ? "empty" : ""}`}>
              <span className="k">City</span>
              <SearchSelect
                variant="compact"
                options={US_CITY_OPTIONS}
                value={seat.city || ""}
                onChange={(v) => onUpdateSeat({ city: v || null })}
                placeholder="Any city"
                searchPlaceholder="Search cities"
                emptyText="No matching city"
                ariaLabel="City"
                clearable
              />
            </span>

            <span className={`fc-tag-pill ${seat.years === "any" ? "empty" : ""}`}>
              <span className="k">Experience</span>
              <SearchSelect
                variant="compact"
                searchable={false}
                options={EXP_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
                value={seat.years}
                onChange={(v) => onUpdateSeat({ years: v as never })}
                defaultValue="any"
                ariaLabel="Experience"
              />
            </span>

            <span className={`fc-tag-pill ${seat.pay === "any" ? "empty" : ""}`}>
              <span className="k">Pay range</span>
              <SearchSelect
                variant="compact"
                searchable={false}
                options={PAY_BANDS.map((o) => ({ value: o.id, label: o.label }))}
                value={seat.pay}
                onChange={(v) => onUpdateSeat({ pay: v as never })}
                defaultValue="any"
                ariaLabel="Pay range"
              />
            </span>

            <span className={`fc-tag-pill ${seat.mode === "any" ? "empty" : ""}`}>
              <span className="k">Work mode</span>
              <SearchSelect
                variant="compact"
                searchable={false}
                options={MODE_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
                value={seat.mode}
                onChange={(v) => onUpdateSeat({ mode: v as never })}
                defaultValue="any"
                ariaLabel="Work mode"
              />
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
                Start a custom search
              </Link>
              <button type="button" className="fcr-none-clear" onClick={onClearFilters}>
                Clear all filters
              </button>
            </div>
          </div>
        )}


        {status === "loading" && slow && (
          <p className="fcr-slow" role="status" aria-live="polite">
            Still searching. We&apos;re preparing fresh profiles that fit, which can take up to half a minute.
          </p>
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
          <div className={`fc-cards-grid fcr-grid${paging ? " fc-api-paging" : ""}`} aria-busy={paging}>
            {teasers.map((t) => (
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
              {pagerItems(page, pages).map((n, i) =>
                n === 0 ? (
                  <li key={`gap-${i}`} className="fc-api-ellipsis" aria-hidden="true">
                    …
                  </li>
                ) : (
                  <li key={n}>
                    <button
                      type="button"
                      className={`fcr-pager-num${page === n ? " is-current" : ""}`}
                      onClick={() => goTo(n)}
                      aria-label={`Page ${n}`}
                      aria-current={page === n ? "page" : undefined}
                    >
                      {n}
                    </button>
                  </li>
                ),
              )}
            </ol>
            <button type="button" className="fcr-pager-btn" onClick={() => goTo(page + 1)} disabled={page === pages} aria-label="Next page">
              Next →
            </button>
          </nav>
        )}

        {/* Few results (1 to 6 cards): offer the custom search. The same modal opens from here. */}
        {status === "done" && teasers.length >= 1 && teasers.length <= 6 && (
          <aside className="fcr-request" aria-labelledby="fcr-request-title">
            <div>
              <h3 id="fcr-request-title">
                Don&apos;t see your <em>ideal candidate</em>?
              </h3>
              <p>Tell us exactly what you&apos;re looking for, and we&apos;ll send you candidates who fit your role.</p>
            </div>
            <button type="button" className="fcr-request-btn" onClick={onRequestCandidate}>
              Request a Candidate
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}
