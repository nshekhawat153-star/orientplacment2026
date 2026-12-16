"use client";

import React, { useEffect, useRef, useState } from "react";
import { TypingPhrase } from "@/components/TypingPhrase";

/** Phrases the hero heading types out, one after the other */
const HIRE_PHRASES = ["attorney hire", "paralegal hire", "accounting hire", "finance hire", "executive hire", "leadership hire"];

interface HeroLuxuryAskSectionProps {
  initialText: string;
  isReading: boolean;
  onSubmitPrompt: (text: string) => void;
}

export function HeroLuxuryAskSection({
  initialText,
  isReading,
  onSubmitPrompt,
}: HeroLuxuryAskSectionProps) {
  const [text, setText] = useState(initialText);
  const [focused, setFocused] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // One line tall until the text wraps, then grow (max 168px)
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [text]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isReading) {
      onSubmitPrompt(text.trim());
    }
  };

  const isLink = /^https?:\/\//i.test(text.trim());

  return (
    <section
      className="emp-luxury-hero-sec fc-luxury-hero-sec"
    >
      <div
        className="wrap"
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: 960,
          margin: "0 auto",
          padding: "0 24px",
        }}
      >
        {/* Eyebrow Badge Capsule */}
        <div className="fc-eyebrow-wrap">
          <div className="hero-eyebrow-capsule">
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            <span>PRE-SCREENED CANDIDATES</span>
          </div>
        </div>

        {/* Main Title */}
        <h1 id="fc-hero-h1" className="hero-display-h1 fc-hero-h1">
          Your next <TypingPhrase phrases={HIRE_PHRASES} />
          <br className="tp-br" />
          could be{" "}
          <span className="hero-accent-serif">
            one search away
          </span>
        </h1>

        {/* Clean Subtext */}
        <p
          className="hero-lead-p fc-hero-lead"
        >
          Tell us the role, location and experience you&rsquo;re after, and we&rsquo;ll bring up candidates who fit. No upfront fees, and you only pay if you hire.
        </p>

        {/* Prompt box: one clean line that grows only when the text wraps */}
        <div className={`fc-box-wrap${focused ? " is-focused" : ""}`}>
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Describe your open role"
            className="fc-box"
          >
            <textarea
              ref={taRef}
              id="fc-hero-prompt-q"
              className="fc-box-input"
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (text.trim() && !isReading) onSubmitPrompt(text.trim());
                }
              }}
              placeholder="e.g. Estate planning attorney in Houston, 3–5 years, up to $145k"
            />
            <button
              type="submit"
              className="fc-box-submit"
              disabled={!text.trim() || isReading}
              aria-label="Find candidates"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </div>

        {/* MICRO REASSURANCES */}
        <div
          className="fc-reassure"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
            fontSize: 13.5,
            color: "#94A3B8",
            margin: "0 auto 24px",
          }}
        >
          <div className="fc-rm-m" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
            <span>No upfront fees</span>
          </div>
          <span className="fc-rm-m" style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
            <span>You only pay if you hire</span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <div className="fc-rm-m" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
            <span>90-day replacement guarantee</span>
          </div>
          <span className="fc-rm-m" style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
            <span>Kept confidential</span>
          </div>
        </div>

        {/* AI READING PULSE (IF ACTIVE) */}
        {isReading && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              justifyContent: "center",
              color: "#93C5FD",
              margin: "0 auto 24px",
              fontSize: 14.5,
              fontWeight: 600,
            }}
            role="status"
            aria-live="polite"
          >
            <span className="fc-dot" style={{ background: "#60A5FA" }} />
            <span className="fc-dot" style={{ background: "#60A5FA" }} />
            <span className="fc-dot" style={{ background: "#60A5FA" }} />
            <span>
              {isLink
                ? "Reading your job posting…"
                : "Reading your open role…"}
            </span>
          </div>
        )}

      </div>
    </section>
  );
}

