import type { Metadata } from "next";
import { ResourcesHero } from "./components/ResourcesHero";
import { ClosingCta } from "./components/ClosingCta";
import { ResourceHub } from "@/components/resources/ResourceHub";
import { getToolData } from "@/components/leadtool/toolData";
import "./resources.css";
import "@/components/leadtool/leadtool.css";
import "@/components/resources/resources-kit.css";

const SITE = "https://www.orionplacement.com";
const TITLE = "Legal Hiring Resources & Job Seeker Tools | Orion Placement";
const DESCRIPTION =
  "Free legal hiring resources sent to your inbox: salary guides, hiring kits, where to post a job and where to hire from, plus tools for attorneys and paralegals.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE}/resources` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE}/resources`,
    type: "website",
    images: [{ url: `${SITE}/images/resources/hero-documents.jpg`, width: 1600, height: 1067, alt: "Two colleagues going over a form together at a table" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [`${SITE}/images/resources/hero-documents.jpg`] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
  ],
};

/** Resources hub: every resource is a card; "Get it by email" opens a short request popup and the resource arrives by email. */
export default function ResourcesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ResourcesHero />
      <ResourceHub data={getToolData()} />
      <ClosingCta />
    </>
  );
}
