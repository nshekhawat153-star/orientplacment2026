import type { Faq } from "./types";
import { SITE } from "./types";

/** FAQPage (same array as the visible FAQ) + BreadcrumbList (Home > Resources > page). */
export function guideJsonLd(pageName: string, path: string, faqs: Faq[]) {
  return JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
        { "@type": "ListItem", position: 3, name: pageName, item: `${SITE}${path}` },
      ],
    },
  ]).replace(/</g, "\\u003c");
}
