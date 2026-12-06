import React from "react";
import type { Metadata } from "next";
import { cities } from "@/data";
import { PkHero, PkSection, PkCards, PkCallCard } from "@/components/PageKit";

export const metadata: Metadata = {
  title: "Cities We Recruit In | Orion Placement",
  description:
    "Browse the cities where we help law firms hire attorneys and paralegals. Open a city to see pay and hiring help for your area.",
  alternates: { canonical: "https://www.orionplacement.com/cities" },
};

export default function CitiesPage() {
  return (
    <>
      <PkHero
        eyebrow="Cities"
        title="Cities "
        accent="we recruit in."
        lead="Pick a city to see pay and hiring help for your area. If yours isn’t listed, tell us about your open position anyway."
        primary={{ label: "Submit an open position", href: "/submit-job" }}
        secondary={{ label: "Browse all resources", href: "/resources" }}
      />
      <PkSection tone="light" kicker="All cities" title="Hiring help," accent="city by city">
        <PkCards
          cols={3}
          items={cities.map((c) => ({
            title: `${c.name}, ${c.state}`,
            text: `Pay and hiring help for law firms in ${c.name}.`,
            href: `/locations/${c.stateSlug}/${c.citySlug}`,
          }))}
        />
      </PkSection>
      <PkSection tone="dark">
        <PkCallCard />
      </PkSection>
    </>
  );
}
