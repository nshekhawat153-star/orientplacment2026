import React from "react";
import type { Metadata } from "next";
import { roles } from "@/data";
import { PkHero, PkSection, PkCards, PkCallCard } from "@/components/PageKit";

export const metadata: Metadata = {
  title: "Legal Practice Areas We Recruit For | Orion Placement",
  description:
    "Browse the attorney and paralegal practice areas we recruit for. Open a practice area to see pay, candidates and how hiring works.",
  alternates: { canonical: "https://www.orionplacement.com/practice-areas" },
};

export default function PracticeAreasPage() {
  return (
    <>
      <PkHero
        eyebrow="Practice areas"
        title="Practice areas "
        accent="we recruit for."
        lead="Pick a practice area to see pay, candidates and how hiring works. If yours isn’t listed, tell us about your open position anyway."
        primary={{ label: "Submit an open position", href: "/submit-job" }}
        secondary={{ label: "Browse all resources", href: "/resources" }}
      />
      <PkSection tone="light" kicker="All practice areas" title="Attorneys and paralegals," accent="by practice area">
        <PkCards
          cols={3}
          items={roles.map((r) => ({
            title: r.name,
            text: `Pay, candidates and hiring help for a ${r.short}.`,
            href: `/roles/${r.slug}`,
          }))}
        />
      </PkSection>
      <PkSection tone="dark">
        <PkCallCard />
      </PkSection>
    </>
  );
}
