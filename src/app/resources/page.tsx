import type { Metadata } from "next";
import Image from "next/image";
import { cities, roles } from "@/data";
import { ResourcesHero } from "./components/ResourcesHero";
import { ToolGrid, type Tool } from "./components/ToolGrid";
import { ChipList } from "./components/ChipList";
import { FaqList } from "./components/FaqList";
import { ClosingCta } from "./components/ClosingCta";
import { CtaPair } from "./components/CtaPair";
import { FAQS } from "./components/faq-data";
import "./resources.css";

const SITE = "https://www.orionplacement.com";
const TITLE = "Legal Hiring Resources & Job Seeker Tools | Orion Placement";
const DESCRIPTION =
  "Free legal hiring resources: salary guides, hiring kits and job boards compared, plus practice area and city pages for employers and job seekers.";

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

const hiringTools: Tool[] = [
  {
    title: "Salary guides",
    text: "Attorney salary and paralegal salary by role and city, with years of experience, so your offer lands in the right range. Houston has the most detail.",
    href: "/salaries",
    link: "Read the salary guides",
    img: { src: "/images/resources/tool-salary-guides.jpg", alt: "A stack of hardcover books beside an open notebook and pen on a dark desk", w: 1000, h: 563 },
  },
  {
    title: "Hiring kits",
    text: "A job description, interview questions and a scorecard you can edit. We started with estate planning attorneys.",
    href: "/hiring-kit",
    link: "Open the hiring kit",
    img: { src: "/images/resources/tool-hiring-kits.jpg", alt: "Pages of open books laid out side by side in a grid", w: 1000, h: 667 },
  },
  {
    title: "Where to post a job",
    text: "Legal job boards compared, with the published prices we could confirm for bar associations and paralegal groups.",
    href: "/where-to-post-a-job",
    link: "Compare job boards",
    img: { src: "/images/resources/tool-where-to-post.jpg", alt: "An empty office hallway lined with glass-panel walls and pendant lamps", w: 1000, h: 668 },
  },
  {
    title: "Where to hire from",
    text: "Law schools, paralegal programs, bar groups and lateral sources worth knowing, and how to reach each.",
    href: "/where-to-hire-from",
    link: "See where to hire",
    img: { src: "/images/resources/tool-where-to-hire.jpg", alt: "A long library hall with marble busts beside shelves of old books", w: 1000, h: 667 },
  },
];

const seekerTools: Tool[] = [
  { title: "Check your salary", text: "Put your current base next to your city and level.", href: "/salary-check", link: "Open Salary Check" },
  { title: "Best firms to work for", text: "Small and mid-size firms judged on focus, published pay and reviews. Houston first.", href: "/best-law-firms", link: "See the firms" },
  { title: "Open jobs", text: "Confidential roles with the pay shown on every listing.", href: "/jobs", link: "Browse open jobs" },
  { title: "Submit your resume", text: "Send it in confidence. No firm sees your name until you say yes, and our team will be in touch.", href: "/upload-resume", link: "Submit your resume" },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ResourcesHero />

      <section id="hiring" className="rs-sec is-white">
        <div className="rs-wrap">
          <div className="rs-head">
            <h2 className="rs-h2">Free hiring tools for employers</h2>
            <p className="rs-sec-lead">
              Four of our legal hiring resources, the things we&apos;d want in front of us before posting a job. Use
              them on their own, or let us do the legwork.
            </p>
          </div>
          <ToolGrid tools={hiringTools} cols={4} />
          <div className="rs-recruiter">
            <p>Rather have a legal recruiter do the legwork? You only pay if you hire, and there are no upfront fees.</p>
            <CtaPair tone="light" />
          </div>
        </div>
      </section>

      <section id="job-seekers" className="rs-sec is-paper">
        <div className="rs-wrap rs-seekers">
          <div className="rs-seekers-photo">
            <Image
              src="/images/resources/job-seekers-courthouse.jpg"
              alt="A tall stone courthouse-style building rising above a city street at dusk"
              width={900}
              height={1200}
              sizes="(max-width: 900px) 100vw, 380px"
            />
          </div>
          <div className="rs-seekers-body">
            <div className="rs-head">
              <h2 className="rs-h2">Tools for attorneys and paralegals</h2>
              <p className="rs-sec-lead">Whether you&apos;re ready to move or just curious, these are free and confidential.</p>
            </div>
            <ToolGrid tools={seekerTools} cols={2} />
          </div>
        </div>
      </section>

      <section className="rs-sec is-white">
        <div className="rs-wrap">
          <div className="rs-head">
            <h2 className="rs-h2">Find your practice area</h2>
            <p className="rs-sec-lead">Each guide covers experience levels and how firms hire for the role, with pay where we have the data.</p>
          </div>
          <ChipList
            items={roles.map((r) => ({ label: r.name, href: `/roles/${r.slug}` }))}
            allHref="/practice-areas"
            allLabel="See all practice areas"
          />
        </div>
      </section>

      <section className="rs-sec is-paper">
        <div className="rs-wrap">
          <div className="rs-head">
            <h2 className="rs-h2">Find your city</h2>
            <p className="rs-sec-lead">The roles we place in each city, with local pay where we have the data.</p>
          </div>
          <ChipList
            items={cities.map((c) => ({ label: `${c.name}, ${c.state}`, href: `/locations/${c.stateSlug}/${c.citySlug}` }))}
            allHref="/cities"
            allLabel="See all cities"
          />
        </div>
      </section>

      <section className="rs-sec is-white">
        <div className="rs-wrap rs-narrow">
          <div className="rs-head">
            <h2 className="rs-h2">Quick answers</h2>
          </div>
          <FaqList />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
