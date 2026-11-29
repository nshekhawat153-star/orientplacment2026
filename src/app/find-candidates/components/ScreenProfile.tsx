"use client";

import React, { useState } from "react";
import {
  EnrichedCandidate,
  RECRUITER_QA_PATTERNS,
  matchEnrichedCandidates,
  ParsedSeat,
} from "../candidateData";
import type { CandidateSummary } from "./candidateSummary";
import type { ResumeDoc } from "./resumeTypes";
import { CandidateDossierCard } from "@/components/CandidateDossierCard";
import "./fc-redesign.css";
import { ResumeDocument } from "./ResumeDocument";
import { buildSampleResume } from "./sampleResumes";

interface ScreenProfileProps {
  candidate: CandidateSummary;
  seat: ParsedSeat;
  isUnlocked: boolean;
  isSigned: boolean;
  lead: { name: string; title: string; firm: string; email: string } | null;
  onBackToResults: () => void;
  // Method syntax on purpose: callers that still pass sample-candidate handlers stay type-compatible
  onOpenGateModal?(cand: CandidateSummary): void;
  onOpenTermsModal(cand: CandidateSummary): void;
  onSelectOtherCandidate?(cand: CandidateSummary): void;
  /** Real resume from the Website API. When given, the sample resume and sample "others" are not used. */
  resumeDoc?: ResumeDoc;
  pdfs?: Array<{ design: string; name: string; href: string }>;
  /** Replaces the local "Others for this open role" block when provided */
  others?: React.ReactNode;
  /** The /candidate page shows its own back link in the page header */
  hideBack?: boolean;
}

