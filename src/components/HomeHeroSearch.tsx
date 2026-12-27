"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "./home-hero-search.css";
import "@/app/find-candidates/find-candidates.css";
import { WorkEmailGateModal } from "@/app/find-candidates/components/WorkEmailGateModal";
import { CandidateDossierCard, SampleDossierCard } from "./CandidateDossierCard";
import { roles, cities, trust, people } from "@/data";
import {
  ParsedSeat,
  EnrichedCandidate,
  parseSeatInput,
  matchEnrichedCandidates,
} from "@/app/find-candidates/candidateData";

/* ------------------------------------------------------------------
   Homepage hero: describe the open role in plain words, see who fits.
   Parsing and matching reuse the /find-candidates engine, so the
   preview here and the full list there always agree.
   ------------------------------------------------------------------ */

import { TypingPhrase } from "./TypingPhrase";

/** Phrases the hero heading types out, one after the other (owner, 26 Dec 2026: finance and C-suite, plus attorney and legal) */
const HIRE_PHRASES = ["attorney hire", "legal hire", "paralegal hire", "finance hire", "C-suite hire", "executive hire"];

// Three legal (attorney plus wider legal), three finance and three C-suite examples, mixed.
// Cities (owner, 26 Dec 2026): lines 1 to 4 are Los Angeles, San Francisco, New York, Washington DC, then New Jersey, Boston, Chicago.
// San Francisco, Washington DC and New Jersey are not in src/data cities, so /find-candidates shows "Any market" for them (never another city).
const TYPE_LINES = [
  "Litigation associate in Los Angeles, 5+ years of trial experience…",
  "Financial controller for a growing company in San Francisco, on-site…",
  "Chief operating officer for a 300-person firm in New York, on-site…",
  "Regulatory attorney in Washington DC, 6+ years, hybrid…",
  "FP&A manager in New Jersey, 6+ years, up to $160k, hybrid…",
  "Chief financial officer in Boston, 15+ years of leadership…",
  "Bilingual paralegal for our probate team in Chicago, hybrid…",
  "VP of finance in Los Angeles, 10+ years, on-site…",
  "Chief legal officer for a growing company in New York, 12+ years, hybrid…",
];

type Phase = "idle" | "thinking" | "done";

interface SampleProfile {
  key: string;
  title: string;
  location: string;
  experience: string;
  base: string;
}

/* ---------------- helpers ---------------- */

function roleName(slug: string | null) {
  if (!slug) return null;
  return roles.find((r) => r.slug === slug)?.name || null;
}

function cityName(slug: string | null) {
  if (!slug || slug === "any") return null;
  const c = cities.find((x) => x.slug === slug);
  return c ? `${c.name}, ${c.state}` : null;
}

function pluralRole(name: string) {
  const lower = name.toLowerCase();
  return lower.endsWith("s") ? lower : `${lower}s`;
}

