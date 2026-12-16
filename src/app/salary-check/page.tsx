import type { Metadata } from "next";
import { SalaryCheckClient } from "./SalaryCheckClient";
import { SalaryCheckSections } from "./SalaryCheckSections";

const SITE = "https://www.orionplacement.com";

export const metadata: Metadata = {
  title: "Am I Underpaid? Free Salary Check | Orion Placement",
  description: "Am I being underpaid? Compare your base pay with BLS pay data for legal, accounting, finance and executive roles in your state, then see open jobs.",
  alternates: { canonical: `${SITE}/salary-check` },
};

const breadcrumbs = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Salary check", item: `${SITE}/salary-check` },
  ],
};

export default function SalaryCheckPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c") }} />
      <SalaryCheckClient>
        <SalaryCheckSections />
      </SalaryCheckClient>
    </>
  );
}
