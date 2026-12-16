import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { industries, findIndustry } from "@/data/industries";
import { Hero, Problem, Who, Confidential, Compare, Leader, DirectHire, How, Terms, Reviews, Faq, Guides, Closing } from "./IndustryParts";

// Note: `dynamicParams` is not allowed with cacheComponents (see next.config.ts). Unknown slugs return 404 via notFound() below.

interface PageProps {
  params: Promise<{ industry: string }>;
}

const SITE = "https://www.orionplacement.com";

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
    alternates: { canonical: `${SITE}/industries/${ind.slug}` },
  };
}

export default async function IndustryPage({ params }: PageProps) {
  const { industry } = await params;
  const ind = findIndustry(industry);
  if (!ind) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Industries", item: `${SITE}/#industries` },
          { "@type": "ListItem", position: 3, name: ind.name, item: `${SITE}/industries/${ind.slug}` },
        ],
      },
      {
        "@type": "Service",
        name: ind.title,
        serviceType: ind.serviceType,
        areaServed: "US",
        url: `${SITE}/industries/${ind.slug}`,
        provider: { "@id": `${SITE}/#org` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero ind={ind} />
      <Problem ind={ind} />
      <Who ind={ind} />
      {ind.slug === "executives" && (
        <>
          <Confidential ind={ind} />
          <Compare ind={ind} />
          <Leader ind={ind} />
          <How ind={ind} tone="blue" />
        </>
      )}
      {ind.slug === "legal" && <How ind={ind} tone="blue" />}
      {ind.slug === "finance" && (
        <>
          <How ind={ind} tone="blue" />
          <DirectHire ind={ind} />
        </>
      )}
      <Terms ind={ind} />
      <Reviews ind={ind} />
      <Faq ind={ind} />
      <Guides ind={ind} />
      <Closing ind={ind} />
    </>
  );
}
