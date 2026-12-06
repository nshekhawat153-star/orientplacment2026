"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import "@/app/jobs/jobs-redesign.css";
import "./role-city-jobs.css";
import { jobs, roles, cities, findCity, findRole, findBand, fmt } from "@/data";
import { JobListCard } from "@/app/jobs/components/JobListCard";
import { JobSeatPane } from "@/app/jobs/components/JobSeatPane";
import { useLiveJobs } from "@/app/jobs/components/useLiveJobs";
import { roleCityQuery, type JobView } from "@/lib/job-view";
import type { JobsQuery } from "@/lib/orion-api";
import { PkHero, PkSection, PkCallCard, PkArrow } from "@/components/PageKit";

/* /jobs/[role]/[city]: same cards and seat pane as /jobs, scoped to one role and city. */
export default function JobsClient({ roleParam, cityParam }: { roleParam: string; cityParam: string }) {
  const roleSlug = roleParam || "estate-planning-attorney";
  const citySlug = cityParam || "houston-tx";

  // Unknown role slugs show a label taken from the slug (same as the page title) instead of the default role
  const slugLabel = roleSlug.split("-").filter(Boolean).join(" ").toLowerCase();
  const role = findRole(roleSlug) || {
    ...roles[0],
    name: slugLabel.charAt(0).toUpperCase() + slugLabel.slice(1),
    short: slugLabel,
  };
  const city = findCity(citySlug) || cities[0];

  // Live open positions for this role + city (the page itself stays prerendered; only this list is fetched in the browser)
  const query: JobsQuery = roleCityQuery(roleSlug, city.slug);
  if (!findRole(roleSlug) && slugLabel) query.q = slugLabel; // unknown role slug: search by its words
  const live = useLiveJobs(query, 20);
  const list = live.jobs;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const active: JobView | null = list.find((j) => j.id === activeId) || list[0] || null;
  const band = findBand(citySlug, roleSlug);

  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const select = (j: JobView) => {
    setActiveId(j.id);
    if (window.innerWidth < 1024) setSheet(true);
  };

  const otherRoles = roles
    .filter((r) => r.slug !== roleSlug)
    .map((r) => ({ r, listed: jobs.some((j) => j.role === r.slug && j.city === citySlug) }))
    .filter((x) => x.listed);
  const otherCities = cities
    .filter((c) => c.slug !== citySlug)
    .map((c) => ({ c, listed: jobs.some((j) => j.role === roleSlug && j.city === c.slug), b: findBand(c.slug, roleSlug) }))
    .filter((x) => x.listed || x.b)
    .slice(0, 6);

  return (
    <div className="jb rc">
      <PkHero
        eyebrow={
          live.loading || live.failed
            ? "Open positions · pay shown when the firm shares it"
            : `${live.total.toLocaleString("en-US")} open ${live.total === 1 ? "position" : "positions"} · pay shown when the firm shares it`
        }
        title={`${role.name} jobs`}
        accent={`in ${city.name}.`}
        lead={`Lateral open positions at boutique and mid-size ${city.name} firms${band ? `. Market base for this role runs ${fmt.range(band.b1)} to ${fmt.range(band.b3)} by experience` : ""}. Your name stays private until you say yes.`}
        primary={{ label: "Submit your resume", href: `/upload-resume#role=${roleSlug}&city=${citySlug}` }}
        secondary={{ label: "All legal jobs", href: "/jobs" }}
      />

      <section className="jb-results rc-results" aria-label="Open positions">
        <div className="jb-wrap">
          {live.loading ? (
            <div className="jb-split">
              <div className="jb-list" role="status" aria-busy="true" aria-label="Loading jobs">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="jb-skel" aria-hidden="true">
                    <span className="jb-skel-bar is-k" />
                    <span className="jb-skel-bar is-t" />
                    <span className="jb-skel-bar is-m" />
                    <span className="jb-skel-bar is-p" />
                    <span className="jb-skel-bar is-f" />
                  </div>
                ))}
              </div>
              <div className="jb-pane" />
            </div>
          ) : live.failed ? (
            <div className="jb-empty" role="alert">
              <h3>We couldn’t load the open positions.</h3>
              <p>{live.errorMessage}</p>
              <div className="jb-empty-actions">
                <button type="button" className="jb-btn is-dark" onClick={live.retry}>
                  Try again
                </button>
                <Link href="/jobs" className="jb-btn is-line">
                  See all open positions
                </Link>
              </div>
            </div>
          ) : list.length === 0 ? (
            <div className="jb-empty">
              <h3>No listed {role.name.toLowerCase()} open position in {city.name} today.</h3>
              <p>Many open positions are filled before they’re posted. Submit your resume in confidence and our team will reach out when one fits.</p>
              <div className="jb-empty-actions">
                <Link href={`/upload-resume#role=${roleSlug}&city=${citySlug}`} className="jb-btn is-dark">
                  Submit your resume
                </Link>
                <Link href="/jobs" className="jb-btn is-line">
                  See all open positions
                </Link>
              </div>
            </div>
          ) : (
            <div className="jb-split">
              <div className="jb-list">
                {list.map((j) => (
                  <JobListCard key={j.id} job={j} selected={active?.id === j.id} onSelect={select} />
                ))}
                {live.hasMore && (
                  <button type="button" className="jb-more" onClick={live.loadMore} disabled={live.loadingMore}>
                    {live.loadingMore ? "Loading…" : `Show ${Math.min(20, Math.max(1, live.total - list.length))} more open positions`}
                    <span>
                      {list.length.toLocaleString("en-US")} of {live.total.toLocaleString("en-US")}
                    </span>
                  </button>
                )}
                <div className="jb-listnote">
                  <p>
                    <b>Not the right open position?</b> Submit your resume and our team will match you to unlisted {city.name} open positions.
                  </p>
                  <Link href={`/upload-resume#role=${roleSlug}&city=${citySlug}`}>Submit your resume in confidence →</Link>
                </div>
              </div>
              <div className="jb-pane">{active && <JobSeatPane key={active.id} job={active} />}</div>
            </div>
          )}
        </div>
      </section>

      <PkSection tone="dark" kicker="Related" title="More open positions" accent="nearby.">
        <div className="rc-related">
          {otherRoles.length > 0 && (
            <div className="rc-list">
              <div className="rc-list-h">
                <b>Other roles in {city.name}</b>
              </div>
              {otherRoles.map(({ r }) => (
                <Link key={r.slug} href={`/jobs/${r.slug}/${citySlug}`}>
                  <span>{r.name}</span>
                </Link>
              ))}
            </div>
          )}
          <div className="rc-list">
            <div className="rc-list-h">
              <b>{role.name} in other cities</b>
            </div>
            {otherCities.map(({ c }) => (
              <Link key={c.slug} href={`/jobs/${roleSlug}/${c.slug}`}>
                <span>
                  {c.name}, {c.state}
                </span>
              </Link>
            ))}
          </div>
        </div>
        {band && (
          <p className="rc-guide">
            <Link href={`/salaries?role=${roleSlug}&city=${citySlug}`}>
              {city.name} {role.name.toLowerCase()} salary guide <PkArrow size={14} />
            </Link>
          </p>
        )}
      </PkSection>

      <PkSection tone="light">
        <PkCallCard
            audience="candidate"
          title="Want open positions that never"
          accentWords="get posted?"
          text="Fifteen private minutes with our team. Your current firm never knows you’re looking."
          secondary={{ label: "Check your pay", href: "/salary-check" }}
        />
      </PkSection>

      {sheet && active && (
        <div className="jb-sheet" role="dialog" aria-modal="true" aria-label={active.title}>
          <JobSeatPane key={active.id} job={active} onClose={() => setSheet(false)} />
        </div>
      )}
    </div>
  );
}
