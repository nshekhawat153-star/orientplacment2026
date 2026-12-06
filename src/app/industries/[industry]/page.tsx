import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { trust } from "@/data";
import { industries, findIndustry } from "@/data/industries";
import { PkHero, PkSection, PkCards, PkSteps, PkFaq, PkCallCard } from "@/components/PageKit";

// Note: `dynamicParams` is not allowed with cacheComponents (see next.config.ts). Unknown slugs return 404 via notFound() below.

interface PageProps {
  params: Promise<{ industry: string }>;
}

export async function generateStaticParams() {
  return industries.map((i) => ({ industry: i.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { industry } = await params;
  const ind = findIndustry(industry);
  if (!ind) return { title: "Industries | Orion Placement" };
  return {
    title: ind.title,
    description: ind.description,
    alternates: { canonical: `https://www.orionplacement.com/industries/${ind.slug}` },
    ...(ind.indexable ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function IndustryPage({ params }: PageProps) {
  const { industry } = await params;
  const ind = findIndustry(industry);
  if (!ind) notFound();

  return (
    <>
      <PkHero
        eyebrow={ind.eyebrow}
        title={`${ind.h1} `}
        accent={ind.h1Accent}
        lead={ind.lead}
        primary={{ label: "Submit an open position", href: "/submit-job" }}
        secondary={{ label: "Book a call with Justin", href: trust.calendly, external: true }}
        trustItems={ind.trustItems}
      />

      <PkSection tone="light" kicker={ind.whoKicker} title={ind.whoTitle} accent={ind.name === "Legal" ? "legal talent" : ind.name === "Finance" ? "finance talent" : "leadership talent"} lead={ind.whoLead}>
        <PkCards items={ind.who.map((w) => ({ title: w.title, text: w.text }))} cols={ind.who.length === 2 ? 2 : 3} />
        {ind.legalLinks && (
          <p className="pk-sec-lead" style={{ marginTop: 24 }}>
            <Link href="/find-candidates">See candidates now</Link> or read{" "}
            <Link href="/employers">how Orion works for law firms</Link>.
          </p>
        )}
      </PkSection>

      <PkSection tone="dark" kicker="How it works" title="Three steps, no upfront fees" center>
        <PkSteps steps={ind.steps} />
      </PkSection>

      <PkSection tone="white" kicker="Questions" title="Good to know" narrow>
        <PkFaq items={ind.faq} />
      </PkSection>

      <PkSection tone="light">
        <PkCallCard
          title="Rather talk it through"
          accentWords="first?"
          secondary={{ label: "Submit an open position", href: "/submit-job" }}
        />
      </PkSection>
    </>
  );
}
