import React from "react";
import Image from "next/image";
import Link from "next/link";
import "./people-section.css";
import { people, trust } from "@/data";

/* ------------------------------------------------------------------
   Founders: used on the homepage and /about.
   One portrait, one line on what each founder does, one number, one link.
   Copy sticks to what the client confirmed in the questionnaire.
   ------------------------------------------------------------------ */

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

interface FounderView {
  id: "justin" | "jon";
  /** Two facts the client confirmed in the questionnaire */
  stats: Array<{ value: string; label: string }>;
  link?: { label: string; href: string; external?: boolean };
  /** Phrases from the bio to highlight (must appear word for word in the bio) */
  marks: string[];
  /** Where the face sits in the photo, so both crops line up */
  focus: string;
}

/** Wraps the listed phrases in <mark>. Phrases not found in the text are ignored. */
function Highlighted({ text, marks }: { text: string; marks: string[] }) {
  if (!marks.length) return <>{text}</>;
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`, "g"));
  return (
    <>
      {parts.map((part, i) => (marks.includes(part) ? <mark key={i}>{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>))}
    </>
  );
}

const FOUNDERS: FounderView[] = [
  {
    id: "justin",
    stats: [
      { value: "11 yrs", label: "in recruiting" },
      { value: trust.clientFirms, label: "signed clients" },
    ],
    marks: ["strategic hires", "land the roles"],
    focus: "50% 30%",
  },
  {
    id: "jon",
    stats: [
      { value: "20 yrs", label: "in recruiting" },
      { value: trust.placements, label: "placements made" },
    ],
    marks: ["senior executives and influential leaders", "the right people"],
    focus: "68% 22%",
  },
];

export function PersonCard({ pid }: { pid: "justin" | "jon"; row?: boolean }) {
  const p = people.find((x) => x.id === pid) || people[0];
  const v = FOUNDERS.find((f) => f.id === pid) || FOUNDERS[0];
  
  return (
    <article className="fdr-card" id={`founder-${pid}`}>
      <div className="fdr-photo">
        <div className="fdr-photo-frame">
          <Image
            src={p.photo.startsWith("/") ? p.photo : `/${p.photo}`}
            alt={`${p.name}, ${p.title}`}
            fill
            sizes="(max-width: 640px) 92vw, 340px"
            style={{ objectFit: "cover", objectPosition: v.focus }}
          />
          {/* Phones only: name sits on the photo, the heading below is kept for screen readers */}
          <div className="fdr-photo-cap" aria-hidden="true">
            <span className="fdr-photo-name">{p.name}</span>
          </div>
        </div>
      </div>

      <div className="fdr-body">
        <h3 className="fdr-name">{p.name}</h3>
        <p className="fdr-title">{p.title}</p>
        <p className="fdr-does">
          <Highlighted text={p.does} marks={v.marks} />
        </p>

        <dl className="fdr-stats">
          {v.stats.map((st) => (
            <div key={st.label}>
              <dt>{st.label}</dt>
              <dd>{st.value}</dd>
            </div>
          ))}
        </dl>

        {v.link && (
          <a className="fdr-link" href={v.link.href}>
            {v.link.label} <ArrowIcon />
          </a>
        )}
      </div>
    </article>
  );
}

/** "Have an open role to fill? Send it to Justin" — placed by the page that uses it */
export function FounderCta({ className = "" }: { className?: string }) {
  return (
    <p className={`fdr-cta ${className}`.trim()}>
      Have an open position to fill?{" "}
      <Link href="/submit-job">
        Start a custom search <ArrowIcon />
      </Link>
    </p>
  );
}

export function PeopleSection({ showCta = true }: { showCta?: boolean }) {
  return (
    <div className="fdr">
      <div className="fdr-grid">
        <PersonCard pid="justin" />
        <PersonCard pid="jon" />
      </div>

      {showCta && (
        <div className="fdr-cta-wrap">
          <FounderCta />
        </div>
      )}
    </div>
  );
}