export function ScreenProfile({
  candidate: c,
  seat,
  isUnlocked,
  isSigned,
  lead,
  onBackToResults,
  onOpenTermsModal,
  onSelectOtherCandidate,
  resumeDoc: apiDoc,
  pdfs,
  others,
  hideBack = false,
}: ScreenProfileProps) {
  // Q&A state
  const [qaList, setQaList] = useState<Array<{ q: string; a: string | null }>>([]);
  const [questionInput, setQuestionInput] = useState("");

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = questionInput.trim();
    if (!q) return;

    // Add user question with typing state
    const newEntry = { q, a: null as string | null };
    setQaList((prev) => [...prev, newEntry]);
    setQuestionInput("");

    // Simulate recruiter reply
    setTimeout(() => {
      let matchedAnswer =
        "Good question. We'll check with the candidate and email you a confirmed answer soon.";
      for (const [regex, ans] of RECRUITER_QA_PATTERNS) {
        if (regex.test(q)) {
          matchedAnswer = ans;
          break;
        }
      }
      setQaList((prev) =>
        prev.map((item) => (item === newEntry ? { ...item, a: matchedAnswer } : item))
      );
    }, 1100);
  };

  const isApi = !!apiDoc;
  const facts: string[] = isApi
    ? [
        ...(c.years != null ? [`${c.years} ${c.years === 1 ? "year" : "years"}`] : []),
        ...(c.pay ? [`$${c.pay[0]}k–$${c.pay[1]}k base`] : []),
      ]
    : [
        `${c.years} ${c.years === 1 ? "year" : "years"}`,
        `$${c.pay?.[0]}k–$${c.pay?.[1]}k base`,
        (c.modes ?? []).join(" / ").replace(/^./, (m) => m.toUpperCase()),
      ];

  const sampleDoc = React.useMemo(
    () => (apiDoc ? null : buildSampleResume(c as EnrichedCandidate)),
    [c, apiDoc]
  );
  const resumeDoc = apiDoc ?? sampleDoc!;

  // Find similar other candidates (sample flow only)
  const similar = isApi
    ? []
    : matchEnrichedCandidates(seat)
        .filter((r) => r.candidate.id !== c.id)
        .slice(0, 6);

  const pdfPrimary = pdfs && pdfs.length > 0 ? (pdfs.find((p) => p.design === "original") ?? pdfs[0]) : null;
  const pdfCta = pdfPrimary ? (
    <a className="fc-side-cta is-outline" href={pdfPrimary.href} target="_blank" rel="noopener">
      Download this resume as PDF
    </a>
  ) : null;

  return (
    <section className="fc-profile-screen" style={{ padding: "20px 0 80px" }}>
      <div className="wrap" style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px" }}>
        {/* BACK BUTTON */}
        {!hideBack && (
        <button
          type="button"
          onClick={onBackToResults}
          style={{
            background: "transparent",
            border: 0,
            color: "#1D4ED8",
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
            padding: "6px 0",
            marginBottom: 16,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          ← Back to candidates
        </button>
        )}

        {/* 2-COLUMN PROFILE WORKSPACE */}
        <div className="fc-profile-layout">
          {/* LEFT: CANDIDATE DOSSIER SHEET */}
          <div>
            {/* RESUME CARD: same structure as the resume we send in our emails */}
            <div className="fc-sheet rd-sheet">
              <span className="fc-sheet-watermark">
                {isSigned ? "FEE AGREEMENT SIGNED" : isUnlocked ? "REDACTED RESUME" : "RESUME PREVIEW"}
              </span>
              <ResumeDocument
                doc={resumeDoc}
                seed={c.id}
                redacted={!isApi}
                facts={facts}
                footerSigned={isSigned}
                locked={isApi ? false : !isUnlocked}
              />
            </div>
          </div>

          {/* RIGHT: STICKY RECRUITER & TERMS PANEL */}
          <aside className="fc-side-panel">
            {/* ASK JUSTIN Q&A SIMULATOR */}

             {isSigned ? (
              /* POST-SIGNING CONFIRMATION */
              <div className="fc-panel-box">
                <h3
                  style={{
                    fontFamily: "var(--display)",
                    fontSize: 22,
                    fontWeight: 500,
                    color: "#08142A",
                    margin: "0 0 6px",
                  }}
                >
                  Fee agreement signed
                </h3>
                <p style={{ color: "#475569", fontSize: 14.5, margin: 0, lineHeight: 1.6 }}>
                  Thank you, {lead?.firm || "your firm"}. We will ask the candidate to approve, then email you their name and contact details.
                </p>
                {pdfCta}
              </div>
            ) : (
              /* PRE-SIGNING TERMS & MEET PANEL */
              <div className="fc-panel-box">
                <h3
                  style={{
                    fontFamily: "var(--display)",
                    fontSize: 22,
                    fontWeight: 500,
                    color: "#08142A",
                    margin: "0 0 6px",
                  }}
                >
                  Want to meet this candidate?
                </h3>
                <p style={{ color: "#475569", fontSize: 14.5, margin: "0 0 18px", lineHeight: 1.6 }}>
                  You&apos;re reading a <b style={{ color: "#08142A" }}>redacted resume</b>. To meet this candidate, sign our short fee agreement.
                  Once it&apos;s signed and the candidate approves, we share their name and contact details.
                </p>

                <button type="button" className="fc-side-cta is-primary" onClick={() => onOpenTermsModal(c)}>
                  Sign the fee agreement →
                </button>
                {pdfCta}
              </div>
            )}

            <div className="fc-panel-box">
              <h4 style={{ fontFamily: "var(--display)", fontSize: 18, color: "#08142A", margin: "0 0 4px" }}>
                Ask our team about this candidate
              </h4>
              <p style={{ color: "#64748B", fontSize: 12.5, margin: "0 0 12px" }}>
                Your questions stay private. We reply quickly. Happy to chat anytime.
              </p>

              {qaList.length > 0 && (
                <div className="fc-qa-stream">
                  {qaList.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <div className="fc-qa-q">{item.q}</div>
                      <div className="fc-qa-a">
                        <b>Note from our team</b>
                        {item.a ? item.a : <span style={{ color: "#64748B", fontStyle: "italic" }}>Our team is typing…</span>}
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              )}

              <form onSubmit={handleAskSubmit}>
                <textarea
                  rows={2}
                  placeholder="e.g. Which firms has she worked at? Would she take $120k?"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  style={{
                    width: "100%",
                    border: "1.5px solid #CBD5E1",
                    borderRadius: 8,
                    padding: "8px 10px",
                    fontSize: 13.5,
                    resize: "vertical",
                    outline: "none",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    height: 38,
                    marginTop: 8,
                    background: "#F8FAFC",
                    border: "1.5px solid #CBD5E1",
                    borderRadius: 7,
                    fontWeight: 600,
                    fontSize: 13,
                    color: "#08142A",
                    cursor: "pointer",
                  }}
                >
                  Send question to our team →
                </button>
              </form>
            </div>
          </aside>
        </div>

        {/* 3. SIMILAR CANDIDATES FOR THIS OPEN ROLE */}
        {others}
        {!others && similar.length > 0 && (
          <div style={{ marginTop: 52 }}>
            <h3
              style={{
                fontFamily: "var(--display)",
                fontSize: 22,
                color: "#08142A",
                margin: "0 0 16px",
              }}
            >
              Others for this open role
            </h3>
            <div className="fc-cards-grid fcr-grid">
              {similar.map(({ candidate: simCand, notes, warn }) => (
                <CandidateDossierCard
                  key={simCand.id}
                  c={simCand}
                  notes={notes}
                  warn={warn}
                  quiet
                  actionLabel="Open resume"
                  action={{ onClick: () => onSelectOtherCandidate?.(simCand) }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

