"use client";

import React, { useState, useMemo, useLayoutEffect, useRef, useCallback } from "react";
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

import {
  EnrichedCandidate,
  ParsedSeat,
  allEnrichedCandidates,
  parseSeatInput,
  matchEnrichedCandidates,
  filterEnrichedCandidates,
} from "./candidateData";

import { HeroLuxuryAskSection } from "./components/HeroLuxuryAskSection";
import { ScreenResults } from "./components/ScreenResults";
import { ScreenProfile } from "./components/ScreenProfile";
import { FcProcess } from "./components/FcProcess";
import { WorkEmailGateModal } from "./components/WorkEmailGateModal";
import { TermsSignatureModal } from "./components/TermsSignatureModal";
import { ToastNotification } from "./components/ToastNotification";

export function FindCandidatesClient() {
  const router = useRouter();
  // Candidate to open straight away when arriving from a homepage preview card
  const pendingOpenId = useRef<string | null>(null);
  // Remounts the hero ask box so it shows the query that came in through the URL
  const [heroKey, setHeroKey] = useState(0);

  // Current view mode: "stream" (browsing candidate list) | "profile" (inspecting one candidate dossier)
  const [viewMode, setViewMode] = useState<"stream" | "profile">("stream");

  // Prompt & seat criteria
  const [promptText, setPromptText] = useState("");
  const [isFromPosting, setIsFromPosting] = useState(false);
  const [isReading, setIsReading] = useState(false);

  // Default seat initialized to match original page
  const [seat, setSeat] = useState<ParsedSeat>({
    role: null,
    city: null,
    years: "any",
    mode: "any",
    pay: null,
  });

  // Unlocked candidate IDs & active profile ID
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [signedCandidateId, setSignedCandidateId] = useState<string | null>(null);

  // Employer lead details
  const [lead, setLead] = useState<{
    name: string;
    title: string;
    firm: string;
    email: string;
  } | null>(null);

  // Modals state
  const [gateCandidate, setGateCandidate] = useState<EnrichedCandidate | null>(null);
  const [termsModal, setTermsModal] = useState<{
    open: boolean;
    candidate: EnrichedCandidate | null;
    readOnly?: boolean;
  }>({
    open: false,
    candidate: null,
    readOnly: false,
  });

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Turn a prompt into a seat + view (shared by the hero box and the homepage deep link)
  const applyPrompt = (text: string) => {
    const isUrl = /^https?:\/\//i.test(text.trim());
    setPromptText(text);
    setIsFromPosting(isUrl);
    if (isUrl) {
      setSeat({
        role: "estate-planning-attorney",
        city: "houston-tx",
        years: "3-6",
        mode: "on-site",
        pay: 145,
      });
    } else {
      const parsed = parseSeatInput(text);
      setSeat((prev) => ({
        ...prev,
        ...parsed,
        // Keep role/city if not specified in prompt
        role: parsed.role || prev.role,
        city: parsed.city || prev.city,
      }));
    }
    setViewMode("stream");
    // Remember the search so the resume page can send the visitor back to it
    if (text.trim()) writeStorage(LAST_QUERY_KEY, text.trim().slice(0, 300));

    // Opened from a homepage preview card: go straight to that dossier
    if (pendingOpenId.current) {
      const openId = pendingOpenId.current;
      pendingOpenId.current = null;
      if (allEnrichedCandidates.some((c) => c.id === openId)) {
        setActiveCandidateId(openId);
        setViewMode("profile");
      }
    }
  };

  // Handle prompt submit from Hero ask box
  const handleSubmitPrompt = (text: string) => {
    const isUrl = /^https?:\/\//i.test(text.trim());
    setPromptText(text);
    setIsFromPosting(isUrl);
    setIsReading(true);

    setTimeout(() => {
      setIsReading(false);
      applyPrompt(text);
      const resultsEl = document.getElementById("results");
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: "smooth" });
      }
    }, isUrl ? 1100 : 650);
  };

  // Arriving from the homepage: run the search at once and land on the results,
  // with no hero flash, no reading delay and no smooth scroll.
  const [jumpToResults, setJumpToResults] = useState(0);
  const handleDeepLink = useCallback((q: string, c: string | null, unlocked: boolean) => {
    pendingOpenId.current = c;
    // Work email already given in the homepage popup: open this profile unlocked
    if (unlocked && c) {
      setUnlockedIds((prev) => Array.from(new Set([...prev, c])));
      try {
        const saved = window.sessionStorage.getItem("orion-lead");
        if (saved) {
          const info = JSON.parse(saved) as { email: string; firm: string; guessName: string };
          setLead({ name: info.guessName, title: "Partner", firm: info.firm, email: info.email });
          setToastMessage(`Here is the full resume. We've sent a copy to ${info.email}`);
        }
      } catch {
        /* storage unavailable: profile still opens unlocked */
      }
    }
    setHeroKey((k) => k + 1);
    applyPrompt(q);
    setJumpToResults((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Read the deep link in a layout effect (before first paint) so a search from the
  // homepage never flashes the hero first.
  const deepLinkDone = useRef(false);
  useLayoutEffect(() => {
    if (deepLinkDone.current) return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("q")?.trim();
    if (!q) {
      document.documentElement.classList.remove("fc-q");
      return;
    }
    deepLinkDone.current = true;
    handleDeepLink(q, sp.get("c")?.trim() || null, sp.get("u") === "1");
  }, [handleDeepLink]);

  useLayoutEffect(() => {
    if (!jumpToResults) return;
    // Skeleton out, real page in (same commit, before paint), then land on the results
    document.documentElement.classList.remove("fc-q");
    document.getElementById("results")?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
  }, [jumpToResults]);

  // Match results
  const matchResults = useMemo(() => {
    return filterEnrichedCandidates(seat);
  }, [seat]);

  // Active candidate object
  const activeCandidate = useMemo(() => {
    if (!activeCandidateId) {
      return matchResults[0]?.candidate || allEnrichedCandidates[0];
    }
    return (
      allEnrichedCandidates.find((c) => c.id === activeCandidateId) ||
      matchResults[0]?.candidate ||
      allEnrichedCandidates[0]
    );
  }, [activeCandidateId, matchResults]);

  // Open profile view
  const handleOpenCandidateProfile = (c: EnrichedCandidate) => {
    setActiveCandidateId(c.id);
    setViewMode("profile");
    const resultsEl = document.getElementById("results");
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Go to the resume's own page. Keeps the last search in the address so browser Back restores it.
  const goToResume = (id: string) => {
    const q = readStorage(LAST_QUERY_KEY);
    if (q) {
      try {
        window.history.replaceState(null, "", `/find-candidates?q=${encodeURIComponent(q)}`);
      } catch {
        /* ignore */
      }
    }
    router.push(resumeHref(id));
  };

  // "Show full resume": straight to the resume page when the work email was already confirmed in this tab
  const handleRequestResume = (c: EnrichedCandidate) => {
    if (parseLead(readStorage(LEAD_KEY))) {
      goToResume(c.id);
    } else {
      setGateCandidate(c);
    }
  };

  // Opening an already unlocked resume
  const handleSelectCandidate = (c: EnrichedCandidate) => {
    if (parseLead(readStorage(LEAD_KEY))) {
      goToResume(c.id);
    } else {
      handleOpenCandidateProfile(c);
    }
  };

  // Gate modal unlock
  const handleGateSuccess = (info: { email: string; firm: string; guessName: string }) => {
    if (!gateCandidate) return;
    const saved = writeStorage(
      LEAD_KEY,
      JSON.stringify({ name: info.guessName, guessName: info.guessName, firm: info.firm, email: info.email })
    );
    if (saved) {
      const id = gateCandidate.id;
      setGateCandidate(null);
      goToResume(id);
      return;
    }
    // Storage unavailable: keep the resume inline on this page so nothing breaks
    setUnlockedIds((prev) => Array.from(new Set([...prev, gateCandidate.id])));
    setLead({
      name: info.guessName,
      title: "Partner",
      firm: info.firm,
      email: info.email,
    });
    setActiveCandidateId(gateCandidate.id);
    setGateCandidate(null);
    setViewMode("profile");
    setToastMessage(`Here is the full resume. We've sent a copy to ${info.email}`);
    const resultsEl = document.getElementById("results");
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Terms sign success
  const handleTermsSign = (signedInfo: { name: string; title: string; firm: string }) => {
    if (termsModal.candidate) {
      setSignedCandidateId(termsModal.candidate.id);
      setUnlockedIds((prev) => Array.from(new Set([...prev, termsModal.candidate!.id])));
      setLead((prev) => ({
        name: signedInfo.name,
        title: signedInfo.title,
        firm: signedInfo.firm,
        email: prev?.email || "counsel@firm.com",
      }));
      setTermsModal({ open: false, candidate: null });
      setViewMode("profile");
      setToastMessage(`Thanks, ${signedInfo.firm}. The fee agreement is signed, so the candidate's details are open to you.`);
      const resultsEl = document.getElementById("results");
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div style={{ background: "#08142A", minHeight: "100vh", color: "#08142A" }}>
      {/* 1. LUXURY HERO WITH VIDEO BACKGROUND & THE SMART ASK BOX */}

      <HeroLuxuryAskSection
        key={heroKey}
        initialText={promptText}
        isReading={isReading}
        onSubmitPrompt={handleSubmitPrompt}
      />

      {/* 3. MAIN CANDIDATES STREAM OR FULL PROFILE DOSSIER */}
      <div id="results" style={{ scrollMarginTop: 72, background: "#FAF9F5", borderBottom: "1px solid #E2E8F0", position: "relative", zIndex: 1 }}>
        {viewMode === "stream" ? (
          <ScreenResults
            seat={seat}
            promptText={promptText}
            isFromPosting={isFromPosting}
            results={matchResults}
            unlockedIds={unlockedIds}
            activeCandidateId={activeCandidateId}
            onUpdateSeat={(updated) => setSeat((prev) => ({ ...prev, ...updated }))}
            onSubmitPrompt={handleSubmitPrompt}
            onSelectCandidate={handleSelectCandidate}
            onOpenGateModal={handleRequestResume}
            onOpenTermsModal={(cand, readOnly) =>
              setTermsModal({ open: true, candidate: cand, readOnly })
            }
          />
        ) : (
          activeCandidate && (
            <ScreenProfile
              candidate={activeCandidate}
              seat={seat}
              isUnlocked={unlockedIds.includes(activeCandidate.id)}
              isSigned={signedCandidateId === activeCandidate.id}
              lead={lead}
              onBackToResults={() => setViewMode("stream")}
              onOpenGateModal={handleRequestResume}
              onOpenTermsModal={(cand) =>
                setTermsModal({ open: true, candidate: cand, readOnly: false })
              }
              onSelectOtherCandidate={handleSelectCandidate}
            />
          )
        )}
      </div>

      {/* 4. HOW IT WORKS + TERMS (DARK) AND CLOSING CALL CARD (LIGHT) */}
      <FcProcess />

      {/* 5. POPUP MODAL 1: WORK EMAIL GATE MODAL */}
      {gateCandidate && (
        <WorkEmailGateModal
          candidate={gateCandidate}
          onClose={() => setGateCandidate(null)}
          onSuccess={handleGateSuccess}
        />
      )}

      {/* 6. POPUP MODAL 2: FEE AGREEMENT & LIVE E-SIGNATURE MODAL */}
      {termsModal.open && (
        <TermsSignatureModal
          candidate={termsModal.candidate || activeCandidate}
          readOnly={termsModal.readOnly}
          initialLead={lead}
          onClose={() => setTermsModal({ open: false, candidate: null })}
          onSign={handleTermsSign}
        />
      )}

      {/* 7. FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <ToastNotification
          message={toastMessage}
          onClear={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
