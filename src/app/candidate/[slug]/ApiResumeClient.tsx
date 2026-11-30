"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/app/find-candidates/find-candidates.css";
import "@/components/page-kit.css";
import { ScreenProfile } from "@/app/find-candidates/components/ScreenProfile";
import { TermsSignatureModal } from "@/app/find-candidates/components/TermsSignatureModal";
import { ToastNotification } from "@/app/find-candidates/components/ToastNotification";
import { TeaserCard } from "@/app/find-candidates/components/TeaserCard";
import { teaserToSummary } from "@/app/find-candidates/components/candidateSummary";
import type { ParsedSeat } from "@/app/find-candidates/candidateData";
import {
  LAST_TEASERS_STORAGE_KEY,
  cacheUnlock,
  friendlyError,
  parseCachedUnlock,
  parseTeasers,
  pdfUrl,
  unlockCacheKey,
  unlockTeaser,
  type UnlockResponse,
} from "@/lib/orion-api";
import { LAST_QUERY_KEY, LEAD_KEY, parseLead, readStorage, resumeHref, type ResumeLead } from "./CandidateResumeClient";

const subscribe = () => () => {};
const SEAT: ParsedSeat = { role: null, city: null, years: "any", mode: "any", pay: null };

/** /candidate/<resume id> for a real resume from the Website API (the id is the teaser id). */
export function ApiResumeClient({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const rawCache = useSyncExternalStore(subscribe, () => readStorage(unlockCacheKey(resumeId)), () => null);
  const rawLead = useSyncExternalStore(subscribe, () => readStorage(LEAD_KEY), () => null);
  const lastQuery = useSyncExternalStore(subscribe, () => readStorage(LAST_QUERY_KEY), () => null);
  const rawTeasers = useSyncExternalStore(subscribe, () => readStorage(LAST_TEASERS_STORAGE_KEY), () => null);

  const cached = useMemo(() => parseCachedUnlock(rawCache, resumeId), [rawCache, resumeId]);
  const lead = useMemo<ResumeLead | null>(() => parseLead(rawLead), [rawLead]);
  const [fetched, setFetched] = useState<UnlockResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [signed, setSigned] = useState(false);
  const [signedLead, setSignedLead] = useState<ResumeLead | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [openingOther, setOpeningOther] = useState(false);
  const asked = useRef(false);

  const resume = cached ?? fetched;
  const backHref = lastQuery ? `/find-candidates?q=${encodeURIComponent(lastQuery)}` : "/find-candidates";

  // Every open is recorded by Orion: call unlock once per visit (the email is the one verified by OTP).
  // If this tab no longer holds the resume (new tab, cleared storage) the same call fetches it.
  useEffect(() => {
    if (!hydrated || asked.current) return;
    if (!lead?.email) {
      // Not verified in this tab: the visitor starts from the search, where the email gate lives
      router.replace(backHref);
      return;
    }
    asked.current = true;
    unlockTeaser(resumeId, lead.email)
      .then((res) => {
        cacheUnlock(res);
        setFetched({ ...res, html: undefined });
      })
      .catch((err) => {
        if (cached) return; // already showing the cached copy; the record call can fail silently
        setFailed(true);
        setToast(friendlyError(err));
        // 404 = a resume from another session: send the visitor back to the search
        if ((err as { status?: number })?.status === 404) router.replace(backHref);
      });
  }, [hydrated, lead, resumeId, cached, backHref, router]);

  const others = useMemo(() => parseTeasers(rawTeasers).filter((t) => t.teaser_id !== resumeId), [rawTeasers, resumeId]);

  const openOther = async (id: string) => {
    if (!lead?.email || openingOther) return;
    setOpeningOther(true);
    try {
      const res = await unlockTeaser(id, lead.email);
      cacheUnlock(res);
      router.push(resumeHref(id));
    } catch (err) {
      setToast("We couldn't open that resume just now. Please try again.");
      void err;
    } finally {
      setOpeningOther(false);
    }
  };

  const activeLead = signedLead || lead;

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

      {resume ? (
        <ScreenProfile
          candidate={teaserToSummary(resume)}
          seat={SEAT}
          isUnlocked
          isSigned={signed}
          lead={activeLead}
          resumeDoc={{ title: resume.resume.title, location: resume.resume.location, sections: resume.resume.sections ?? [] }}
          pdfs={(resume.pdfs ?? []).map((p) => ({ design: p.design, name: p.name, href: pdfUrl(p) }))}
          onBackToResults={() => router.push(backHref)}
          onOpenTermsModal={() => setTermsOpen(true)}
          hideBack
          others={
            others.length > 0 ? (
              <div style={{ marginTop: 52 }}>
                <h3 style={{ fontFamily: "var(--display)", fontSize: 22, color: "#08142A", margin: "0 0 16px" }}>
                  Others for this open role
                </h3>
                <div className="fc-cards-grid fcr-grid">
                  {others.slice(0, 6).map((t) => (
                    <TeaserCard key={t.teaser_id} teaser={t} unlocked={false} onOpen={() => void openOther(t.teaser_id)} />
                  ))}
                </div>
              </div>
            ) : undefined
          }
        />
      ) : (
        <div className="cr-wait" aria-busy={!failed}>
          {failed && (
            <p style={{ textAlign: "center", padding: "40px 20px" }}>
              We couldn&apos;t open this resume. <Link href={backHref}>Back to candidates</Link>
            </p>
          )}
        </div>
      )}

      {termsOpen && resume && (
        <TermsSignatureModal
          candidate={teaserToSummary(resume)}
          initialLead={activeLead}
          onClose={() => setTermsOpen(false)}
          onSign={(s) => {
            setSigned(true);
            setSignedLead({ name: s.name, title: s.title, firm: s.firm, email: lead?.email || "" });
            setTermsOpen(false);
            setToast(`Thanks, ${s.firm}. The fee agreement is signed. We will ask the candidate to approve, then email you their name and contact details.`);
          }}
        />
      )}
      {toast && <ToastNotification message={toast} onClear={() => setToast(null)} />}
    </div>
  );
}
