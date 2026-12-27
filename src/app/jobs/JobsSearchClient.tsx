"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import "@/app/find-candidates/find-candidates.css";
import "./jobs-redesign.css";
import { trust } from "@/data";
import { TypingPhrase } from "@/components/TypingPhrase";
import { OrionApiError, type JobsQuery } from "@/lib/orion-api";
import { apiJobToView, type JobView } from "@/lib/job-view";
import { SearchSelect } from "@/components/SearchSelect";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { JobListCard } from "./components/JobListCard";
import { JobSeatPane } from "./components/JobSeatPane";
import { loadJobDetail, useLiveJobs } from "./components/useLiveJobs";
import {
  EXPERIENCE_OPTIONS,
  JOB_PAY_FLOORS,
  JOB_ROLE_OPTIONS,
  jobFiltersToQuery,
  readJobFilters,
  writeJobFilters,
  type Exp,
  type JobFilterState,
} from "./components/jobFilters";

const PAGE_SIZE = 20;

type Sort = "newest" | "salary" | "title";
const SORTS: Sort[] = ["newest", "salary", "title"];

/** Phrases the hero heading types out, one after the other (same pattern as /find-candidates) */
const JOB_PHRASES = ["attorney role", "paralegal role", "finance role", "executive role", "leadership role"];

const STATE_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT",
  delaware: "DE", "district of columbia": "DC", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL",
  indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD",
  massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT",
  nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY",
  "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA",
  "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT",
  vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY",
};

/** The location box: "City, ST" -> city + state; "TX" or "Texas" -> state; "remote" -> remote only; anything else -> city. */
export function parseLocation(raw: string): { city?: string; state?: string; remote?: boolean } {
  const l = raw.trim();
  if (!l) return {};
  if (/^remote$/i.test(l)) return { remote: true };
  const m = l.match(/^(.+?),\s*([A-Za-z]{2})$/);
  if (m) return { city: m[1].trim(), state: m[2].toUpperCase() };
  if (/^[A-Za-z]{2}$/.test(l)) return { state: l.toUpperCase() };
  const byName = STATE_NAMES[l.toLowerCase()];
  if (byName) return { state: byName };
  return { city: l };
}

