import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getToolData } from "@/components/leadtool/toolData";
import { FormSkeleton } from "@/components/leadtool/Fields";
import { ResourceRequestForm } from "./ResourceRequestForm";
import { EMPLOYER_RESOURCES, RESOURCES, type ResourceId } from "./resourceConfig";
import "@/app/resources/resources.css";
import "@/components/leadtool/leadtool.css";
import "./resources-kit.css";

const SITE = "https://www.orionplacement.com";

const Check = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

/**
 * One resource, one screen: what it is, what arrives in the inbox, and the request form.
 * The resource itself is emailed (src/lib/resource-email.ts), so the page stays short.
 */
export function ResourcePage({ id }: { id: ResourceId }) {
  const r = RESOURCES[id];
  const data = getToolData();
  const others = (r.audience === "candidate" ? (["firms", "salary"] as ResourceId[]) : EMPLOYER_RESOURCES).filter((x) => x !== id);
  const crumbs = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Resources", item: `${SITE}/resources` },
      { "@type": "ListItem", position: 3, name: r.title, item: `${SITE}${r.href}` },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbs }} />
      <section className="rs-hero rp-hero">
        <div className="rs-wrap rp-grid">
          <div className="rp-copy">
            <Link href="/resources" className="rp-back">
              <span aria-hidden="true">←</span> All resources
            </Link>
            <h1 className="rs-h1">{r.h1}</h1>
            <p className="rs-lead">{r.lead}</p>
            <p className="rp-gets-h">What you&apos;ll get by email</p>
            <ul className="rp-gets">
              {r.gets.map((g) => (
                <li key={g}>
                  <Check />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
            <p className="rp-free">Free, and no account needed.</p>
          </div>
          <div className="lt-card rp-card">
            <Suspense fallback={<FormSkeleton cells={[true, true, false, false, true, true]} />}>
              <ResourceRequestForm id={id} data={data} readParams />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="rs-sec is-paper rp-more" aria-labelledby="rp-more-h">
        <div className="rs-wrap">
          <h2 className="rs-h3 rp-more-h" id="rp-more-h">
            More free resources
          </h2>
          <ul className="rp-more-grid">
            {others.map((oid) => {
              const o = RESOURCES[oid];
              return (
                <li key={oid}>
                  <Link href={o.href} className="rp-more-card">
                    <span className="rp-more-photo">
                      <Image src={o.img.src} alt="" width={o.img.w} height={o.img.h} sizes="96px" />
                    </span>
                    <span className="rp-more-text">
                      <b>{o.title}</b>
                      <span>{o.card}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
