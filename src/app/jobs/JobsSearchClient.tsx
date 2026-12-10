"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import "@/app/find-candidates/find-candidates.css";
import "./jobs-redesign.css";
import { trust } from "@/data";
import { TypingPhrase } from "@/components/TypingPhrase";
import { OrionApiError, type JobsQuery } from "@/lib/orion-api";
import { apiJobToView, practiceAreaLabel, roleFamilyLabel, type JobView } from "@/lib/job-view";
import { JobListCard } from "./components/JobListCard";
import { JobSeatPane } from "./components/JobSeatPane";
import { loadJobDetail, useLiveJobs } from "./components/useLiveJobs";
import { composeJobQuery, parseJobQuery } from "./components/parseJobQuery";

const PAGE_SIZE = 20;

type Sort = "newest" | "salary" | "title";
const SORTS: Sort[] = ["newest", "salary", "title"];

const NARROW_Q = "(max-width: 640px)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW_Q);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Phrases the hero heading types out, one after the other (same pattern as /find-candidates) */
const JOB_PHRASES = ["attorney role", "paralegal role", "finance role"];
const PAY_OPTIONS = [110, 130, 150];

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

type Patch = Partial<Record<"q" | "l" | "area" | "role" | "remote" | "pay" | "sort" | "job", string | null>>;

