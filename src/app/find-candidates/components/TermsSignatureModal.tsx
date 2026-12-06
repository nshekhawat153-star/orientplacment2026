"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import "./fc-modals.css";
import type { CandidateSummary } from "./candidateSummary";
import { AGREEMENT_SECTIONS, AGREEMENT_TITLE } from "./feeAgreement";
import { FeeChat } from "./FeeChat";
import { FEE_AGREEMENT_SIGN_URL } from "./signLink";

interface TermsSignatureModalProps {
  candidate: CandidateSummary | null;
  readOnly?: boolean;
  onClose: () => void;
  /** Called when the visitor presses "Sign the fee agreement", just before the signing page opens. */
  onSignClick?: () => void;
}

export function TermsSignatureModal({ candidate, readOnly = false, onClose, onSignClick }: TermsSignatureModalProps) {
  // Signing happens on another page: the button opens it. No signing fields are collected in this window.
  const startSigning = () => {
    onSignClick?.();
    if (FEE_AGREEMENT_SIGN_URL) window.open(FEE_AGREEMENT_SIGN_URL, "_blank", "noopener,noreferrer");
    else console.warn("Set NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL to the fee agreement signing link.");
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const renderSections = (list: typeof AGREEMENT_SECTIONS) =>
    list.map((sec) => (
      <section key={sec.title}>
        <h4>{sec.title}</h4>
        {sec.paragraphs.map((para, i) => (
          <p key={i}>
            {para.map((r, j) => (r.b ? <b key={j}>{r.t}</b> : <React.Fragment key={j}>{r.t}</React.Fragment>))}
          </p>
        ))}
      </section>
    ));

  return (
    <div className="fm-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="terms-modal-title">
      <div className="fm-card fm-terms fm-terms-split" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fm-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="fm-terms-scroll">
        <div className="fm-doc" role="region" aria-label="Full fee agreement text" tabIndex={0}>
          <div className="fm-pages">
            {/* Page 1: letterhead, title, parties, Sections 1 and 2 */}
            <article className="fm-paper fm-page">
              <header className="fm-letterhead">
                <div className="fm-letterhead-brand">
                  <Image src="/images/orion-logo.png" alt="" width={26} height={25} className="fm-letterhead-logo" style={{ height: "auto" }} />
                  <span className="fm-letterhead-name">Orion Placement</span>
                </div>
                <div className="fm-letterhead-addr">510 Southeast 5th Avenue, Unit 1513<br />Fort Lauderdale, FL 33301</div>
              </header>
              <h3 className="fm-agr-title">{AGREEMENT_TITLE}</h3>
              <p>
                This Placement Fee Agreement (the “Agreement”) is between Orion Placement, LLC (“Orion”) and{" "}
                <b className="fm-agr-fill">________________</b> (“Client”).
              </p>
              {renderSections(AGREEMENT_SECTIONS.slice(0, 2))}
              <footer className="fm-page-foot"><span>Orion Placement, LLC &middot; Fee Agreement</span><span>Page 1 of 3</span></footer>
            </article>

            {/* Page 2: Sections 3 and 4 */}
            <article className="fm-paper fm-page">
              {renderSections(AGREEMENT_SECTIONS.slice(2, 4))}
              <footer className="fm-page-foot"><span>Orion Placement, LLC &middot; Fee Agreement</span><span>Page 2 of 3</span></footer>
            </article>

            {/* Page 3: Sections 5 to 7 and the signature block */}
            <article className="fm-paper fm-page">
              {renderSections(AGREEMENT_SECTIONS.slice(4))}

            <div className="fm-agr-sign">
              <h4>Agreed to and accepted by</h4>
              <div className="fm-agr-cols">
                <div>
                  <b>Client</b>
                  <dl>
                    <div><dt>Company</dt><dd /></div>
                    <div><dt>Signature</dt><dd /></div>
                    <div><dt>Name</dt><dd /></div>
                    <div><dt>Title</dt><dd /></div>
                  </dl>
                </div>
                <div>
                  <b>Orion Placement, LLC</b>
                  <dl>
                    <div><dt>Signature</dt><dd className="is-script">Justin Sofman</dd></div>
                    <div><dt>Name</dt><dd>Justin Sofman</dd></div>
                    <div><dt>Title</dt><dd>Co-Founder</dd></div>
                  </dl>
                </div>
              </div>
            </div>
              <footer className="fm-page-foot"><span>Orion Placement, LLC &middot; Fee Agreement</span><span>Page 3 of 3</span></footer>
            </article>
          </div>
        </div>

        <div className="fm-terms-side">
          <div className="fm-terms-intro">
          <h2 id="terms-modal-title" className="fm-h2">
            {candidate ? (
              <>
                Sign the fee <em>agreement.</em>
              </>
            ) : (
              <>
                Orion&apos;s fee agreement, <em>in full.</em>
              </>
            )}
          </h2>
          </div>

          <FeeChat readOnly={readOnly} onSignClick={startSigning} />
        </div>
        </div>

        {!readOnly && (
          <div className="fm-terms-cta">
            <button type="button" className="fm-btn fc-card-cta-btn" onClick={startSigning}>
              Sign the fee agreement
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
