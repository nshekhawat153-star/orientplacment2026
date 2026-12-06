import React from "react";
import Image from "next/image";
import Link from "next/link";
import "./home-mission.css";
import { people } from "@/data";

/* ------------------------------------------------------------------
   Homepage: our mission. Built from Justin's and Jon's own bios and the
   About page. Professional values only, no personal details, no statistics.
   Copy rules: docs/voice-and-terms-guide.md, plus the warm, employer-first tone
   in the website-content-writing skill.
   ------------------------------------------------------------------ */

const PRINCIPLES: Array<{ title: string; body: string }> = [
  {
    title: "We know hiring is a lot.",
    body: "An open position weighs on your whole team. We take the search off your plate, so you can keep running your business.",
  },
  {
    title: "We do what we say.",
    body: "Integrity, trust and accountability guide every search. Plain terms, no upfront fees, and you only pay if you hire.",
  },
  {
    title: "We build relationships, not just lists.",
    body: "We stay in touch with candidates and senior leaders across industries, so the right people are ready when your position opens.",
  },
];

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

export function HomeMission() {
  const founders = ["justin", "jon"]
    .map((id) => people.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="hmis" id="mission" aria-labelledby="hmis-h">
      <div className="hmis-wrap">
        <div className="hmis-left">
          <p className="hmis-eyebrow">
            <span aria-hidden="true" />
            Our mission
          </p>
          <h2 id="hmis-h" className="hmis-h2">
            Good hires, <em>without the guesswork.</em>
          </h2>
          <p className="hmis-lede">
            We connect strong employers with the right people, and we help candidates land the roles they&rsquo;ve been working toward.
            It&rsquo;s that simple, and we take it personally.
          </p>

          <div className="hmis-by">
            <span className="hmis-faces" aria-hidden="true">
              {founders.map((f) => (
                <Image
                  key={f.id}
                  src={f.photo.startsWith("/") ? f.photo : `/${f.photo}`}
                  alt=""
                  width={44}
                  height={44}
                />
              ))}
            </span>
            <span className="hmis-by-t">
              <strong>Justin &amp; Jon</strong>
              <span>Co-Founders</span>
            </span>
          </div>

          <Link href="/find-candidates" className="hmis-btn">
            Request candidates <ArrowIcon />
          </Link>
        </div>

        <ol className="hmis-list">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="hmis-item">
              <span className="hmis-n" aria-hidden="true">
                0{i + 1}
              </span>
              <div>
                <h3 className="hmis-t">{p.title}</h3>
                <p className="hmis-b">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
