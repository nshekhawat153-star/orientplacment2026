"use client";

import React, { useEffect, useReducer, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import "./home-industries.css";
import { INDUSTRY_LINKS } from "@/data/navLinks";
import { HOME_INDUSTRY_CARDS } from "@/data/homeIndustries";

/* ------------------------------------------------------------------
   Homepage: the industries we recruit for. A simple selector on the left
   (one row per industry) and the chosen industry's photo, one line and tags on
   the right, with a link to its page. Names and links come from src/data/navLinks
   (the same list the header menu uses); photos, summaries and keywords from
   src/data/homeIndustries.
   ------------------------------------------------------------------ */

/** How long each industry stays open before the next one opens on its own */
const ROTATE_MS = 6000;
const TICK_MS = 100;

type RotateState = { active: number; progress: number; moved: boolean };
type RotateAction = { type: "tick"; count: number } | { type: "select"; index: number };

function rotateReducer(state: RotateState, action: RotateAction): RotateState {
  if (action.type === "select") return { active: action.index, progress: 0, moved: true };
  const progress = state.progress + TICK_MS / ROTATE_MS;
  if (progress >= 1) return { active: (state.active + 1) % action.count, progress: 0, moved: true };
  return { ...state, progress };
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

export function HomeIndustries() {
  const items = HOME_INDUSTRY_CARDS.map((c) => ({ ...c, link: INDUSTRY_LINKS.find((l) => l.href === `/industries/${c.slug}`) })).filter(
    (c): c is typeof c & { link: NonNullable<typeof c.link> } => !!c.link
  );
  const [{ active, progress, moved }, dispatch] = useReducer(rotateReducer, { active: 0, progress: 0, moved: false });
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => true
  );

  /** Auto-advance: the bar fills over ROTATE_MS, then the next industry opens. Stops while the pointer is inside, and for reduced motion. */
  useEffect(() => {
    if (paused || reduceMotion || items.length < 2) return;
    const id = window.setInterval(() => dispatch({ type: "tick", count: items.length }), TICK_MS);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, items.length]);

  const select = (i: number) => dispatch({ type: "select", index: i });

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
    select(next);
    document.getElementById(`hind-tab-${items[next].slug}`)?.focus();
  };

  return (
    <section className="hind" id="industries" aria-labelledby="hind-h">
      <div className="hind-wrap">
        <header className="hind-head">
          <p className="hind-eyebrow">
            <span aria-hidden="true" />
            Industries we serve
          </p>
          <h2 id="hind-h" className="hind-h2">
            Find talent in <em>your field.</em>
          </h2>
        </header>

        <div
          className={`hind-split${paused ? " is-paused" : ""}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="hind-tabs" role="tablist" aria-label="Industries we serve" aria-orientation="vertical">
            {items.map((it, i) => (
              <button
                key={it.slug}
                type="button"
                role="tab"
                id={`hind-tab-${it.slug}`}
                aria-selected={i === active}
                aria-controls={`hind-panel-${it.slug}`}
                tabIndex={i === active ? 0 : -1}
                className={`hind-tab${i === active ? " is-on" : ""}`}
                onClick={() => select(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className="hind-tab-n" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="hind-tab-t">
                  <span className="hind-tab-name">{it.link.label}</span>
                  <span className="hind-tab-desc">{it.blurb}</span>
                </span>
                <span className="hind-tab-go" aria-hidden="true">
                  <ArrowIcon />
                </span>
                {i === active && !reduceMotion && (
                  <span className="hind-bar" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
                )}
              </button>
            ))}
          </div>

          {/* Every industry's card is always in the HTML. With JavaScript on, only the chosen one shows (html.js, see
              home-industries.css); with it off, the selector is hidden and the three cards show one under the other. */}
          <div className="hind-panels">
            {items.map((it, i) => (
              <div
                key={it.slug}
                className={`hind-panel${i === active ? " is-on" : ""}${i === active && moved ? " is-swap" : ""}`}
                id={`hind-panel-${it.slug}`}
                role="tabpanel"
                aria-labelledby={`hind-tab-${it.slug}`}
              >
                <div className="hind-photo">
                  <Image
                    src={it.image}
                    alt=""
                    fill
                    sizes="(max-width: 900px) 100vw, 640px"
                    className="hind-img"
                  />
                </div>
                <div className="hind-info">
                  <h3 className="hind-panel-name">{it.link.label}</h3>
                  <p className="hind-panel-blurb">{it.blurb}</p>
                  <p className="hind-sum">{it.summary}</p>
                  <div className="hind-tags">
                    {it.keywords.map((k) => (
                      <span key={k} className="hind-tag">
                        {k}
                      </span>
                    ))}
                  </div>
                  <Link href={it.link.href} className="hind-btn">
                    Explore {it.link.label.toLowerCase()} <ArrowIcon />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
