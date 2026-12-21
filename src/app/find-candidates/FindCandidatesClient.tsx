"use client";

import React, { useState, useLayoutEffect, useRef, useCallback, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "./find-candidates.css";
import {
  LEAD_KEY,
  LAST_QUERY_KEY,
  parseLead,
  readStorage,
  writeStorage,
  resumeHref,
} from "@/app/candidate/[slug]/CandidateResumeClient";
import { roles, cities } from "@/data";
import {
  OrionApiError,
  cacheUnlock,
  friendlyError,
  getTeaserPage,
  readCachedUnlock,
  saveLastTeasers,
  pdfUrl,
  searchTeasers,
  unlockTeaser,
  type SearchResponse,
  type Teaser,
  type UnlockResponse,
} from "@/lib/orion-api";

import { sendLeadToCrm } from "@/lib/crm-lead";

import { ParsedSeat, parseSeatInput } from "./candidateData";

import { HeroLuxuryAskSection } from "./components/HeroLuxuryAskSection";
import { ScreenResults } from "./components/ScreenResults";
import { ScreenProfile } from "./components/ScreenProfile";
import { FcProcess } from "./components/FcProcess";
import { WorkEmailGateModal } from "./components/WorkEmailGateModal";
import { CustomSearchModal, type CustomSearchTrigger } from "./components/CustomSearchModal";
import { TermsSignatureModal } from "./components/TermsSignatureModal";
import { ToastNotification } from "./components/ToastNotification";
import { TeaserCard } from "./components/TeaserCard";
import { teaserToSummary, type CandidateSummary } from "./components/candidateSummary";

const EMPTY_SEAT: ParsedSeat = { role: null, city: null, years: "any", mode: "any", pay: null };
const isEmptySeat = (s: ParsedSeat) =>
  !s.role && (!s.city || s.city === "any") && s.years === "any" && s.mode === "any" && !s.pay;
const PILL_DEBOUNCE_MS = 700;
const PAGE_SIZE = 9;
// Custom search modal: session keys and thresholds (auto-open at most once per session, never after a sent request)
const CS_SHOWN_KEY = "orion_cs_modal_shown";
const CS_SENT_KEY = "orion_cs_modal_sent";
const CS_OPENED_KEY = "orion_cs_opened"; // distinct resume ids opened this session (survives the trip to /candidate/<id>)
const CS_RETURN_KEY = "orion_cs_return"; // time we sent the visitor to a resume page; read when the list loads again
const CS_RETURN_MAX_MS = 30 * 60 * 1000;
const CS_RESUMES_NEEDED = 3;
const CS_PAGE_CHANGES_NEEDED = 2;
const markLeavingForResume = () => {
  writeStorage(CS_RETURN_KEY, String(Date.now()));
};
function readOpened(): string[] {
  try {
    const v = JSON.parse(readStorage(CS_OPENED_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const UNLOCK_FAIL_MSG = "We couldn't open that resume just now. Please try again.";

/** Plain-English query built from the filter pills (sent to the API's /search). */
function composeQuery(seat: ParsedSeat): string {
  const role = seat.role ? roles.find((r) => r.slug === seat.role)?.name : undefined;
  let q = role || "attorney or paralegal";
  const city = seat.city && seat.city !== "any" ? cities.find((c) => c.slug === seat.city) : undefined;
  if (city) q += ` in ${city.name}, ${city.state}`;
  if (seat.years !== "any") q += `, ${seat.years} years of experience`;
  if (seat.mode !== "any") q += `, ${seat.mode}`;
  if (seat.pay) q += `, up to $${seat.pay}k base salary`;
  return q;
}

/**
 * Reports the ?q= in the URL each time it changes. Next keeps this page mounted while the visitor is on another
 * page, so a second search from the homepage hero only arrives as a new ?q= and never remounts the page.
 * Lives in its own Suspense boundary (useSearchParams) so the rest of the page is still prerendered.
 */
function UrlQueryWatcher({ onQuery }: { onQuery: (q: string | null) => void }) {
  const q = useSearchParams().get("q");
  useEffect(() => {
    onQuery(q);
  }, [q, onQuery]);
  return null;
}

export function FindCandidatesClient() {
  const router = useRouter();
  // Remounts the hero ask box so it shows the query that came in through the URL
  const [heroKey, setHeroKey] = useState(0);

  // "stream" (teaser list) | "profile" (one unlocked resume)
  const [viewMode, setViewMode] = useState<"stream" | "profile">("stream");

  // Hero text + display-only filter pills
  const [promptText, setPromptText] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [seat, setSeat] = useState<ParsedSeat>(EMPTY_SEAT);

  // API state
  const [search, setSearch] = useState<SearchResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [paging, setPaging] = useState(false);
  // True while the list is the default one (no search typed, no filters set)
  const [browsing, setBrowsing] = useState(false);
  const [unlocked, setUnlocked] = useState<Record<string, UnlockResponse>>({});
  const [activeTeaserId, setActiveTeaserId] = useState<string | null>(null);
  const [gateTeaser, setGateTeaser] = useState<Teaser | null>(null);

  const [lead, setLead] = useState<{ name: string; title: string; firm: string; email: string } | null>(null);
  const [termsModal, setTermsModal] = useState<{ open: boolean; candidate: CandidateSummary | null }>({
    open: false,
    candidate: null,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [csModal, setCsModal] = useState<{
    trigger: CustomSearchTrigger;
    searchText: string;
    lead: { name: string; email: string; firm: string } | null;
  } | null>(null);

  // Refs: request counter (stale guard), pill debounce timer, latest seat/query
  const reqId = useRef(0);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seatRef = useRef<ParsedSeat>(EMPTY_SEAT);
  const heroTextRef = useRef("");
  const lastQueryRef = useRef("");
  // The ?q= this page last searched for (set by every search and by an arrival), so the same URL never searches twice
  const handledQRef = useRef<string | null>(null);
  const opening = useRef(false);
  // Paging: latest search response (page 1 meta), cache of fetched pages (`search_id:page`), stale guard for page requests,
  // the page asked for through ?p= (applied once the search answers) and the last page that was shown.
  const searchRef = useRef<SearchResponse | null>(null);
  const pageCache = useRef<Map<string, SearchResponse>>(new Map());
  const pageReq = useRef(0);
  const pendingPage = useRef(1);
  const pageRef = useRef(1);
  const browsingRef = useRef(false);
  const goToPageRef = useRef<(n: number) => Promise<void>>(async () => {});
  const runSearchRef = useRef<(text: string) => Promise<void>>(async () => {});
  // Custom search modal bookkeeping
  const pagedCount = useRef(0); // user page changes since the last search
  const returnPending = useRef(false); // the visitor is coming back to the list from a resume
  const viewModeRef = useRef<"stream" | "profile">("stream");
  const gateOpenRef = useRef(false);
  const termsOpenRef = useRef(false);
  const csOpenRef = useRef(false);
  const leadRef = useRef<typeof lead>(null);
  const statusRef = useRef<"idle" | "loading" | "error" | "done">("idle");
  // Resumes whose unlock lead already went to the CRM in this tab are skipped by sendLeadToCrm (dedupe).

  const clearDebounce = () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  };
  useEffect(
    () => () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    },
    []
  );

  useEffect(() => {
    gateOpenRef.current = !!gateTeaser;
    termsOpenRef.current = termsModal.open;
    csOpenRef.current = !!csModal;
    leadRef.current = lead;
    statusRef.current = status;
  }, [gateTeaser, termsModal.open, csModal, lead, status]);

  const showView = useCallback((m: "stream" | "profile") => {
    viewModeRef.current = m;
    setViewMode(m);
  }, []);

  const openCustomSearch = useCallback((trigger: CustomSearchTrigger) => {
    const known = leadRef.current ?? parseLead(readStorage(LEAD_KEY));
    setCsModal({
      trigger,
      searchText: browsingRef.current ? "" : lastQueryRef.current || heroTextRef.current,
      lead: known ? { name: known.name, email: known.email, firm: known.firm } : null,
    });
  }, []);

  /** Automatic opening (resumes viewed, paging): once per session, never after a send, never over another modal or a resume. */
  const tryAutoOpen = useCallback(
    (trigger: CustomSearchTrigger) => {
      if (viewModeRef.current !== "stream") return;
      if (gateOpenRef.current || termsOpenRef.current || csOpenRef.current) return;
      if (readStorage(CS_SHOWN_KEY) === "1" || readStorage(CS_SENT_KEY) === "1") return;
      writeStorage(CS_SHOWN_KEY, "1");
      openCustomSearch(trigger);
    },
    [openCustomSearch],
  );

  // Next.js (Cache Components) hides this page instead of unmounting it when the visitor opens a resume page, and
  // re-runs these effects when the page is shown again. So "back on the list" is detected here: the flag was set
  // in doUnlock just before leaving. On a fresh mount the search is still running, so runSearch picks the flag up.
  useEffect(() => {
    const left = Number(readStorage(CS_RETURN_KEY));
    if (left) {
      writeStorage(CS_RETURN_KEY, "");
      if (Date.now() - left < CS_RETURN_MAX_MS) returnPending.current = true;
    }
    const t = setTimeout(() => {
      if (!returnPending.current || statusRef.current !== "done") return;
      returnPending.current = false;
      if (readOpened().length >= CS_RESUMES_NEEDED) tryAutoOpen("resumes-viewed");
    }, 0);
    return () => clearTimeout(t);
  }, [tryAutoOpen]);

  // A modal left open must not come back when the page is shown again after a navigation
  useLayoutEffect(
    () => () => {
      setCsModal(null);
    },
    [],
  );

  // Count a resume once (by teaser id). Kept in sessionStorage because opening a resume leaves this page.
  const rememberOpened = (id: string) => {
    const ids = readOpened();
    if (!ids.includes(id)) writeStorage(CS_OPENED_KEY, JSON.stringify([...ids, id]));
  };
  const openedCount = () => readOpened().length;

  const scrollToResults = (smooth: boolean) => {
    document
      .getElementById("results")
      ?.scrollIntoView({ behavior: smooth ? "smooth" : ("instant" as ScrollBehavior), block: "start" });
  };

  // Call /search. Only the newest request may update the page.
  const runSearch = useCallback(async (text: string) => {
    const q = text.trim().slice(0, 300);
    const id = ++reqId.current;
    pageReq.current++;
    pagedCount.current = 0;
    if (viewModeRef.current === "profile") returnPending.current = true;
    setPaging(false);
    lastQueryRef.current = q;
    handledQRef.current = q;
    const browse = q === composeQuery(EMPTY_SEAT) && !heroTextRef.current;
    browsingRef.current = browse;
    setBrowsing(browse);
    showView("stream");
    setStatus("loading");
    setErrorMessage(null);
    if (q && !browse) {
      writeStorage(LAST_QUERY_KEY, q);
      try {
        window.history.replaceState(null, "", `/find-candidates?q=${encodeURIComponent(q)}`);
      } catch {
        /* ignore */
      }
    }
    try {
      const res = await searchTeasers(q, PAGE_SIZE);
      if (id !== reqId.current) return;
      const teasers = Array.isArray(res.teasers) ? res.teasers : [];
      const next: SearchResponse = { ...res, teasers, relaxed: Array.isArray(res.relaxed) ? res.relaxed : [] };
      searchRef.current = next;
      pageCache.current = new Map([[`${next.search_id}:1`, next]]);
      pageRef.current = 1;
      setPage(1);
      setSearch(next);
      // Resumes already opened in this tab (same teaser ids) stay marked as opened
      const restored: Record<string, UnlockResponse> = {};
      for (const t of teasers) {
        const cached = readCachedUnlock(t.teaser_id);
        if (cached) restored[t.teaser_id] = cached;
      }
      setUnlocked(restored);
      saveLastTeasers(teasers);
      setStatus("done");
      // Deep link ?p=N: show that page of this fresh search (or its last page)
      const want = pendingPage.current;
      pendingPage.current = 1;
      if (want > 1 && (next.total_pages ?? 1) > 1) void goToPageRef.current(Math.min(want, next.total_pages ?? 1));
      // Back on the list after opening resumes (here or on a resume page): offer the custom search once 3 were opened
      if (returnPending.current) {
        returnPending.current = false;
        const ids = readOpened();
        if (ids.length >= CS_RESUMES_NEEDED) tryAutoOpen("resumes-viewed");
      }
    } catch (err) {
      if (id !== reqId.current) return;
      pendingPage.current = 1;
      searchRef.current = null;
      setSearch(null);
      setErrorMessage(friendlyError(err));
      setStatus("error");
    } finally {
      if (id === reqId.current) setIsReading(false);
    }
  }, [showView, tryAutoOpen]);

  // Show one page of the current search. Cached pages cost no request; the newest page request wins.
  const goToPage = useCallback(async (n: number) => {
    const base = searchRef.current;
    if (!base) return;
    const totalPages = Math.max(1, base.total_pages ?? 1);
    const target = Math.min(Math.max(1, Math.floor(n) || 1), totalPages);
    const show = (res: SearchResponse, pg: number) => {
      const teasers = Array.isArray(res.teasers) ? res.teasers : [];
      const merged: SearchResponse = {
        ...base,
        ...res,
        teasers,
        understood: res.understood ?? base.understood,
        relaxed: Array.isArray(res.relaxed) ? res.relaxed : base.relaxed,
        total_matches: res.total_matches ?? base.total_matches,
        total_pages: res.total_pages ?? base.total_pages,
      };
      searchRef.current = merged;
      pageRef.current = pg;
      setSearch(merged);
      setPage(pg);
      const restored: Record<string, UnlockResponse> = {};
      for (const t of teasers) {
        const cached = readCachedUnlock(t.teaser_id);
        if (cached) restored[t.teaser_id] = cached;
      }
      setUnlocked((prev) => ({ ...prev, ...restored }));
      saveLastTeasers(teasers);
      if (pg > 1 && lastQueryRef.current && !browsingRef.current) {
        try {
          window.history.replaceState(null, "", `/find-candidates?q=${encodeURIComponent(lastQueryRef.current)}&p=${pg}`);
        } catch {
          /* ignore */
        }
      } else if (pg === 1 && lastQueryRef.current && !browsingRef.current) {
        try {
          window.history.replaceState(null, "", `/find-candidates?q=${encodeURIComponent(lastQueryRef.current)}`);
        } catch {
          /* ignore */
        }
      }
    };

    const my = ++pageReq.current;
    const search_id = base.search_id;
    const key = `${search_id}:${target}`;
    const hit = pageCache.current.get(key);
    if (hit) {
      setPaging(false);
      show(hit, target);
      return;
    }
    const rid = reqId.current;
    const stale = () => my !== pageReq.current || rid !== reqId.current;
    setPaging(true);
    try {
      const res = await getTeaserPage(search_id, target, PAGE_SIZE);
      if (stale()) return;
      const teasers = Array.isArray(res.teasers) ? res.teasers : [];
      if (teasers.length === 0) {
        // Past the end: stay on the last page that has cards
        setPaging(false);
        const lastGood = Math.min(pageRef.current, totalPages);
        if (target !== lastGood) {
          const prevHit = pageCache.current.get(`${search_id}:${lastGood}`);
          if (prevHit) show(prevHit, lastGood);
        }
        setToastMessage("That page isn't available. Showing the last page with candidates.");
        return;
      }
      pageCache.current.set(key, res);
      setPaging(false);
      show(res, target);
    } catch (err) {
      if (stale()) return;
      setPaging(false);
      if (err instanceof OrionApiError && err.status === 404) {
        // This session no longer knows the search: run it again from page 1
        setToastMessage("Your results had expired, so we refreshed them.");
        void runSearchRef.current(lastQueryRef.current || heroTextRef.current);
      } else {
        setToastMessage(friendlyError(err, "search"));
      }
    }
  }, []);

  useEffect(() => {
    goToPageRef.current = goToPage;
    runSearchRef.current = runSearch;
  }, [goToPage, runSearch]);

  // Pager click: a change that really happened counts once; the 2nd one offers the custom search
  const handleUserPage = async (n: number) => {
    const before = pageRef.current;
    const rid = reqId.current;
    await goToPage(n);
    if (rid !== reqId.current || pageRef.current === before) return;
    pagedCount.current += 1;
    if (pagedCount.current === CS_PAGE_CHANGES_NEEDED) tryAutoOpen("paged");
  };

  const applySeat = (next: ParsedSeat) => {
    seatRef.current = next;
    setSeat(next);
  };

  // Hero box submit
  const handleSubmitPrompt = (text: string) => {
    const t = text.trim();
    clearDebounce();
    heroTextRef.current = t;
    setPromptText(t);
    applySeat({ ...EMPTY_SEAT, ...parseSeatInput(t) });
    setIsReading(true);
    void runSearch(t);
    scrollToResults(true);
  };

  // Arriving with ?q= (homepage or a refreshed tab): search at once, land on the results
  const [jumpToResults, setJumpToResults] = useState(0);
  const deepLinkDone = useRef(false);
  // Show a ?q= that arrived in the URL: fill the box, read the pills, run the search once
  const arriveWithQuery = useCallback(
    (text: string, page: number) => {
      pendingPage.current = page;
      handledQRef.current = text;
      heroTextRef.current = text;
      setPromptText(text);
      setHeroKey((k) => k + 1);
      applySeat({ ...EMPTY_SEAT, ...parseSeatInput(text) });
      void runSearch(text);
      setJumpToResults((n) => n + 1);
    },
    [runSearch]
  );
  useLayoutEffect(() => {
    if (deepLinkDone.current) return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("q")?.trim();
    deepLinkDone.current = true;
    if (!q) {
      document.documentElement.classList.remove("fc-q");
      // No search yet: still show a selection of candidates instead of an empty list
      void runSearch(composeQuery(EMPTY_SEAT));
      return;
    }
    const p = Number.parseInt(sp.get("p") || "", 10);
    arriveWithQuery(q.slice(0, 300), Number.isFinite(p) && p > 1 ? p : 1);
  }, [runSearch, arriveWithQuery]);

  // A new ?q= while this page is already mounted (second search from the homepage hero)
  const handleUrlQuery = useCallback(
    (raw: string | null) => {
      const text = raw?.trim().slice(0, 300);
      if (!text || !deepLinkDone.current || text === handledQRef.current) return;
      arriveWithQuery(text, 1);
    },
    [arriveWithQuery]
  );

  useLayoutEffect(() => {
    if (!jumpToResults) return;
    // Skeleton out, real page in (same commit, before paint), then land on the results
    document.documentElement.classList.remove("fc-q");
    scrollToResults(false);
  }, [jumpToResults]);

  // Pill change: update the pills now, re-search after the visitor stops changing them
  const handleUpdateSeat = (updated: Partial<ParsedSeat>) => {
    const next = { ...seatRef.current, ...updated };
    applySeat(next);
    clearDebounce();
    debounceTimer.current = setTimeout(() => {
      debounceTimer.current = null;
      void runSearch(composeQuery(seatRef.current));
    }, PILL_DEBOUNCE_MS);
  };

  const handleClearFilters = () => {
    clearDebounce();
    applySeat(EMPTY_SEAT);
    const hero = heroTextRef.current;
    if (hero) {
      void runSearch(hero);
    } else {
      void runSearch(composeQuery(EMPTY_SEAT));
    }
  };

  const handleRetry = () => {
    clearDebounce();
    void runSearch(lastQueryRef.current || heroTextRef.current);
  };

  // Unlock (records the open server side) and show the resume
  const doUnlock = async (t: Teaser, email: string) => {
    if (opening.current) return;
    opening.current = true;
    try {
      let told = false;
      const res = await unlockTeaser(t.teaser_id, email, {
        onPreparing: () => {
          if (told) return;
          told = true;
          setToastMessage("Preparing this resume. It takes a few seconds…");
        },
      });
      setUnlocked((prev) => ({ ...prev, [t.teaser_id]: { ...res, html: undefined } }));
      rememberOpened(t.teaser_id);
      // Verified and unlocked: go to the resume's own page, /candidate/<resume id>.
      // If this tab cannot store the resume for that page, keep it inline here instead.
      if (cacheUnlock(res)) {
        markLeavingForResume();
        router.push(resumeHref(t.teaser_id));
      } else {
        setActiveTeaserId(t.teaser_id);
        showView("profile");
        scrollToResults(true);
      }
    } catch (err) {
      setToastMessage(UNLOCK_FAIL_MSG);
      // 404: this session does not know the teaser; refresh the list
      if (err instanceof OrionApiError && err.status === 404) {
        void runSearch(lastQueryRef.current || heroTextRef.current);
      }
    } finally {
      opening.current = false;
    }
  };

  // "Show full resume" / "Open resume"
  const handleOpenTeaser = (t: Teaser) => {
    const stored = parseLead(readStorage(LEAD_KEY));
    const known = stored ?? (lead?.email ? lead : null);
    if (known) {
      if (!lead) setLead({ name: known.name, title: "Partner", firm: known.firm, email: known.email });
      void doUnlock(t, known.email);
    } else {
      setGateTeaser(t);
    }
  };

  // OTP verified: remember the lead for this tab, then unlock with the verified email
  const handleGateSuccess = (info: { email: string; firm: string; guessName: string }) => {
    const t = gateTeaser;
    if (!t) return;
    writeStorage(
      LEAD_KEY,
      JSON.stringify({ name: info.guessName, guessName: info.guessName, firm: info.firm, email: info.email })
    );
    setLead({ name: info.guessName, title: "Partner", firm: info.firm, email: info.email });
    setGateTeaser(null);
    // CRM copy of the verified lead: fire and forget, never blocks the resume (sendLeadToCrm never throws)
    void sendLeadToCrm({
      form: "unlock_popup",
      email: info.email,
      company: info.firm,
      name: info.guessName,
      search_query: lastQueryRef.current || heroTextRef.current,
      message: `Unlocked: ${t.headline || "Candidate"} (${t.teaser_id})`,
    });
    void doUnlock(t, info.email);
  };

  // "Sign the fee agreement" opens the signing page in a new tab. Record that the firm started signing.
  const handleSignClick = () => {
    if (!termsModal.candidate) return;
    const known = lead || parseLead(readStorage(LEAD_KEY));
    if (!known?.email) return;
    void sendLeadToCrm({
      form: "fee_agreement",
      email: known.email,
      company: known.firm,
      name: known.name,
      search_query: lastQueryRef.current || heroTextRef.current,
      message: `Opened the fee agreement signing page for candidate ${termsModal.candidate.id}`,
    });
  };

  const active = activeTeaserId ? unlocked[activeTeaserId] : undefined;
  const unlockedIds = Object.keys(unlocked);
  const others = (search?.teasers ?? []).filter((t) => t.teaser_id !== activeTeaserId);

  return (
    <div style={{ background: "#08142A", minHeight: "100vh", color: "#08142A" }}>
      <Suspense fallback={null}>
        <UrlQueryWatcher onQuery={handleUrlQuery} />
      </Suspense>
      {/* 1. LUXURY HERO WITH VIDEO BACKGROUND & THE SMART ASK BOX */}
      <HeroLuxuryAskSection
        key={heroKey}
        initialText={promptText}
        isReading={isReading}
        onSubmitPrompt={handleSubmitPrompt}
      />

      {/* 3. MAIN CANDIDATES STREAM OR FULL RESUME */}
      <div id="results" style={{ scrollMarginTop: 72, background: "#FAF9F5", borderBottom: "1px solid #E2E8F0", position: "relative", zIndex: 1 }}>
        {viewMode === "profile" && active ? (
          <ScreenProfile
            candidate={teaserToSummary(active)}
            seat={seat}
            isUnlocked
            isSigned={false}
            lead={lead}
            resumeDoc={{
              title: active.resume.title,
              location: active.resume.location,
              sections: active.resume.sections ?? [],
            }}
            pdfs={(active.pdfs ?? []).map((p) => ({ design: p.design, name: p.name, href: pdfUrl(p) }))}
            onBackToResults={() => {
              showView("stream");
              if (openedCount() >= CS_RESUMES_NEEDED) tryAutoOpen("resumes-viewed");
            }}
            onOpenTermsModal={(cand) => setTermsModal({ open: true, candidate: cand })}
            others={
              others.length > 0 ? (
                <div style={{ marginTop: 52 }}>
                  <h3 style={{ fontFamily: "var(--display)", fontSize: 22, color: "#08142A", margin: "0 0 16px" }}>
                    Others for this open role
                  </h3>
                  <div className="fc-cards-grid fcr-grid">
                    {others.map((t) => (
                      <TeaserCard
                        key={t.teaser_id}
                        teaser={t}
                        unlocked={!!unlocked[t.teaser_id]}
                        onOpen={() => handleOpenTeaser(t)}
                      />
                    ))}
                  </div>
                </div>
              ) : undefined
            }
          />
        ) : (
          <ScreenResults
            browsing={browsing}
            seat={seat}
            teasers={search?.teasers ?? []}
            totalMatches={search?.total_matches ?? 0}
            page={page}
            totalPages={search?.total_pages ?? 1}
            pageSize={PAGE_SIZE}
            paging={paging}
            onPage={(n) => void handleUserPage(n)}
            understood={search?.understood ?? null}
            relaxed={search?.relaxed ?? []}
            status={status}
            errorMessage={errorMessage}
            onRetry={handleRetry}
            unlockedIds={unlockedIds}
            onUpdateSeat={handleUpdateSeat}
            onClearFilters={handleClearFilters}
            onOpenTeaser={handleOpenTeaser}
            onRequestCandidate={() => openCustomSearch("few-results")}
          />
        )}
      </div>

      {/* 4. HOW IT WORKS + TERMS (DARK) AND CLOSING CALL CARD (LIGHT) */}
      <FcProcess />

      {/* 5. POPUP MODAL 1: WORK EMAIL GATE MODAL */}
      {gateTeaser && (
        <WorkEmailGateModal
          candidate={teaserToSummary(gateTeaser)}
          onClose={() => setGateTeaser(null)}
          onSuccess={handleGateSuccess}
        />
      )}

      {/* 6. POPUP MODAL 2: FEE AGREEMENT & LIVE E-SIGNATURE MODAL */}
      {termsModal.open && (
        <TermsSignatureModal
          candidate={termsModal.candidate}
          onClose={() => setTermsModal({ open: false, candidate: null })}
          onSignClick={handleSignClick}
        />
      )}

      {/* 6b. CUSTOM SEARCH MODAL (opened by resumes viewed, paging, or the "few results" section) */}
      {csModal && (
        <CustomSearchModal
          trigger={csModal.trigger}
          searchText={csModal.searchText}
          lead={csModal.lead}
          onClose={() => setCsModal(null)}
          onSent={() => writeStorage(CS_SENT_KEY, "1")}
        />
      )}

      {/* 7. FLOATING TOAST NOTIFICATION */}
      {toastMessage && <ToastNotification message={toastMessage} onClear={() => setToastMessage(null)} />}
    </div>
  );
}