export function JobsSearchClient() {
  const router = useRouter();

  // The URL is the source of truth. null = the URL has not been read yet (no request is sent before that).
  const [qs, setQs] = useState<string | null>(null);
  // The hero search box: one plain-language line, read into q / l / remote / pay on submit
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  // Phones get a shorter example so the placeholder stays on one line
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_Q).matches, () => false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pinned, setPinned] = useState<{ id: string; status: "ok" | "closed" | "error"; view?: JobView } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const firstParams = useRef(true);
  const lastQL = useRef("");

  const params = useMemo(() => new URLSearchParams(qs ?? ""), [qs]);
  const q = params.get("q") || "";
  const l = params.get("l") || "";
  const area = params.get("area") || "";
  const role = params.get("role") || "";
  const remoteParam = params.get("remote");
  const payK = Number(params.get("pay")) > 0 ? Number(params.get("pay")) : null;
  const sortRaw = params.get("sort");
  const sort: Sort = SORTS.includes(sortRaw as Sort) ? (sortRaw as Sort) : "newest";
  const jobRaw = params.get("job");
  const jobParam = jobRaw && /^\d+$/.test(jobRaw) ? jobRaw : null;

  const onParams = useCallback((next: string) => {
    setQs(next);
    const p = new URLSearchParams(next);
    const composed = composeJobQuery(p.get("q") || "", p.get("l") || "", p.get("remote") === "true", Number(p.get("pay")) > 0 ? Number(p.get("pay")) : null);
    // keep what the visitor is typing unless the URL's own search changed
    if (composed !== lastQL.current || firstParams.current) {
      setText(composed);
      lastQL.current = composed;
    }
    const j = p.get("job");
    const jid = j && /^\d+$/.test(j) ? j : null;
    if (jid) {
      setActiveId(jid);
      if (firstParams.current && window.innerWidth < 1024) setSheetOpen(true);
    }
    firstParams.current = false;
  }, []);

  /** Writes the new state to the URL (replace unless asked to push) and uses it right away. */
  const update = (patch: Patch, opts: { push?: boolean } = {}) => {
    const p = new URLSearchParams(qs ?? "");
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === undefined || v === "") p.delete(k);
      else p.set(k, v);
    }
    if (!("job" in patch)) p.delete("job"); // a new search drops the pinned job
    const next = p.toString();
    setQs(next);
    const composed = composeJobQuery(p.get("q") || "", p.get("l") || "", p.get("remote") === "true", Number(p.get("pay")) > 0 ? Number(p.get("pay")) : null);
    if (!("q" in patch) && !("l" in patch)) setText(composed);
    lastQL.current = composed;
    const url = next ? `/jobs?${next}` : "/jobs";
    if (opts.push) router.push(url, { scroll: false });
    else router.replace(url, { scroll: false });
  };

  // One line tall until the text wraps, then grow (max 168px), same as the find-candidates box
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [text, narrow]);

  const runSearch = () => {
    const s = parseJobQuery(text);
    update(
      { q: s.q || null, l: s.l || null, remote: s.remote ? "true" : null, pay: s.payK ? String(s.payK) : null },
      { push: true },
    );
    window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const clearAll = () => update({ q: null, l: null, area: null, role: null, remote: null, pay: null, sort: null });

  // The request: one GET /jobs per distinct URL state
  const loc = parseLocation(l);
  const apiQuery: JobsQuery | null = useMemo(() => {
    if (qs === null) return null;
    const lo = parseLocation(l);
    const remote = lo.remote ? true : remoteParam === "true" ? true : remoteParam === "false" ? false : undefined;
    return {
      q: q || undefined,
      role_family: role || undefined,
      practice_area: area || undefined,
      state: lo.state,
      city: lo.city,
      remote,
      salary_min: payK ? payK * 1000 : undefined,
      sort: sort === "newest" ? undefined : sort,
    };
  }, [qs, q, l, role, area, remoteParam, payK, sort]);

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

  const remoteValue = loc.remote ? "true" : remoteParam === "true" || remoteParam === "false" ? remoteParam : "";
  const activeFilters =
    (remoteValue ? 1 : 0) + (payK !== null ? 1 : 0) + (area ? 1 : 0) + (role ? 1 : 0) + (sort !== "newest" ? 1 : 0);
  const hasSearch = !!(q || l);

  const globalTotal = live.filters ? live.filters.role_family.reduce((n, f) => n + f.count, 0) : null;

  const withCurrent = (list: { value: string; count: number }[] | undefined, cur: string) =>
    cur && !(list || []).some((f) => f.value === cur) ? [...(list || []), { value: cur, count: -1 }] : list || [];
  const areaOptions = withCurrent(live.filters?.practice_area, area);
  const roleOptions = withCurrent(live.filters?.role_family, role);

  const heading = q
    ? `${q.charAt(0).toUpperCase()}${q.slice(1)} jobs${l ? ` in ${l}` : ""}`
    : l
      ? `Legal jobs in ${l}`
      : "All open positions";

  return (
    <div className="jb">
      <Suspense fallback={null}>
        <ParamsReader onParams={onParams} />
      </Suspense>

      {/* HERO + SEARCH: same look as the /find-candidates hero (eyebrow, typed heading, one-line search box) */}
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
            Lateral open positions at boutique and mid-size firms. Our team screens every open position, and your name
            stays private until you say yes.
          </p>

          <div className={`fc-box-wrap${focused ? " is-focused" : ""}`}>
            <form className="fc-box" role="search" aria-label="Search jobs" onSubmit={submit}>
              <label htmlFor="jb-hero-q" className="jb-sr">
                Describe the job you want
              </label>
              <textarea
                ref={taRef}
                id="jb-hero-q"
                className="fc-box-input"
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    runSearch();
                  }
                }}
                placeholder={narrow ? "What job are you looking for?" : "What job are you looking for? e.g. Litigation paralegal in Houston, remote"}
              />
              <button type="submit" className="fc-box-submit" disabled={!text.trim() && !hasSearch} aria-label="Find jobs">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </form>
          </div>

          <ul className="fc-reassure jb-fc-reassure" aria-label="About these jobs">
            <li>
              <Check />
              <span>Pay shown when the firm shares it</span>
            </li>
            <li>
              <Check />
              <span>Your name stays private</span>
            </li>
            <li className="fc-rm-m">
              <Check />
              <span>Always free for candidates</span>
            </li>
          </ul>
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
                  {(hasSearch || activeFilters > 0) && (
                    <button type="button" className="jb-clear" onClick={clearAll}>
                      Clear all
                    </button>
                  )}
                </p>
              </div>
            </div>
            <div className="jb-filters jb-api-five" role="group" aria-label="Filter jobs">
              <label className={`jb-f${remoteValue ? " is-set" : ""}`}>
                <span className="jb-f-k">Office</span>
                <span className="jb-f-v">
                  <select value={remoteValue} onChange={(e) => update({ remote: e.target.value || null })} aria-label="Office">
                    <option value="">Any office</option>
                    <option value="true">Remote</option>
                    <option value="false">On-site or hybrid</option>
                  </select>
                  <Caret />
                </span>
              </label>
              <label className={`jb-f${payK !== null ? " is-set" : ""}`}>
                <span className="jb-f-k">Base pay (yearly)</span>
                <span className="jb-f-v">
                  <select value={payK === null ? "" : String(payK)} onChange={(e) => update({ pay: e.target.value || null })} aria-label="Base pay, yearly">
                    <option value="">Any pay</option>
                    {payK !== null && !PAY_OPTIONS.includes(payK) && <option value={String(payK)}>${payK}k+ a year</option>}
                    {PAY_OPTIONS.map((n) => (
                      <option key={n} value={String(n)}>
                        ${n}k+ a year
                      </option>
                    ))}
                  </select>
                  <Caret />
                </span>
              </label>
              <label className={`jb-f${area ? " is-set" : ""}`}>
                <span className="jb-f-k">Practice area</span>
                <span className="jb-f-v">
                  <select value={area} onChange={(e) => update({ area: e.target.value || null })} aria-label="Practice area">
                    <option value="">Any practice area</option>
                    {areaOptions.map((f) => (
                      <option key={f.value} value={f.value}>
                        {practiceAreaLabel(f.value)}
                        {f.count >= 0 ? ` (${f.count.toLocaleString("en-US")} open)` : ""}
                      </option>
                    ))}
                  </select>
                  <Caret />
                </span>
              </label>
              <label className={`jb-f${role ? " is-set" : ""}`}>
                <span className="jb-f-k">Role family</span>
                <span className="jb-f-v">
                  <select value={role} onChange={(e) => update({ role: e.target.value || null })} aria-label="Role family">
                    <option value="">All</option>
                    {roleOptions.map((f) => (
                      <option key={f.value} value={f.value}>
                        {roleFamilyLabel(f.value)}
                        {f.count >= 0 ? ` (${f.count.toLocaleString("en-US")} open)` : ""}
                      </option>
                    ))}
                  </select>
                  <Caret />
                </span>
              </label>
              <label className={`jb-f${sort !== "newest" ? " is-set" : ""}`}>
                <span className="jb-f-k">Sort by</span>
                <span className="jb-f-v">
                  <select value={sort} onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })} aria-label="Sort by">
                    <option value="newest">Newest first</option>
                    <option value="salary">Highest pay</option>
                    <option value="title">Title (A to Z)</option>
                  </select>
                  <Caret />
                </span>
              </label>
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
              <p>New open positions come in every week. Submit your resume in confidence and our team will reach out when one fits.</p>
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
                    <b>No firm sees your name until you say yes.</b> Every open position is screened by our team before it
                    reaches you.
                  </p>
                  <Link href="/upload-resume">Submit your resume in confidence →</Link>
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
              <span className="jb-cl-k">Confidential matching</span>
              <h2 id="jb-cl-h">
                Don’t see the right open position? <em>Let our team bring it to you.</em>
              </h2>
              <ul>
                <li>
                  <Check /> Your current firm is never contacted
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
                Submit your resume in confidence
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
