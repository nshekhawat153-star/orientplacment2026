"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import "./typing-phrase.css";

const TYPE_MS = 85; // per character typed
const DELETE_MS = 42; // per character deleted
const HOLD_MS = 1900; // a finished phrase stays on screen
const GAP_MS = 320; // empty pause before the next phrase starts

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const readReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A phrase inside a heading, in its own fixed slot on its own line that is typed out, held, deleted and replaced by the next one
 * ("attorney hire" -> "paralegal hire" -> "accounting hire" -> "finance hire" -> "executive hire" -> "leadership hire"), with a blinking caret.
 *
 * - The server renders (and the first paint shows) the first phrase in full, so it reads fine without JavaScript.
 * - Reduced motion: no typing and no caret, the first phrase stays.
 * - Screen readers get the whole list once, not every keystroke.
 */
export function TypingPhrase({ phrases }: { phrases: string[] }) {
  const [idx, setIdx] = useState(0);
  const [chars, setChars] = useState(phrases[0]?.length ?? 0);
  const [phase, setPhase] = useState<"hold" | "delete" | "gap" | "type">("hold");
  const still = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);

  useEffect(() => {
    if (still || phrases.length < 2) return;
    const full = phrases[idx].length;
    let t: number;
    if (phase === "hold") {
      t = window.setTimeout(() => setPhase("delete"), HOLD_MS);
    } else if (phase === "delete") {
      t = window.setTimeout(() => {
        if (chars <= 1) {
          setChars(0);
          setPhase("gap");
        } else setChars(chars - 1);
      }, DELETE_MS);
    } else if (phase === "gap") {
      t = window.setTimeout(() => {
        setIdx((idx + 1) % phrases.length);
        setPhase("type");
      }, GAP_MS);
    } else {
      t = window.setTimeout(() => {
        const next = chars + 1;
        setChars(next);
        if (next >= full) setPhase("hold");
      }, TYPE_MS);
    }
    return () => window.clearTimeout(t);
  }, [phase, chars, idx, phrases, still]);

  const shown = phrases[idx].slice(0, chars);

  return (
    <span className="tp">
      <span className="tp-sr">{phrases.join(", ")}</span>
      {/* invisible copies of every phrase hold the slot open at the widest one, so nothing around it ever moves */}
      {phrases.map((p) => (
        <span key={p} className="tp-size" aria-hidden="true">
          {p}
        </span>
      ))}
      <span className="tp-typed" aria-hidden="true">
        {shown}
        {!still && <span className={`tp-caret${phase === "hold" ? " is-blink" : ""}`} />}
      </span>
    </span>
  );
}
