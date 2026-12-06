"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/app/find-candidates/find-candidates.css";
import "@/components/page-kit.css";
import { fmt, findCity } from "@/data";
import { allEnrichedCandidates, type EnrichedCandidate, type ParsedSeat } from "@/app/find-candidates/candidateData";
import { ScreenProfile } from "@/app/find-candidates/components/ScreenProfile";
import { WorkEmailGateModal } from "@/app/find-candidates/components/WorkEmailGateModal";
import { TermsSignatureModal } from "@/app/find-candidates/components/TermsSignatureModal";
import { ToastNotification } from "@/app/find-candidates/components/ToastNotification";

export const LEAD_KEY = "orion-lead";
export const LAST_QUERY_KEY = "orion-last-q";

export type ResumeLead = { name: string; title: string; firm: string; email: string };

/* Verification lives in this browser tab only (sessionStorage). It is a convenience, not server-side protection. */
export function readStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  try {
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function parseLead(raw: string | null): ResumeLead | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { name?: string; guessName?: string; firm?: string; email?: string };
    if (!v || typeof v.email !== "string" || !v.email) return null;
    return { name: v.name || v.guessName || "", title: "Partner", firm: v.firm || "", email: v.email };
  } catch {
    return null;
  }
}

export function resumeHref(id: string) {
  return `/candidate/${encodeURIComponent(id.toLowerCase())}`;
}

const subscribe = () => () => {};
const noop = () => {};

export function CandidateResumeClient({ candidateId }: { candidateId: string }) {
  const router = useRouter();
  const candidate = allEnrichedCandidates.find((c) => c.id.toLowerCase() === candidateId.toLowerCase());

  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const storedLead = useSyncExternalStore(subscribe, () => readStorage(LEAD_KEY), () => null);
  const lastQuery = useSyncExternalStore(subscribe, () => readStorage(LAST_QUERY_KEY), () => null);

  // Set when the visitor verifies on this page (works even if storage is blocked)
  const [verifiedLead, setVerifiedLead] = useState<ResumeLead | null>(null);
  const [signed, setSigned] = useState(false);
  const [signedLead, setSignedLead] = useState<ResumeLead | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  if (!candidate) return null;

  const lead = signedLead || verifiedLead || parseLead(storedLead);
  const backHref = lastQuery ? `/find-candidates?q=${encodeURIComponent(lastQuery)}` : "/find-candidates";
  // "any" market: the "Others" row shows resumes for the same role in any city
  const seat: ParsedSeat = { role: candidate.role, city: "any", years: "any", mode: "any", pay: null };
  const city = findCity(candidate.city);

  const handleGateSuccess = (info: { email: string; firm: string; guessName: string }) => {
    writeStorage(LEAD_KEY, JSON.stringify({ name: info.guessName, guessName: info.guessName, firm: info.firm, email: info.email }));
    setVerifiedLead({ name: info.guessName, title: "Partner", firm: info.firm, email: info.email });
    setToast(`Here is the full resume. We've sent a copy to ${info.email}`);
  };

  const handleSign = (s: { name: string; title: string; firm: string }) => {
    setSigned(true);
    setSignedLead({ name: s.name, title: s.title, firm: s.firm, email: lead?.email || "counsel@firm.com" });
    setTermsOpen(false);
    setToast(`Thanks, ${s.firm}. The fee agreement is signed. We will ask the candidate to approve, then email you their name and contact details.`);
  };

  const openOther = (c: EnrichedCandidate) => router.push(resumeHref(c.id));

  return (
    <div className="cr-page">
      <section className="pk-hero cr-band is-left">
        <div className="pk-hero-wrap">
          <div className="pk-hero-copy">
            <Link href={backHref} className="pk-eyebrow cr-band-back">
              <span aria-hidden="true">←</span>
              Back to candidates
            </Link>
            <h1 className="pk-h1">
              Review this <em>candidate.</em>
            </h1>
            <p className="pk-lead">Names and contact details are shared once the fee agreement is signed and the candidate approves.</p>
          </div>
        </div>
      </section>
      {!hydrated ? (
        <div className="cr-wait" aria-busy="true" />
      ) : lead ? (
        <ScreenProfile
          candidate={candidate}
          seat={seat}
          isUnlocked
          isSigned={signed}
          lead={lead}
          onBackToResults={() => router.push(backHref)}
          onOpenGateModal={noop}
          onOpenTermsModal={() => setTermsOpen(true)}
          onSelectOtherCandidate={openOther}
          hideBack
        />
      ) : (
        <>
          <section className="cr-shell">
            <div className="cr-shell-inner">
              <p className="cr-eyebrow">
                {candidate.id} · {city ? `${city.name}, ${city.state}` : candidate.area}
              </p>
              <h2 className="cr-title">{candidate.headline}</h2>
              <div className="cr-stats">
                <p className="cr-stat is-years">
                  <span>Experience</span>
                  <strong>
                    {candidate.years}
                    <small>{candidate.years === 1 ? "yr" : "yrs"}</small>
                  </strong>
                </p>
                <p className="cr-stat">
                  <span>Expected base</span>
                  <strong>${Math.round((candidate.pay[0] + candidate.pay[1]) / 2)}k</strong>
                </p>
              </div>
              <p className="cr-note">Confirm your work email to read this redacted resume.</p>
            </div>
          </section>
          <WorkEmailGateModal
            candidate={candidate}
            onClose={() => router.push(backHref)}
            onSuccess={handleGateSuccess}
          />
        </>
      )}

      {termsOpen && (
        <TermsSignatureModal
          candidate={candidate}
          initialLead={lead}
          onClose={() => setTermsOpen(false)}
          onSign={handleSign}
        />
      )}

      {toast && <ToastNotification message={toast} onClear={() => setToast(null)} />}
    </div>
  );
}