/** Best-effort role wording taken from the visitor's own sentence, for open positions we have no public profile for. */
function extractRoleLabel(text: string) {
  let s = text.trim().replace(/^https?:\/\/\S+/i, "");
  s = s.replace(/^(we('| a)?re |i'?m |)(looking for|need|hiring|seeking|want)\s+(an?\s+)?/i, "");
  s = s.split(/,| in | for | with | - |\(|\n/i)[0].trim();
  if (!s) return "Attorney or paralegal";
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return s.length > 56 ? `${s.slice(0, 54).trim()}…` : s;
}

function extractCityLabel(text: string, seat: ParsedSeat) {
  const known = cityName(seat.city);
  if (known) return known;
  const m = text.match(/\bin\s+([A-Z][a-zA-Z.]+(?:\s+[A-Z][a-zA-Z.]+)?)/);
  return m ? m[1] : "Your market";
}

function sampleExperience(seat: ParsedSeat, text: string) {
  const n = text.match(/(\d{1,2})\s*\+?\s*(?:years|yrs|yr)/i);
  if (n) return `${n[1]}+ years`;
  if (seat.years === "1-3") return "2+ years";
  if (seat.years === "3-6") return "4+ years";
  if (seat.years === "6+") return "8+ years";
  return "Per your brief";
}

function buildSamples(text: string, seat: ParsedSeat, count: number): SampleProfile[] {
  const title = roleName(seat.role) || extractRoleLabel(text);
  const location = extractCityLabel(text, seat);
  const experience = sampleExperience(seat, text);
  const base = seat.pay ? `Up to $${seat.pay}k` : "Shared on request";
  const variants = [
    `${title}, screened for your practice mix`,
    `Senior ${title.charAt(0).toLowerCase()}${title.slice(1)}, open to a move`,
  ];
  return Array.from({ length: count }, (_, i) => ({
    key: `sample-${i}`,
    title: variants[i % variants.length],
    location,
    experience,
    base,
  }));
}

/* ---------------- typewriter placeholder ---------------- */

function useTypewriter(active: boolean) {
  const [value, setValue] = useState(TYPE_LINES[0]);

  useEffect(() => {
    if (!active) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let line = 0;
    let i = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const full = TYPE_LINES[line];
      if (!deleting) {
        i += 1;
        setValue(full.slice(0, i));
        if (i >= full.length) {
          deleting = true;
          timer = setTimeout(tick, 1900);
          return;
        }
        timer = setTimeout(tick, 38);
      } else {
        i -= 2;
        setValue(full.slice(0, Math.max(i, 0)));
        if (i <= 0) {
          deleting = false;
          line = (line + 1) % TYPE_LINES.length;
          timer = setTimeout(tick, 320);
          return;
        }
        timer = setTimeout(tick, 16);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [active]);

  return value;
}

/* ---------------- icons ---------------- */

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const CheckIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
);

/* ---------------- cards ---------------- */

function RequestCard({
  seatLabel,
  inputRef,
}: {
  seatLabel: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your work email so we can send you candidates.");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <article className="hhs-card is-request">
      <span className="hhs-lock" aria-hidden="true">
        <LockIcon />
      </span>
      <h3 className="hhs-req-title">Want to see candidates for this open position?</h3>
      <p className="hhs-req-copy">
        We search {trust.activePool} legal professionals for open positions like <em>{seatLabel}</em>.
      </p>

      {sent ? (
        <div className="hhs-req-done" role="status">
          <CheckIcon size={16} />
          <span>Got it. We&apos;ll reply quickly.</span>
        </div>
      ) : (
        <form className="hhs-req-form" onSubmit={submit} noValidate>
          <label htmlFor="hhs-req-email" className="hhs-sr">
            Work email
          </label>
          <input
            ref={inputRef}
            id="hhs-req-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@yourfirm.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "hhs-req-err" : undefined}
          />
          <button type="submit">Find candidates</button>
          {error && (
            <p id="hhs-req-err" className="hhs-req-err">
              {error}
            </p>
          )}
        </form>
      )}

      <p className="hhs-req-terms">No upfront fees · You only pay if you hire</p>
    </article>
  );
}

/* ---------------- main component ---------------- */

const founders = people.filter((p) => p.id === "justin" || p.id === "jon");

export function HomeHeroSearch() {
  const router = useRouter();
  // Same popup as the cards on /find-candidates: work email first, then the full resume
  const [gateFor, setGateFor] = useState<EnrichedCandidate | null>(null);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [query, setQuery] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const requestInputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const typed = useTypewriter(text.length === 0);
  const resultsRef = useRef<HTMLElement>(null);
  const [scrollTick, setScrollTick] = useState(0);

  // Bring the results into view once they have rendered (layout shifts as the hero grows)
  useEffect(() => {
    if (!scrollTick) return;
    const raf = requestAnimationFrame(() => {
      const el = resultsRef.current;
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(top, 0), behavior: reduce ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(raf);
  }, [scrollTick]);

  // Autosize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    // Empty box stays one line tall: ignore the (possibly wrapping) placeholder when sizing
    if (!text) {
      el.style.height = "";
      el.style.overflowY = "hidden";
      return;
    }
    el.style.overflowY = "";
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [text]);

  // Put the cursor in the box when the page opens (and again when Back returns to it),
  // without scrolling the page. Skipped on phones and for links that jump to a section (#how-it-works etc.).
  useEffect(() => {
    if (window.location.hash) return;
    // Phones: no auto-focus, so the keyboard doesn't pop up and cover the hero on load
    if (window.matchMedia("(max-width: 640px)").matches) return;
    textareaRef.current?.focus({ preventScroll: true });
  }, []);

  // Next keeps this page alive (Activity) and hides it on navigation, which runs the cleanup and
  // clears the safety timer. Reset on cleanup and again when the page is shown, so the box always recovers.
  useEffect(() => {
    setPhase("idle");
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setPhase("idle");
      };
  }, []);

  // Results for the submitted query
  const result = useMemo(() => {
    if (!query) return null;
    const parsed = parseSeatInput(query);
    // Same defaults as /find-candidates: no city means Houston
    const seat: ParsedSeat = { ...parsed, city: parsed.city || "houston-tx" };
    const matches = parsed.role ? matchEnrichedCandidates(seat) : [];
    const real = matches.slice(0, 2);
    const samples = buildSamples(query, parsed, Math.max(0, 2 - real.length));
    const roleLabel = roleName(parsed.role);
    const cityLabel = cityName(seat.city);
    const seatLabel = roleLabel
      ? `${roleLabel.toLowerCase()}${cityLabel ? ` in ${cityLabel}` : ""}`
      : extractRoleLabel(query);
    return { parsed, seat, matches, real, samples, roleLabel, cityLabel, seatLabel };
  }, [query]);

  const findHref = (id?: string) => {
    const params = new URLSearchParams({ q: query });
    if (id) params.set("c", id);
    return `/find-candidates?${params.toString()}`;
  };

  const run = (raw: string) => {
    const q = raw.trim();
    if (!q || phase === "thinking") return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setText(q);
    setPhase("thinking");

    // Hand the search to /find-candidates, which runs it and lists every match
    timers.current.push(
      setTimeout(() => {
        router.push(`/find-candidates?${new URLSearchParams({ q }).toString()}`);
      }, 0)
    );
    // If the page change is slow or fails, give the search box back instead of leaving it spinning
    timers.current.push(setTimeout(() => setPhase("idle"), 8000));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(text);
  };

  const focusRequest = () => {
    requestInputRef.current?.focus({ preventScroll: false });
  };

  return (
    <div className={`hhs${phase === "done" ? " has-results" : ""}`}>
      <div className="hhs-head">

        <h1 id="h1" className="hhs-h1">
          Find the right <TypingPhrase phrases={HIRE_PHRASES} />
          <br className="tp-br" />
          without the guesswork or the{" "}
          <span className="hhs-h1-accent">upfront cost.</span>
        </h1>

        <p className="hhs-lead">
          We work with no upfront fees and no exclusivity.{" "}
          <b className="hl-strip">You pay only if you hire</b>, and every placement carries a{" "}
          <b className="hl-strip">90-day replacement guarantee.</b>
        </p>
      </div>

      {/* Prompt box */}
      <div className={`hhs-box-wrap${focused ? " is-focused" : ""}${phase === "thinking" ? " is-thinking" : ""}`}>
        <div className="hhs-glow" aria-hidden="true" />
        <div className="hhs-ring" aria-hidden="true" />
        <form className="hhs-box" onSubmit={onSubmit} role="search" aria-label="Describe the open position you are hiring for">
          <label htmlFor="hhs-q" className="hhs-sr">
            Describe the open position you are hiring for
          </label>
          <textarea
            ref={textareaRef}
            id="hhs-q"
            className="hhs-input"
            rows={1}
            value={text}
            placeholder={typed}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                run(text);
              }
            }}
          />

          <button
            type="submit"
            className="hhs-submit hhs-submit-top"
            disabled={!text.trim() || phase === "thinking"}
            aria-label="Find candidates for this open position"
          >
            {phase === "thinking" ? <span className="hhs-spin" aria-hidden="true" /> : <ArrowIcon />}
          </button>
        </form>
      </div>

      {/* Results preview */}
      {phase === "done" && result && (
        <section className="hhs-results" aria-labelledby="hhs-results-h" ref={resultsRef}>
          <div className="hhs-results-head">
            <div>
              <p className="hhs-results-kicker">
                {result.matches.length > 0 ? "Screened and available" : "Sourced on request"}
              </p>
              <h2 id="hhs-results-h" className="hhs-results-h">
                {result.matches.length > 0 && result.roleLabel ? (
                  <>
                    {result.matches.length} screened{" "}
                    {result.matches.length === 1 ? result.roleLabel.toLowerCase() : pluralRole(result.roleLabel)}
                    {result.cityLabel ? ` open to roles in ${result.cityLabel.split(",")[0]}` : ""}
                  </>
                ) : (
                  <>Here is what candidates for this open position look like</>
                )}
              </h2>
            </div>
            {result.matches.length > 0 ? (
              <Link className="hhs-see-all" href={findHref()}>
                {result.matches.length === 1 ? "Open redacted resume" : `See all ${result.matches.length} redacted resumes`} <ArrowIcon />
              </Link>
            ) : (
              <button type="button" className="hhs-see-all" onClick={focusRequest}>
                Request a live search <ArrowIcon />
              </button>
            )}
          </div>

          <div className="hhs-layout">
            <div className="hhs-grid">
              {result.real.map((m) => (
                <CandidateDossierCard
                  key={m.candidate.id}
                  c={m.candidate}
                  notes={m.notes}
                  warn={m.warn}
                  actionLabel="Show full resume"
                  action={{ onClick: () => setGateFor(m.candidate) }}
                />
              ))}
              {result.samples.map((s) => (
                <SampleDossierCard
                  key={s.key}
                  title={s.title}
                  location={s.location}
                  pay={s.base}
                  facts={s.experience === "Per your brief" ? "Matched to your brief" : `${s.experience} · matched to your brief`}
                  onRequest={focusRequest}
                />
              ))}
            </div>
            <RequestCard seatLabel={result.seatLabel} inputRef={requestInputRef} />
          </div>
          {gateFor && (
            <WorkEmailGateModal
              candidate={gateFor}
              onClose={() => setGateFor(null)}
              onSuccess={(info) => {
                try {
                  window.sessionStorage.setItem("orion-lead", JSON.stringify(info));
                } catch {
                  /* storage unavailable */
                }
                const id = gateFor.id;
                setGateFor(null);
                router.push(`${findHref(id)}&u=1`);
              }}
            />
          )}

          <p className="hhs-results-foot">
            Resumes stay redacted until the fee agreement is in place. Sample profiles are labelled.
          </p>
        </section>
      )}
    </div>
  );
}
