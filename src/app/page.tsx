 import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { TrustTicker, RatingBadge } from "@/components/Rating";
import { HomeReviews } from "@/components/HomeReviews";
import { HomeIndustries } from "@/components/HomeIndustries";
import { HomeMission } from "@/components/HomeMission";
import { HomeProcessTerms } from "@/components/HomeProcessTerms";
import { PeopleSection, FounderCta } from "@/components/PeopleSection";
import { HomeFaqTools, HomeResources, HOME_FAQS } from "@/components/HomeFaqTools";
import { HomeStickyBar } from "@/components/HomeStickyBar";
import { ScrollRevealProvider } from "@/components/ScrollRevealProvider";
import { HomeFinalCta } from "@/components/HomeFinalCta";
import { HomeHeroSearch } from "@/components/HomeHeroSearch";

export const metadata: Metadata = {
  title: "Legal, Finance & Executive Recruiters | Orion Placement",
  description:
    "Recruiters for law firms and companies hiring attorneys, paralegals, finance and accounting staff and senior leaders. No upfront fees.",
  alternates: {
    canonical: "https://www.orionplacement.com/",
  },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.orionplacement.com/#org",
        name: "Orion Placement",
        url: "https://www.orionplacement.com/",
        foundingDate: "2022",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Fort Lauderdale",
          addressRegion: "FL",
          addressCountry: "US",
        },
      },
      {
        "@type": "EmploymentAgency",
        name: "Orion Placement",
        url: "https://www.orionplacement.com/",
        parentOrganization: {
          "@id": "https://www.orionplacement.com/#org",
        },
        areaServed: "US",
        description:
          "Contingency recruiting for employers hiring in legal, finance and executive search: attorneys, paralegals, finance and accounting professionals and senior leaders.",
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.orionplacement.com/",
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScrollRevealProvider />
      <HomeStickyBar />
        {/* 1. HERO: describe the open position, see who fits (HomeHeroSearch) */}
        <section className="hero-cinematic" aria-labelledby="h1">
          <div className="hero-content-wrap">
            <HomeHeroSearch />
          </div>

          {/* Static proof row: part of the hero, shares its background (same as hire-attorneys) */}
          <div className="trust-ticker-strip" aria-label="Orion verified numbers">
            <TrustTicker />
          </div>
        </section>

        {/* 3. Who we are — moved up so visitors meet Justin & Jon early */}
        <section className="block who-we-are-sec" id="who-we-are">
          <div className="wrap">
            <div className="who-head-split">
              {/* Left Column: Eyebrow, Heading, Google Review Badge */}
              <div className="who-head-col who-head-col-left">
                <div className="badge-capsule">
                  <span className="badge-dot" />
                  WHO WE ARE
                </div>
                <h2 className="sec-title-lg">
                  Two founders you can{" "}
                  <span className="serif-accent">talk to directly.</span>
                </h2>
                <div className="who-head-rating">
                  <RatingBadge size="lg" />
                </div>
              </div>

              {/* Subtle Vertical Divider between columns on desktop */}
              <div className="who-head-vdivider" aria-hidden="true" />

              {/* Right Column: one line on how the two founders split every search */}
              <div className="who-head-col who-head-col-right">
                <p className="who-lede" id="orion-line">
                  Our founders bring more than 30 years of recruiting experience. They&rsquo;ve handled every part of a hire, from shaping the role and finding the right people to interviews and the offer. You get that experience at every step of your search.
                </p>
                <FounderCta className="is-left" />
              </div>
            </div>

            {/* Subtle horizontal fade divider between header and founders */}
            <div className="who-bottom-fade-divider" aria-hidden="true" />

            <PeopleSection showCta={false} />
          </div>
        </section>

        {/* 3b. Industries we serve, right under the founders */}
        <HomeIndustries />

        {/* 4. Google Reviews — shown before candidates so visitors trust the cards */}
        <HomeReviews />

        {/* 4b. Our mission, right under the reviews */}
        <HomeMission />

        {/* 6. How it works + what it costs (one light section) */}
        <HomeProcessTerms />

        {/* Blue Section Divider — exactly at section boundary, no diamond, left-right blend */}
        <div className="section-divider-blue-container" aria-hidden="true">
          <div className="section-divider-blue-inner">
            <div className="section-divider-blue-line" />
          </div>
        </div>

        {/* 9. FAQ (full width) with the "still have a question?" card under it */}
        <HomeFaqTools />


        {/* 11. Closing section: law firms and candidates (hero background, no video) */}
        <HomeFinalCta />
        {/* 8. Free hiring resources, their own section above the FAQ */}
        <HomeResources />
      <div className="mbar">
        <Link className="btn btn-primary" href="/find-candidates">
          Request candidates
        </Link>
      </div>
    </>
  );
}
