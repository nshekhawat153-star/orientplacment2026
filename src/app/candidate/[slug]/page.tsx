import React, { Suspense } from "react";
import type { Metadata } from "next";
import "./candidate-profile.css";
import { candidates, findCandidate, findCity, findRole } from "@/data";
import { CandidateResumeClient } from "./CandidateResumeClient";
import { ApiResumeClient } from "./ApiResumeClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return candidates.map((c) => ({ slug: c.id.toLowerCase() }));
}

/* The route param is an opaque resume id. Today it resolves against the sample
   candidates only; a later resume API can replace this lookup. */
function getCandidate(slug: string) {
  return findCandidate(slug.toUpperCase()) || candidates.find((item) => item.id.toLowerCase() === slug.toLowerCase());
}

const NO_INDEX = { index: false, follow: false } as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const c = getCandidate(slug);
  if (!c) {
    return {
      title: "Candidate Redacted Resume | Orion Placement",
      description:
        "A redacted resume for a candidate at an Orion Placement partner firm. Details are released with approval from the candidate.",
      robots: NO_INDEX,
    };
  }
  const r = findRole(c.role);
  const ct = findCity(c.city);
  const roleShort = r ? r.short : "legal";
  const where = ct ? ` in ${ct.name}` : "";
  const article = /^[aeiou]/i.test(roleShort) ? "an" : "a";
  const titles = [
    `${c.id}: ${roleShort} candidate${where} | Orion Placement`,
    `${c.id}: ${roleShort} candidate${where} | Orion`,
    `${c.id}: ${roleShort} | Orion`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `Redacted resume for ${c.id}, ${article} ${roleShort} candidate${where}. Details are released with approval from the candidate.`,
    robots: NO_INDEX,
  };
}

/* Sample candidates keep their static pages. Any other id is a real resume id from the Website API:
   the page is opened right after the work email is verified and loads the resume in the browser. */
async function ResumeBody({ params }: PageProps) {
  const { slug } = await params;
  const c = getCandidate(slug);
  if (c) return <CandidateResumeClient candidateId={c.id} />;
  return <ApiResumeClient resumeId={slug} />;
}

export default function CandidateResumePage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="cr-wait" aria-busy="true" />}>
      <ResumeBody params={params} />
    </Suspense>
  );
}
