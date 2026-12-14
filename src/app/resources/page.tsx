import type { Metadata } from "next";
import Link from "next/link";
import { PkHero } from "@/components/PageKit";
import { ResourceHub } from "@/components/resources/ResourceHub";
import { getToolData } from "@/components/leadtool/toolData";
import "./resources.css";
import "@/components/leadtool/leadtool.css";
import "@/components/resources/resources-kit.css";

const SITE = "https://www.orionplacement.com";
const TITLE = "Hiring Resources by Email | Orion Placement";
const DESCRIPTION =
  "Hiring guides sent to your inbox: a salary guide, a hiring kit, where to post a job and where to hire from. Plus tools for job seekers.";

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

const CLOSING_CHECKS = ["No upfront fees", "90-day replacement guarantee", "Non-exclusive", "Direct hire only"];

const Check = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Resources hub in the homepage look: every resource is a card; "Get it by email" opens a short request popup. */
export default function ResourcesPage() {
  return (
    <div className="rk">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PkHero
        eyebrow="Hiring resources"
        title="Hiring guides, "
        accent="sent to your inbox."
        lead="Pick what you need, answer two or three quick questions, and we'll email it to you. No account to set up."
        primary={{ label: "Find candidates", href: "/find-candidates" }}
        secondary={{ label: "Start a custom search", href: "/submit-job" }}
        trustItems={["Sent to your inbox", "No account needed", "Two or three quick questions"]}
      />
      <ResourceHub data={getToolData()} />
      <section className="rk-closing">
        <div className="rk-closing-wrap">
          <div>
            <span className="rk-kicker">
              <span aria-hidden="true" />
              Ready when you are
            </span>
            <h2 className="rk-h2">
              Rather we find <em>the candidates for you?</em>
            </h2>
            <p className="rk-lead">Tell us about the position and we&apos;ll send people worth meeting. Nothing is owed unless you hire.</p>
          </div>
          <div className="rk-closing-side">
            <ul className="rk-checks">
              {CLOSING_CHECKS.map((t) => (
                <li key={t}>
                  <span className="rk-ico" aria-hidden="true">
                    <Check />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="rk-actions">
              <Link href="/find-candidates" className="rk-btn">
                Find candidates <Arrow />
              </Link>
              <Link href="/submit-job" className="rk-btn is-ghost">
                Start a custom search
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
