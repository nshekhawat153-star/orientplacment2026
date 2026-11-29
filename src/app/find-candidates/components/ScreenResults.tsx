"use client";

import React, { useState } from "react";
import "./fc-redesign.css";
import {
  EnrichedCandidate,
  ParsedSeat,
  CandidateMatchResult,
  filterEnrichedCandidates,
} from "../candidateData";
import Link from "next/link";
import { roles, cities } from "@/data";
import { CandidateDossierCard } from "@/components/CandidateDossierCard";

interface ScreenResultsProps {
  seat: ParsedSeat;
  promptText: string;
  isFromPosting: boolean;
  results: CandidateMatchResult[];
  unlockedIds: string[];
  activeCandidateId: string | null;
  onUpdateSeat: (updated: Partial<ParsedSeat>) => void;
  onSubmitPrompt: (newPrompt: string) => void;
  onSelectCandidate: (candidate: EnrichedCandidate) => void;
  onOpenGateModal: (candidate: EnrichedCandidate) => void;
  onOpenTermsModal: (candidate: EnrichedCandidate | null, readOnly?: boolean) => void;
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
  seat,
  isFromPosting,
  results,
  unlockedIds,
  onUpdateSeat,
  onSelectCandidate,
  onOpenGateModal,
  onOpenTermsModal,
}: ScreenResultsProps) {
  const cityActive = !!seat.city && seat.city !== "any";
  const cityObj = cityActive ? cities.find((c) => c.slug === seat.city) : undefined;
  const roleObj = seat.role ? roles.find((r) => r.slug === seat.role) : undefined;
  const hasFilters =
    !!seat.role || cityActive || seat.years !== "any" || seat.mode !== "any" || !!seat.pay;
  const count = results.length;

  // Filters are on but nobody fits
  const noMatches = hasFilters && count === 0;

  // Closest options: what each single filter, if loosened, would bring back
  const looser: Array<{ label: string; patch: Partial<ParsedSeat>; n: number }> = [];
  if (noMatches) {
    const tries: Array<[boolean, string, Partial<ParsedSeat>]> = [
      [!!seat.pay, "Any pay", { pay: null }],
      [seat.years !== "any", "Any experience", { years: "any" }],
      [seat.mode !== "any", "Any office", { mode: "any" }],
      [cityActive, "Any market", { city: null }],
      [!!seat.role, "Any role", { role: null }],
    ];
    for (const [on, label, patch] of tries) {
      if (!on) continue;
      const n = filterEnrichedCandidates({ ...seat, ...patch }).length;
      if (n > 0) looser.push({ label, patch, n });
    }
    looser.sort((a, b) => b.n - a.n);
  }

  const clearFilters = () =>
    onUpdateSeat({ role: null, city: null, years: "any", mode: "any", pay: null });

  // Heading describes only the filters that are actually applied
  const yearsLabel: Record<string, string> = { "1-3": "1–3 years", "3-6": "3–6 years", "6+": "6+ years" };
  const headingFor = (n: number) => {
    const noun = roleObj ? `${roleObj.name}${n === 1 ? "" : "s"}` : n === 1 ? "candidate" : "candidates";
    const bits: string[] = [];
    if (cityObj) bits.push(`in ${cityObj.name}`);
    if (seat.years !== "any") bits.push(`with ${yearsLabel[seat.years]}`);
    if (seat.mode !== "any") bits.push(seat.mode === "on-site" ? "on-site" : seat.mode);
    if (seat.pay) bits.push(`up to $${seat.pay}k base`);
    return { noun, tail: bits.join(" · ") };
  };
  const fallbackWhat = headingFor(0);

  return (
    <section className="fcr" aria-labelledby="fcr-title">
      <div className="fcr-wrap">
        {/* Heading first, then the filters */}
        <h2 id="fcr-title" className="fcr-h2" style={{ marginTop: "clamp(32px, 5vw, 56px)", marginBottom: 20 }}>
          {!hasFilters ? (
            <>
              All <em>candidates</em>
            </>
          ) : noMatches ? (
            <>
              No <em>candidates</em> found
            </>
          ) : (
            <>
              {count} <em>{headingFor(count).noun}</em>
              {headingFor(count).tail ? ` ${headingFor(count).tail}` : ""}
            </>
          )}
        </h2>
        {noMatches && (
          <p style={{ margin: "-8px 0 20px", fontSize: 14.5, color: "#64748B" }}>
            Nothing fits {fallbackWhat.noun}
            {fallbackWhat.tail ? ` ${fallbackWhat.tail}` : ""} right now.
          </p>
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
              {isFromPosting && seat.role && <span className="src">from posting</span>}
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
              {isFromPosting && seat.city && <span className="src">from posting</span>}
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

              {looser.length > 0 && (
                <div className="fcr-none-near">
                  <span className="fcr-none-k">Closest options</span>
                  <div className="fcr-none-chips">
                    {looser.map((l) => (
                      <button key={l.label} type="button" className="fcr-none-chip" onClick={() => onUpdateSeat(l.patch)}>
                        {l.label} <b>{l.n} {l.n === 1 ? "candidate" : "candidates"}</b>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="fcr-none-actions">
              <Link href="/submit-job" className="fcr-none-btn is-primary">
                Submit an open position
              </Link>
              <button type="button" className="fcr-none-clear" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          </div>
        )}

        <div className="fc-cards-grid fcr-grid">
          {results.map(({ candidate: c, notes, warn }) => {
            const isUnlocked = unlockedIds.includes(c.id);
            return (
              <CandidateDossierCard
                key={c.id}
                c={c}
                notes={notes}
                warn={warn}
                quiet={isUnlocked}
                actionLabel={isUnlocked ? "Open resume" : "Show full resume"}
                action={{ onClick: () => (isUnlocked ? onSelectCandidate(c) : onOpenGateModal(c)) }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
