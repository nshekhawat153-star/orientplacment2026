"use client";

import React, { useState, useLayoutEffect, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  readCachedUnlock,
  saveLastTeasers,
  pdfUrl,
  searchTeasers,
  unlockTeaser,
  type SearchResponse,
  type Teaser,
  type UnlockResponse,
} from "@/lib/orion-api";

import { ParsedSeat, parseSeatInput } from "./candidateData";

import { HeroLuxuryAskSection } from "./components/HeroLuxuryAskSection";
import { ScreenResults } from "./components/ScreenResults";
import { ScreenProfile } from "./components/ScreenProfile";
import { FcProcess } from "./components/FcProcess";
import { WorkEmailGateModal } from "./components/WorkEmailGateModal";
import { TermsSignatureModal } from "./components/TermsSignatureModal";
import { ToastNotification } from "./components/ToastNotification";
import { TeaserCard } from "./components/TeaserCard";
import { teaserToSummary, type CandidateSummary } from "./components/candidateSummary";

const EMPTY_SEAT: ParsedSeat = { role: null, city: null, years: "any", mode: "any", pay: null };
const isEmptySeat = (s: ParsedSeat) =>
  !s.role && (!s.city || s.city === "any") && s.years === "any" && s.mode === "any" && !s.pay;
const PILL_DEBOUNCE_MS = 700;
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
  // True while the list is the default one (no search typed, no filters set)
  const [browsing, setBrowsing] = useState(false);
  const [unlocked, setUnlocked] = useState<Record<string, UnlockResponse>>({});
  const [activeTeaserId, setActiveTeaserId] = useState<string | null>(null);
  const [signedTeaserId, setSignedTeaserId] = useState<string | null>(null);
  const [gateTeaser, setGateTeaser] = useState<Teaser | null>(null);

  const [lead, setLead] = useState<{ name: string; title: string; firm: string; email: string } | null>(null);
  const [termsModal, setTermsModal] = useState<{ open: boolean; candidate: CandidateSummary | null }>({
    open: false,
    candidate: null,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs: request counter (stale guard), pill debounce timer, latest seat/query
  const reqId = useRef(0);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seatRef = useRef<ParsedSeat>(EMPTY_SEAT);
  const heroTextRef = useRef("");
  const lastQueryRef = useRef("");
  const opening = useRef(false);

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

  const scrollToResults = (smooth: boolean) => {
    document
      .getElementById("results")
      ?.scrollIntoView({ behavior: smooth ? "smooth" : ("instant" as ScrollBehavior), block: "start" });
  };

  // Call /search. Only the newest request may update the page.
  const runSearch = useCallback(async (text: string) => {
    const q = text.trim().slice(0, 300);
    const id = ++reqId.current;
    lastQueryRef.current = q;
    const browse = q === composeQuery(EMPTY_SEAT) && !heroTextRef.current;
    setBrowsing(browse);
    setViewMode("stream");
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
      const res = await searchTeasers(q);
      if (id !== reqId.current) return;
      const teasers = Array.isArray(res.teasers) ? res.teasers : [];
      setSearch({ ...res, teasers, relaxed: Array.isArray(res.relaxed) ? res.relaxed : [] });
      // Resumes already opened in this tab (same teaser ids) stay marked as opened
      const restored: Record<string, UnlockResponse> = {};
      for (const t of teasers) {
        const cached = readCachedUnlock(t.teaser_id);
        if (cached) restored[t.teaser_id] = cached;
      }
      setUnlocked(restored);
      saveLastTeasers(teasers);
      setStatus("done");
    } catch (err) {
      if (id !== reqId.current) return;
      setSearch(null);
      setErrorMessage(friendlyError(err));
      setStatus("error");
    } finally {
      if (id === reqId.current) setIsReading(false);
    }
  }, []);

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
    const text = q.slice(0, 300);
    heroTextRef.current = text;
    setPromptText(text);
    setHeroKey((k) => k + 1);
    applySeat({ ...EMPTY_SEAT, ...parseSeatInput(text) });
    void runSearch(text);
    setJumpToResults((n) => n + 1);
  }, [runSearch]);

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
      const res = await unlockTeaser(t.teaser_id, email);
      setUnlocked((prev) => ({ ...prev, [t.teaser_id]: { ...res, html: undefined } }));
      // Verified and unlocked: go to the resume's own page, /candidate/<resume id>.
      // If this tab cannot store the resume for that page, keep it inline here instead.
      if (cacheUnlock(res)) {
        router.push(resumeHref(t.teaser_id));
      } else {
        setActiveTeaserId(t.teaser_id);
        setViewMode("profile");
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
    void doUnlock(t, info.email);
  };

  const handleTermsSign = (signedInfo: { name: string; title: string; firm: string }) => {
    if (termsModal.candidate) {
      setSignedTeaserId(termsModal.candidate.id);
      setLead((prev) => ({
        name: signedInfo.name,
        title: signedInfo.title,
        firm: signedInfo.firm,
        email: prev?.email || "",
      }));
      setTermsModal({ open: false, candidate: null });
      setViewMode("profile");
      setToastMessage(`Thanks, ${signedInfo.firm}. The fee agreement is signed, so the candidate's details are open to you.`);
      scrollToResults(true);
    }
  };

  const active = activeTeaserId ? unlocked[activeTeaserId] : undefined;
  const unlockedIds = Object.keys(unlocked);
  const others = (search?.teasers ?? []).filter((t) => t.teaser_id !== activeTeaserId);

  return (
    <div style={{ background: "#08142A", minHeight: "100vh", color: "#08142A" }}>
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
            isSigned={signedTeaserId === active.teaser_id}
            lead={lead}
            resumeDoc={{
              title: active.resume.title,
              location: active.resume.location,
              sections: active.resume.sections ?? [],
            }}
            pdfs={(active.pdfs ?? []).map((p) => ({ design: p.design, name: p.name, href: pdfUrl(p) }))}
            onBackToResults={() => setViewMode("stream")}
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
            understood={search?.understood ?? null}
            relaxed={search?.relaxed ?? []}
            status={status}
            errorMessage={errorMessage}
            onRetry={handleRetry}
            unlockedIds={unlockedIds}
            onUpdateSeat={handleUpdateSeat}
            onClearFilters={handleClearFilters}
            onOpenTeaser={handleOpenTeaser}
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
          initialLead={lead}
          onClose={() => setTermsModal({ open: false, candidate: null })}
          onSign={handleTermsSign}
        />
      )}

      {/* 7. FLOATING TOAST NOTIFICATION */}
      {toastMessage && <ToastNotification message={toastMessage} onClear={() => setToastMessage(null)} />}
    </div>
  );
}
