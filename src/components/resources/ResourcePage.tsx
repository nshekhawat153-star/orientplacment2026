import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PkHero, PkSection, PkCallCard, PkCheck, PkArrow } from "@/components/PageKit";
import { getToolData } from "@/components/leadtool/toolData";
import { FormSkeleton } from "@/components/leadtool/Fields";
import { ResourceRequestForm } from "./ResourceRequestForm";
import { EMPLOYER_RESOURCES, RESOURCES, type ResourceId } from "./resourceConfig";
import "@/app/resources/resources.css";
import "@/components/leadtool/leadtool.css";
import "./resources-kit.css";

const SITE = "https://www.orionplacement.com";

/**
 * One resource, one screen, in the homepage look (PageKit hero with the form card on the right):
 * what it is, what arrives in the inbox, the request form. The resource itself is emailed (src/lib/resource-email.ts).
 */
export function ResourcePage({ id }: { id: ResourceId }) {
  const r = RESOURCES[id];
  const data = getToolData();
  const candidate = r.audience === "candidate";
  const others = (candidate ? (["salary"] as ResourceId[]) : EMPLOYER_RESOURCES).filter((x) => x !== id);
  const crumbs = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
      { "@type": "ListItem", position: 3, name: r.title, item: `${SITE}${r.href}` },
    ],
  }).replace(/</g, "\\u003c");

  const form = (
    <div className="pk-form rk-card">
      <span className="pk-form-k">Free · Sent to your inbox</span>
      <h2 className="pk-form-h">What should we send?</h2>
      <Suspense fallback={<FormSkeleton cells={[true, true, false, false, true, true]} />}>
        <ResourceRequestForm id={id} data={data} readParams />
      </Suspense>
    </div>
  );

  return (
    <div className="rk">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbs }} />
      <PkHero
        eyebrow={candidate ? "Free for attorneys and paralegals" : "Free resource · Sent by email"}
        title={`${r.h1} `}
        accent={r.accent}
        lead={r.lead}
        trustItems={["Free", "Sent to your inbox", "No account needed"]}
        side={form}
      >
        <div className="rk-gets">
          <p className="rk-gets-h">What you&apos;ll get</p>
          <ul>
            {r.gets.map((g) => (
              <li key={g}>
                <span className="rk-gets-ico">
                  <PkCheck size={12} />
                </span>
                {g}
              </li>
            ))}
          </ul>
        </div>
      </PkHero>

      <PkSection tone="light" kicker="More free resources" title="Anything else" accent="we can send?">
        <ul className="rk-more">
          {others.map((oid) => {
            const o = RESOURCES[oid];
            return (
              <li key={oid}>
                <Link href={o.href} className="rk-more-card">
                  <span className="rk-more-photo">
                    <Image src={o.img.src} alt="" width={o.img.w} height={o.img.h} sizes="(max-width: 900px) 100vw, 380px" />
                  </span>
                  <span className="rk-more-body">
                    <b>{o.title}</b>
                    <span>{o.card}</span>
                    <span className="rk-more-go">
                      Get it by email <PkArrow size={14} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/resources" className="rk-more-card is-all">
              <span className="rk-more-body">
                <b>All resources</b>
                <span>Salary guide, hiring kit, job boards, hiring sources and tools for candidates.</span>
                <span className="rk-more-go">
                  See them all <PkArrow size={14} />
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </PkSection>

      <PkSection tone="white">
        {candidate ? (
          <PkCallCard
            audience="candidate"
            title="Ready for a move"
            accentWords="on your terms?"
            text="Submit your resume in confidence. No firm sees your name until you say yes."
            secondary={{ label: "Submit your resume in confidence", href: "/upload-resume" }}
          />
        ) : (
          <PkCallCard
            title="Rather have us"
            accentWords="do the legwork?"
            text="Tell us the role and we'll bring up candidates who fit. No upfront fees, and you only pay if you hire."
            secondary={{ label: "Find candidates", href: "/find-candidates" }}
          />
        )}
      </PkSection>
    </div>
  );
}