const Caret = () => (
  <svg className="jb-caret" viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="2.5 4.5 6 8 9.5 4.5" />
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

// Reads the query string in its own Suspense boundary so the page itself prerenders as static HTML.
function ParamsReader({ onParams }: { onParams: (qs: string) => void }) {
  const sp = useSearchParams();
  const qs = sp.toString();
  useEffect(() => {
    onParams(qs);
  }, [qs, onParams]);
  return null;
}

type Patch = Partial<JobFilterState> & { job?: string | null };

export function JobsSearchClient() {
  const router = useRouter();

  // The URL is the source of truth. null = the URL has not been read yet (no request is sent before that).
  const [qs, setQs] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pinned, setPinned] = useState<{ id: string; status: "ok" | "closed" | "error"; view?: JobView } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const firstParams = useRef(true);

  const params = useMemo(() => new URLSearchParams(qs ?? ""), [qs]);
  const filters = useMemo(() => readJobFilters(params), [params]);
  const { role, city, loc, exp, payK, office, q, sort } = filters;
  const jobRaw = params.get("job");
  const jobParam = jobRaw && /^\d+$/.test(jobRaw) ? jobRaw : null;

  const onParams = useCallback((next: string) => {
    setQs(next);
    const j = new URLSearchParams(next).get("job");
    const jid = j && /^\d+$/.test(j) ? j : null;
    if (jid) {
      setActiveId(jid);
      if (firstParams.current && window.innerWidth < 1024) setSheetOpen(true);
    }
    firstParams.current = false;
  }, []);

  /** Writes the new filters to the URL (replace unless asked to push) and uses them right away. */
  const update = (patch: Patch, opts: { push?: boolean } = {}) => {
    const { job, ...f } = patch;
    const next = writeJobFilters({ ...filters, ...f }, "job" in patch ? job : null).toString();
    setQs(next);
    const url = next ? `/jobs?${next}` : "/jobs";
    if (opts.push) router.push(url, { scroll: false });
    else router.replace(url, { scroll: false });
  };

  const clearAll = () => update({ q: "", role: "", city: "", loc: "", exp: "", payK: null, office: "", sort: "newest" });

  // The request: one GET /jobs per distinct URL state
  const apiQuery: JobsQuery | null = useMemo(
    () => (qs === null ? null : jobFiltersToQuery({ role, city, loc, exp, payK, office, q, sort }, parseLocation)),
    [qs, role, city, loc, exp, payK, office, q, sort],
  );

  const live = useLiveJobs(apiQuery, PAGE_SIZE);

  // ?job=<id> that is not in the loaded list: fetch it and pin it (404 = closed)
  const inList = !!jobParam && live.jobs.some((j) => j.id === jobParam);
  const pinnedId = pinned?.id;
  useEffect(() => {
    if (!jobParam || live.loading || inList || pinnedId === jobParam) return;
    let stale = false;
    loadJobDetail(jobParam)
      .then((d) => {
        if (stale) return;
        const view = apiJobToView(d);
        view.descriptionHtml = d.description_html || undefined;
        setPinned({ id: jobParam, status: "ok", view });
      })
      .catch((err) => {
        if (stale) return;
        setPinned({ id: jobParam, status: err instanceof OrionApiError && err.status === 404 ? "closed" : "error" });
      });
    return () => {
      stale = true;
    };
  }, [jobParam, live.loading, inList, pinnedId]);

  const pinnedView = jobParam && pinned?.id === jobParam && pinned.status === "ok" && !inList ? pinned.view ?? null : null;
  const closedNotice = !!jobParam && pinned?.id === jobParam && pinned.status === "closed" && !inList;
  const shown: JobView[] = pinnedView ? [pinnedView, ...live.jobs] : live.jobs;
  const waiting = !!activeId && activeId === jobParam && !shown.some((j) => j.id === activeId) && (live.loading || pinned?.id !== jobParam);
  const active: JobView | null = waiting ? null : shown.find((j) => j.id === activeId) || shown[0] || null;
  const sheetVisible = sheetOpen && !!active && !(jobParam && activeId === jobParam && active.id !== jobParam);

  // lock page scroll while the mobile sheet is open; Escape closes it
  useEffect(() => {
    if (!sheetVisible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [sheetVisible]);

  const select = (j: JobView) => {
    setActiveId(j.id);
    update({ job: j.id });
    if (window.innerWidth < 1024) setSheetOpen(true);
  };

  const activeFilters =
    (office ? 1 : 0) + (payK !== null ? 1 : 0) + (exp ? 1 : 0) + (role ? 1 : 0) + (city ? 1 : 0) + (loc ? 1 : 0) + (sort !== "newest" ? 1 : 0);
  const hasSearch = !!q;

  const globalTotal = live.filters ? Math.max(0, live.filters.role_family.reduce((n, f) => n + f.count, 0) - live.removed) : null;

  const place = city || loc;
  const subject = role || q;
  const heading = subject
    ? `${subject.charAt(0).toUpperCase()}${subject.slice(1)} jobs${place ? ` in ${place}` : ""}`
    : place
      ? `Legal jobs in ${place}`
      : "All open positions";

  return (
    <div className="jb">
      <Suspense fallback={null}>
        <ParamsReader onParams={onParams} />
      </Suspense>

      {/* HERO: same look as the /find-candidates hero (eyebrow, typed heading, lead). The filters sit right under it. */}
      <section className="emp-luxury-hero-sec fc-luxury-hero-sec jb-fc-hero" aria-labelledby="jb-h1">
        <div className="wrap jb-fc-wrap">
          <div className="fc-eyebrow-wrap">
            <div className="hero-eyebrow-capsule">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span>
                {globalTotal !== null
                  ? `${globalTotal.toLocaleString("en-US")} open ${globalTotal === 1 ? "position" : "positions"}`
                  : "Open positions nationwide"}
              </span>
            </div>
          </div>

          <h1 id="jb-h1" className="hero-display-h1 fc-hero-h1 jb-fc-h1">
            Your next <TypingPhrase phrases={JOB_PHRASES} />
            <br className="tp-br" />
            could be <span className="hero-accent-serif">one search away</span>
          </h1>

          <p className="hero-lead-p fc-hero-lead jb-fc-lead">
            Lateral open positions at boutique and mid-size firms. Our team screens every open position before it
            reaches you.
          </p>

        </div>
      </section>

      {/* RESULTS */}
      <section className="jb-results" id="results" aria-labelledby="jb-h2">
        <div className="jb-wrap" ref={resultsRef}>
          {/* toolbar */}
          <div className="jb-bar">
            <div className="jb-bar-head">
              <div>
                <h2 id="jb-h2" className="jb-h2">
                  {heading}
                </h2>
                <p className="jb-count">
                  {live.loading ? (
                    "Loading jobs…"
                  ) : live.failed ? (
                    "Jobs unavailable"
                  ) : (
                    <>
                      <b>{live.total.toLocaleString("en-US")}</b> {live.total === 1 ? "job" : "jobs"}
                    </>
                  )}
                  {loc && (
                    <button type="button" className="jb-chip" onClick={() => update({ loc: "" })} aria-label={`Remove location ${loc}`}>
                      {loc} <span aria-hidden="true">×</span>
                    </button>
                  )}
                  {(hasSearch || activeFilters > 0) && (
                    <button type="button" className="jb-clear" onClick={clearAll}>
                      Clear all
                    </button>
                  )}
                </p>
              </div>
              <label className="jb-sort">
                <span className="jb-sort-k">Sort by</span>
                <span className="jb-sort-v">
                  <select value={sort} onChange={(e) => update({ sort: e.target.value as JobFilterState["sort"] })} aria-label="Sort by">
                    <option value="newest">Newest first</option>
                    <option value="salary">Highest pay</option>
                    <option value="title">Title (A to Z)</option>
                  </select>
                  <Caret />
                </span>
              </label>
            </div>
            <div className="jb-filters jb-api-five" role="group" aria-label="Filter jobs">
              <div className={`jb-f jb-f-search${role ? " is-set" : ""}`}>
                <span className="jb-f-k">Role</span>
                <span className="jb-f-v">
                  <SearchSelect
                    variant="compact"
                    options={JOB_ROLE_OPTIONS}
                    value={role}
                    onChange={(v) => update({ role: v, q: "" })}
                    placeholder="Any role"
                    searchPlaceholder="Search roles"
                    emptyText="No matching role"
                    ariaLabel="Role"
                    clearable
                  />
                </span>
              </div>
              <div className={`jb-f jb-f-search${city ? " is-set" : ""}`}>
                <span className="jb-f-k">City</span>
                <span className="jb-f-v">
                  <SearchSelect
                    variant="compact"
                    options={US_CITY_OPTIONS}
                    value={city}
                    onChange={(v) => update({ city: v, loc: "" })}
                    placeholder="Any city"
                    searchPlaceholder="Search cities"
                    emptyText="No matching city"
                    ariaLabel="City"
                    clearable
                  />
                </span>
              </div>
              <div className={`jb-f jb-f-search${exp ? " is-set" : ""}`}>
                <span className="jb-f-k">Experience</span>
                <span className="jb-f-v">
                  <SearchSelect
                    variant="compact"
                    searchable={false}
                    options={EXPERIENCE_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
                    value={exp}
                    onChange={(v) => update({ exp: v as Exp })}
                    defaultValue=""
                    ariaLabel="Experience"
                  />
                </span>
              </div>
              <div className={`jb-f jb-f-search${payK !== null ? " is-set" : ""}`}>
                <span className="jb-f-k">Pay range</span>
                <span className="jb-f-v">
                  <SearchSelect
                    variant="compact"
                    searchable={false}
                    options={[
                      { value: "", label: "Any pay" },
                      ...(payK !== null && !JOB_PAY_FLOORS.includes(payK) ? [{ value: String(payK), label: `$${payK}k+ a year` }] : []),
                      ...JOB_PAY_FLOORS.map((n) => ({ value: String(n), label: `$${n}k+ a year` })),
                    ]}
                    value={payK === null ? "" : String(payK)}
                    onChange={(v) => update({ payK: v ? Number(v) : null })}
                    defaultValue=""
                    ariaLabel="Pay range, yearly base"
                  />
                </span>
              </div>
              <div className={`jb-f jb-f-search${office ? " is-set" : ""}`}>
                <span className="jb-f-k">Work mode</span>
                <span className="jb-f-v">
                  <SearchSelect
                    variant="compact"
                    searchable={false}
                    options={[
                      { value: "", label: "Any work mode" },
                      { value: "true", label: "Remote" },
                      { value: "false", label: "On-site or hybrid" },
                    ]}
                    value={office}
                    onChange={(v) => update({ office: v as JobFilterState["office"] })}
                    defaultValue=""
                    ariaLabel="Work mode"
                  />
                </span>
              </div>
            </div>
          </div>

          {closedNotice && (
            <p className="jb-api-notice" role="status">
              That position has closed. Here are the open positions.
            </p>
          )}

          {live.loading ? (
            <div className="jb-split">
              <div className="jb-list" role="status" aria-busy="true" aria-label="Loading jobs">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="jb-skel" aria-hidden="true">
                    <span className="jb-skel-bar is-k" />
                    <span className="jb-skel-bar is-t" />
                    <span className="jb-skel-bar is-m" />
                    <span className="jb-skel-bar is-p" />
                    <span className="jb-skel-bar is-f" />
                  </div>
                ))}
              </div>
              <div className="jb-pane" />
            </div>
          ) : live.failed ? (
            <div className="jb-empty" role="alert">
              <h3>We couldn&apos;t load the jobs.</h3>
              <p>{live.errorMessage}</p>
              <div className="jb-empty-actions">
                <button type="button" className="jb-btn is-dark" onClick={live.retry}>
                  Try again
                </button>
                <Link href="/upload-resume" className="jb-btn is-line">
                  Submit your resume
                </Link>
              </div>
            </div>
          ) : shown.length === 0 ? (
            <div className="jb-empty">
              <h3>No open position matches that search yet.</h3>
              <p>New open positions come in every week. Submit your resume and our team will reach out when one fits.</p>
              <div className="jb-empty-actions">
                <button type="button" className="jb-btn is-dark" onClick={clearAll}>
                  See all open positions
                </button>
                <Link href="/upload-resume" className="jb-btn is-line">
                  Submit your resume
                </Link>
              </div>
            </div>
          ) : (
            <div className="jb-split">
              <div className="jb-list">
                {shown.map((j) => (
                  <JobListCard key={j.id} job={j} selected={active?.id === j.id} onSelect={select} />
                ))}

                {live.hasMore && (
                  <button type="button" className="jb-more" onClick={live.loadMore} disabled={live.loadingMore}>
                    {live.loadingMore
                      ? "Loading…"
                      : `Show ${Math.min(PAGE_SIZE, Math.max(1, live.total - live.jobs.length))} more open positions`}
                    <span>
                      {live.jobs.length.toLocaleString("en-US")} of {live.total.toLocaleString("en-US")}
                    </span>
                  </button>
                )}

                <div className="jb-listnote">
                  <p>
                    <b>Every open position is screened by our team</b> before it
                    reaches you.
                  </p>
                  <Link href="/upload-resume">Submit your resume →</Link>
                </div>
              </div>

              <div className="jb-pane">{active && <JobSeatPane key={active.id} job={active} />}</div>
            </div>
          )}
        </div>
      </section>

      {/* CLOSING */}
      <section className="jb-closing" aria-labelledby="jb-cl-h">
        <div className="jb-wrap">
          <div className="jb-cl-card">
            <div className="jb-cl-copy">
              <span className="jb-cl-k">Matched by our team</span>
              <h2 id="jb-cl-h">
                Don’t see the right open position? <em>Let our team bring it to you.</em>
              </h2>
              <ul>
                <li>
                  <Check /> Roles matched to your experience
                </li>
                <li>
                  <Check /> Free for candidates, always
                </li>
                <li>
                  <Check /> {trust.rating} on Google, {trust.reviews} reviews
                </li>
              </ul>
            </div>
            <div className="jb-cl-actions">
              <Link href="/upload-resume" className="jb-btn is-primary">
                Submit your resume
              </Link>
              <Link href="/salary-check" className="jb-btn is-ghost">
                Check your salary
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MOBILE SHEET */}
      {sheetVisible && active && (
        <div className="jb-sheet" role="dialog" aria-modal="true" aria-label={active.title}>
          <JobSeatPane key={active.id} job={active} onClose={() => setSheetOpen(false)} />
        </div>
      )}
    </div>
  );
}
