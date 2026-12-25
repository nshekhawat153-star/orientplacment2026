import React from "react";
import { trust } from "@/data";
import { GMark, Stars } from "./icons";

export interface RatingBadgeProps {
  size?: "sm" | "md" | "lg";
  dark?: boolean;
  link?: boolean;
}

export function RatingBadge({ size, dark, link }: RatingBadgeProps) {
  const cls = `rating${size ? ` rating-${size}` : ""}${dark ? " on-dark" : ""}`;
  const content = (
    <>
      <GMark />
      <b>{trust.rating}</b>
      <Stars />
      <span className="rc">{trust.reviews} Google reviews</span>
    </>
  );

  if (link) {
    return (
      <a
        className={cls}
        href={trust.google}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
        <span className="sr"> (opens Google)</span>
      </a>
    );
  }

  return <span className={cls}>{content}</span>;
}

export function TrustLine({
  kind = "employer",
  dark = false,
  className = "",
  style,
}: {
  kind?: "employer" | "candidate";
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const tail =
    kind === "candidate"
      ? "always free for candidates"
      : "no fee unless you hire";
  return (
    <p
      className={`trust-line${dark ? " on-dark" : ""}${className ? ` ${className}` : ""}`}
      style={style}
    >
      <Stars />
      <span>
        <b>{trust.rating} on Google</b> · {tail}
      </span>
    </p>
  );
}

// One source for the homepage ticker and the /hire-attorneys ticker (TermsTicker.tsx).
export const TRUST_TICKER_ITEMS = [
  { num: "5.0 ★", label: `Google Rating (${trust.reviews} Reviews)` },
  { num: "Since 2022", label: "Fort Lauderdale, Florida" },
  { num: "~30 Days", label: "Average Time to Fill" },
  { num: "90 Days", label: "Replacement Guarantee" },
  { num: "$0 Upfront", label: "Contingency Basis" },
];

export function TrustTicker() {
  const items = TRUST_TICKER_ITEMS;

  // Repeat sequence so that after the last item it immediately repeats with zero blank gap
  const sequence = [...items, ...items, ...items];

  return (
    <div className="ticker-wrapper" aria-label="Key verifiable facts about Orion Placement">
      <div className="ticker-track" role="list">
        {[0, 1].map((setIdx) =>
          sequence.map((item, idx) => (
            <div
              key={`t-${setIdx}-${idx}`}
              className="ticker-pill"
              role={setIdx === 0 && idx < items.length ? "listitem" : undefined}
              aria-hidden={setIdx === 1 || idx >= items.length ? true : undefined}
            >
              <span className="ticker-bullet" aria-hidden="true">✦</span>
              <span className="ticker-num">
                {item.num.endsWith(" ★") ? (
                  <>
                    {item.num.slice(0, -2)}{" "}
                    <span style={{ color: "#FBBF24" }}>★</span>
                  </>
                ) : (
                  item.num
                )}
              </span>
              <span className="ticker-lbl">{item.label}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function TrustBar({
  kind = "employer",
}: {
  kind?: "employer" | "candidate";
}) {
  const fmtNum = (n: string | number) => {
    const s = String(n);
    if (s.endsWith("+")) {
      return (
        <>
          {s.slice(0, -1)}
          <span className="tb-plus">+</span>
        </>
      );
    }
    return s;
  };

  const placeCity = trust.place.split(",")[0];

  const cells =
    kind === "candidate"
      ? [
        {
          num: trust.rating,
          label: (
            <>
              <div className="tb-stars">
                <Stars />
              </div>
              <span className="tb-sub">on Google, {trust.reviews} reviews</span>
            </>
          ),
        },
        {
          num: (
            <>
              {trust.jonNamed}
              <small className="tb-of"> of {trust.reviews}</small>
            </>
          ),
          label: (
            <span className="tb-sub">
              reviews name Jon, who sends firms candidate submissions
            </span>
          ),
        },
        {
          num: "$0",
          label: <span className="tb-sub">cost to candidates, always</span>,
        },
        {
          num: trust.since,
          label: (
            <span className="tb-sub">recruiting since, based in {placeCity}</span>
          ),
        },
      ]
      : [
        {
          num: trust.rating,
          label: (
            <>
              <div className="tb-stars">
                <Stars />
              </div>
              <span className="tb-sub">on Google, {trust.reviews} reviews</span>
            </>
          ),
        },
        {
          num: fmtNum(trust.last12MonthsPlacements || trust.placements),
          label: <span className="tb-sub">hires in past 12 months</span>,
        },
        {
          num: fmtNum(trust.activePool),
          label: <span className="tb-sub">active legal talent pool</span>,
        },
        {
          num: "90 Days",
          label: <span className="tb-sub">replacement guarantee</span>,
        },
      ];

  return (
    <div className="trustbar">
      {cells.map((c, idx) => (
        <div key={idx} className={`tb tb-${idx}`}>
          <div className="tb-inner">
            <b className="tb-n">{c.num}</b>
            <div className="tb-l">{c.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CalendlyLink({
  label = "Book a call with Justin",
  className = "cal-link",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <a
      className={className}
      href={trust.calendly}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </a>
  );
}
