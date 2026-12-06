"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The anchor (#results / #kit) that appears after submit. Moves focus to its heading and scrolls it into view each time a new result arrives. */
export function ResultSection({ id, seq, title, sub, children }: { id: string; seq: number; title: string; sub?: ReactNode; children: ReactNode }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = h.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, [seq]);
  return (
    <section id={id} className="rs-sec is-paper lt-result" aria-labelledby={`${id}-h`}>
      <div className="rs-wrap">
        <div className="lt-result-head">
          <h2 className="rs-h2" id={`${id}-h`} tabIndex={-1} ref={h}>
            {title}
          </h2>
          {sub && <div className="lt-result-sub">{sub}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
