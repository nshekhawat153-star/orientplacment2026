"use client";

import React, { useEffect, useRef, useState } from "react";
import "./fc-modals.css";
import { EnrichedCandidate, generateSlotDates } from "../candidateData";
import type { CandidateSummary } from "./candidateSummary";
import { buildSampleResume } from "./sampleResumes";
import { AGREEMENT_SECTIONS, AGREEMENT_TITLE } from "./feeAgreement";

interface TermsSignatureModalProps {
  candidate: CandidateSummary | null;
  readOnly?: boolean;
  initialLead?: { name?: string; title?: string; firm?: string; email?: string } | null;
  onClose: () => void;
  onSign: (signedInfo: { name: string; title: string; firm: string }) => void;
  onBookCall?: (slot: string) => void;
}

const Check = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

export function TermsSignatureModal({ candidate, readOnly = false, initialLead, onClose, onSign }: TermsSignatureModalProps) {
  const [name, setName] = useState(initialLead?.name || "");
  const [title, setTitle] = useState(initialLead?.title || "Partner");
  const [firm, setFirm] = useState(initialLead?.firm || "");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const [partnerMode, setPartnerMode] = useState(false);
  const [partnerEmail, setPartnerEmail] = useState("");
  const [partnerSent, setPartnerSent] = useState(false);
  const [callMode, setCallMode] = useState(false);
  const [bookedSlot, setBookedSlot] = useState<string | null>(null);
  const slots = generateSlotDates().slice(0, 3);

  // Phones (<468px): a sticky "Sign the fee agreement" button scrolls down to the form,
  // and steps aside once the form is on screen.
  const scrollRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const [formInView, setFormInView] = useState(false);
  useEffect(() => {
    const root = scrollRef.current;
    const target = formRef.current;
    if (!root || !target || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { root, threshold: 0.25 });
    io.observe(target);
    return () => io.disconnect();
  }, [readOnly]);
  // Sticky CTA: land on the "Meet this candidate." heading; the form follows right below it
  const jumpToForm = () => {
    const el = scrollRef.current;
    const intro = introRef.current;
    if (!el || !intro) return;
    const top = el.scrollTop + intro.getBoundingClientRect().top - el.getBoundingClientRect().top;
    el.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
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

  const handleSignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !firm.trim()) {
      setError("Please add your full name and firm name so we can finish the fee agreement.");
      return;
    }
    if (!agreed) {
      setError("Please check the box to confirm you can sign for your firm and agree to the fee agreement.");
      return;
    }
    onSign({ name: name.trim(), title: title.trim(), firm: firm.trim() });
  };

  const handleSendToPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(partnerEmail.trim())) {
      setError("Enter a valid partner email.");
      return;
    }
    setError("");
    setPartnerSent(true);
  };

  return (
    <div className="fm-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="terms-modal-title">
      <div className="fm-card fm-terms fm-terms-split" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fm-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="fm-terms-scroll" ref={scrollRef}>
        <div className="fm-doc" role="region" aria-label="Full fee agreement text" tabIndex={0}>
          <article className="fm-paper">
            <h3 className="fm-agr-title">{AGREEMENT_TITLE}</h3>
            <p>
              This Placement Fee Agreement (the “Agreement”) is between Orion Placement, LLC (“Orion”) and{" "}
              <b className="fm-agr-fill">{firm.trim() || "________________"}</b> (“Client”).
            </p>
            {AGREEMENT_SECTIONS.map((sec) => (
              <section key={sec.title}>
                <h4>{sec.title}</h4>
                {sec.paragraphs.map((para, i) => (
                  <p key={i}>
                    {para.map((r, j) => (r.b ? <b key={j}>{r.t}</b> : <React.Fragment key={j}>{r.t}</React.Fragment>))}
                  </p>
                ))}
              </section>
            ))}

            <div className="fm-agr-sign">
              <h4>Agreed to and accepted by</h4>
              <div className="fm-agr-cols">
                <div>
                  <b>Client</b>
                  <dl>
                    <div><dt>Company</dt><dd>{firm.trim()}</dd></div>
                    <div><dt>Signature</dt><dd className="is-script">{name.trim()}</dd></div>
                    <div><dt>Name</dt><dd>{name.trim()}</dd></div>
                    <div><dt>Title</dt><dd>{title.trim()}</dd></div>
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
          </article>
        </div>

        <div className="fm-terms-side">
          <div className="fm-terms-intro" ref={introRef}>
          <h2 id="terms-modal-title" className="fm-h2">
            {candidate ? (
              <>
                Meet this <em>candidate.</em>
              </>
            ) : (
              <>
                Orion&apos;s fee agreement, <em>in full.</em>
              </>
            )}
          </h2>
          <p className="fm-terms-lead">
            This is the agreement we send every firm. We share the candidate&apos;s details once it&apos;s signed and the candidate approves, which protects their confidentiality. We&apos;ll email you a signed copy.
          </p>
          {candidate && (
            <div className="fm-cand">
              <b>{candidate.headline}</b>
              <span className="fm-cand-loc">{candidate.location ?? buildSampleResume(candidate as EnrichedCandidate).location}</span>
              <ul>
                {candidate.years != null && <li>{candidate.years} {candidate.years === 1 ? "year" : "years"}</li>}
                {candidate.pay && <li>${candidate.pay[0]}k–${candidate.pay[1]}k base</li>}
                {candidate.modes && candidate.modes.length > 0 && (
                  <li>{candidate.modes.join(" / ").replace(/^./, (m) => m.toUpperCase())}</li>
                )}
              </ul>
            </div>
          )}

          </div>

          <div className="fm-terms-formwrap" ref={formRef}>
          {readOnly ? (
            <button type="button" className="fm-btn fc-card-cta-btn" onClick={onClose}>
              Close
            </button>
          ) : (
            <>
              <form onSubmit={handleSignSubmit} noValidate>
                <div className="fm-fields">
                  <label>
                    <span className="fm-label">Your full name</span>
                    <input id="fc-sign-name" className="fm-input" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jonathan Smith" autoComplete="name" />
                  </label>
                  <label>
                    <span className="fm-label">Title</span>
                    <input id="fc-sign-title" className="fm-input" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Partner" />
                  </label>
                  <label className="is-wide">
                    <span className="fm-label">Law firm</span>
                    <input id="fc-sign-firm" className="fm-input" type="text" value={firm} onChange={(e) => setFirm(e.target.value)} placeholder="e.g. Smith & Sterling LLP" autoComplete="organization" />
                  </label>
                </div>

                <div className="fm-sign">
                  <span className="fm-label">Signature</span>
                  <div className="fc-signature-preview fm-sign-line" aria-live="polite">
                    {name ? name : <span className="fm-sign-ph">Your signature appears here</span>}
                  </div>
                </div>

                <label className={`fm-agree${agreed ? " is-on" : ""}`}>
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                  <span className="fm-box" aria-hidden="true">
                    {agreed && <Check />}
                  </span>
                  <span>I can sign for my firm, and we agree to this fee agreement.</span>
                </label>

                {error && (
                  <p className="fm-msg is-error" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="fm-btn fc-card-cta-btn">
                  Sign the fee agreement
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </form>

              <div className="fm-alt">
                <button
                  type="button"
                  className={partnerMode ? "is-on" : ""}
                  onClick={() => {
                    setPartnerMode(!partnerMode);
                    setCallMode(false);
                  }}
                >
                  Send to my partner to sign
                </button>
                <button
                  type="button"
                  className={callMode ? "is-on" : ""}
                  onClick={() => {
                    setCallMode(!callMode);
                    setPartnerMode(false);
                  }}
                >
                  Chat first
                </button>
              </div>

              {partnerMode && (
                <div className="fm-sub">
                  {partnerSent ? (
                    <p className="fm-ok">
                      <Check /> Sent to {partnerEmail}. Your partner will get the candidate&apos;s redacted resume and a secure sign link.
                    </p>
                  ) : (
                    <form onSubmit={handleSendToPartner} className="fm-inline" noValidate>
                      <input className="fm-input" type="email" placeholder="partner@yourfirm.com" value={partnerEmail} onChange={(e) => setPartnerEmail(e.target.value)} aria-label="Partner email" />
                      <button type="submit" className="fm-btn is-dark fc-card-cta-btn">
                        Send link
                      </button>
                    </form>
                  )}
                </div>
              )}

              {callMode && (
                <div className="fm-sub">
                  {bookedSlot ? (
                    <p className="fm-ok">
                      <Check /> 15-minute chat booked for {bookedSlot}. Justin, the owner, will call you. We&apos;ll hold this candidate for your firm in the meantime.
                    </p>
                  ) : (
                    <>
                      <span className="fm-label">Pick 15 minutes with Justin, our owner. No pressure.</span>
                      <div className="fm-slots fc-slots-grid">
                        {slots.map((s) => (
                          <button key={s} type="button" className="fc-slot-btn" onClick={() => setBookedSlot(s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
          </div>
        </div>
        </div>

        {!readOnly && (
          <div className={`fm-terms-cta${formInView ? " is-away" : ""}`}>
            <button type="button" className="fm-btn fc-card-cta-btn" onClick={jumpToForm}>
              Sign the fee agreement
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
