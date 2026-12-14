"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ToolData } from "@/components/leadtool/toolData";
import { PkSection } from "@/components/PageKit";
import { ResourceModal } from "./ResourceModal";
import { ResourceRequestCard } from "./ResourceRequestCard";
import {
  INDUSTRY_LABEL,
  LIBRARY,
  TYPE_LABEL,
  TYPE_SINGULAR,
  type Hub,
  type Industry,
  type LibraryItem,
  type ResourceId,
  type ResourceType,
} from "./resourceConfig";

const Mail = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const ToolIcon = ({ kind }: { kind: "salary" | "jobs" }) => (
  <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "salary" ? (
      <>
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
        <path d="M13 5.5l3-2 3 2" />
      </>
    ) : (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2.5" />
        <path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7M3 13h18" />
      </>
    )}
  </svg>
);

type Aud = "employers" | "jobseekers";
const HUB: Record<Aud, Hub> = { employers: "employer", jobseekers: "candidate" };
const INDUSTRY_ORDER: Industry[] = ["legal", "finance", "executive"];
const TYPE_ORDER: ResourceType[] = ["guide", "template", "tool"];

/** Read ?for=&industry=&type= from the address; anything invalid falls back to the defaults. */
function readQuery(): { aud: Aud; industry: string; type: string } {
  const q = new URLSearchParams(window.location.search);
  const f = q.get("for");
  const i = q.get("industry");
  const t = q.get("type");
  return {
    aud: f === "jobseekers" ? "jobseekers" : "employers",
    industry: INDUSTRY_ORDER.includes(i as Industry) ? (i as string) : "all",
    type: TYPE_ORDER.includes(t as ResourceType) ? (t as string) : "all",
  };
}

/** The filters a view really offers: industry and type fall back to "all" when the audience has no resource for them. */
function resolve(aud: Aud, industryQ: string, typeQ: string) {
  const forAud = LIBRARY.filter((r) => r.hub === HUB[aud]);
  const industries = INDUSTRY_ORDER.filter((i) => forAud.some((r) => r.industries.includes(i)));
  const industry = industries.includes(industryQ as Industry) ? industryQ : "all";
  const forInd = forAud.filter((r) => industry === "all" || r.industries.includes(industry as Industry));
  const types = TYPE_ORDER.filter((t) => forInd.some((r) => r.type === t));
  const type = types.includes(typeQ as ResourceType) ? typeQ : "all";
  return { industries, industry, forInd, types, type };
}

function queryFor(a: Aud, i: string, t: string, pathname: string) {
  const q = new URLSearchParams();
  if (a !== "employers") q.set("for", a);
  if (i !== "all") q.set("industry", i);
  if (t !== "all") q.set("type", t);
  const s = q.toString();
  return s ? `${pathname}?${s}` : pathname;
}

/** The /resources library: audience switch, industry chips, type select, a featured card and the grid. Everything renders from LIBRARY. */
export function ResourceHub({ data }: { data: ToolData }) {
  const router = useRouter();
  const pathname = usePathname();
  const [aud, setAud] = useState<Aud>("employers");
  const [industryQ, setIndustryQ] = useState("all");
  const [typeQ, setTypeQ] = useState("all");
  const [open, setOpen] = useState<ResourceId | null>(null);
  const close = useCallback(() => setOpen(null), []);

  // Apply the query once on load (the server render always uses the defaults), and replace invalid values in the address bar.
  /* eslint-disable react-hooks/set-state-in-effect -- reads the address bar once after hydration */
  useEffect(() => {
    const q = readQuery();
    setAud(q.aud);
    setIndustryQ(q.industry);
    setTypeQ(q.type);
    const r = resolve(q.aud, q.industry, q.type);
    const want = queryFor(q.aud, r.industry, r.type, window.location.pathname);
    if (want !== window.location.pathname + window.location.search) router.replace(want, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const { industries, industry, forInd, types, type } = resolve(aud, industryQ, typeQ);
  const matches = forInd.filter((r) => type === "all" || r.type === type);
  const featured = matches.find((r) => r.featured);
  const rest = matches.filter((r) => r !== featured);

  const update = (next: { aud?: Aud; industry?: string; type?: string }) => {
    const a = next.aud ?? aud;
    // Resolve against the new view so a value it doesn't offer is dropped from state and the URL.
    const r = resolve(a, next.industry ?? industry, next.type ?? type);
    setAud(a);
    setIndustryQ(r.industry);
    setTypeQ(r.type);
    router.replace(queryFor(a, r.industry, r.type, pathname), { scroll: false });
  };

  const card = (r: LibraryItem, wide = false) => {
    const tags = (
      <div className="rh-tags">
        <span className="rh-tag">{TYPE_SINGULAR[r.type]}</span>
        {r.industries.map((i) => (
          <span key={i} className="rh-tag is-ind">
            {INDUSTRY_LABEL[i]}
          </span>
        ))}
      </div>
    );
    const action =
      r.delivery === "email" ? (
        <button type="button" className="rh-get" onClick={() => setOpen(r.id)} aria-haspopup="dialog">
          <Mail />
          Get it by email
        </button>
      ) : (
        <Link href={r.href} className="rh-get">
          {r.cta}
          <Arrow />
        </Link>
      );
    const media =
      r.delivery === "email" ? (
        <div className="rh-photo">
          <Image src={r.img.src} alt={r.img.alt} width={r.img.w} height={r.img.h} sizes={wide ? "(max-width: 900px) 100vw, 480px" : "(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 290px"} />
        </div>
      ) : (
        <div className="rh-photo rh-iconpanel">
          <ToolIcon kind={r.icon} />
        </div>
      );
    return (
      <li key={r.id} className={`rh-card${wide ? " rh-featured" : ""}`}>
        {media}
        <div className="rh-body">
          {wide && <span className="rh-pill">Featured</span>}
          {tags}
          <h3>{r.title}</h3>
          <p>{r.card}</p>
          {action}
        </div>
      </li>
    );
  };

  const n = matches.length;
  const chip = (value: string, label: string) => (
    <button key={value} type="button" className="rh-chip" aria-pressed={industry === value} onClick={() => update({ industry: value })}>
      {label}
    </button>
  );

  return (
    <>
      <PkSection tone="light" kicker="The library" title="Find what" accent="you need." lead="Filter by who it's for, your industry and the kind of resource.">
        <div className="rh-filters">
          <div className="rh-seg" role="group" aria-label="Who it's for">
            <button type="button" aria-pressed={aud === "employers"} onClick={() => update({ aud: "employers" })}>
              For employers
            </button>
            <button type="button" aria-pressed={aud === "jobseekers"} onClick={() => update({ aud: "jobseekers" })}>
              For job seekers
            </button>
          </div>
          <div className="rh-chips" role="group" aria-label="Industry">
            {chip("all", "All")}
            {industries.map((i) => chip(i, INDUSTRY_LABEL[i]))}
          </div>
          <label className="rh-type">
            <span>Type</span>
            <select value={type} onChange={(e) => update({ type: e.target.value })}>
              <option value="all">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="rh-count" role="status" aria-live="polite">
          {n} {n === 1 ? "resource" : "resources"}
        </p>

        {featured && <ul className="rh-feat-list">{card(featured, true)}</ul>}
        <ul className="rh-grid">
          {rest.map((r) => card(r))}
          <ResourceRequestCard candidate={aud === "jobseekers"} />
        </ul>
      </PkSection>

      {open && <ResourceModal id={open} data={data} onClose={close} />}
    </>
  );
}
