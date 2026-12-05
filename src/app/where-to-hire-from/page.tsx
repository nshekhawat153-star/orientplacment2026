import { guideMetadata } from "@/components/guide/metadata";
import { guideJsonLd } from "@/components/guide/jsonld";
import { GuideHero } from "@/components/guide/GuideHero";
import { GuideSection } from "@/components/guide/GuideSection";
import { DataTable } from "@/components/guide/DataTable";
import { BulletList } from "@/components/guide/BulletList";
import { GuideFaq } from "@/components/guide/GuideFaq";
import { RecruiterBand } from "@/components/guide/RecruiterBand";
import { GuideFooter } from "@/components/guide/GuideFooter";
import { meta, hero, quickTable, sections, recruiter, faqs, sourcesLine, related } from "@/data/whereToHire";
import "@/app/resources/resources.css";
import "@/components/guide/guide.css";

export const metadata = guideMetadata(meta);

export default function WhereToHirePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideJsonLd("Where to hire from", meta.path, faqs) }} />
      <GuideHero hero={hero} />

      <GuideSection id="which-source" title="Which source for which role">
        <DataTable table={quickTable} id="source-table" />
      </GuideSection>

      {sections.map((s, i) => (
        <GuideSection key={s.id} id={s.id} title={s.title} tone={i % 2 === 0 ? "paper" : "white"}>
          {s.items && <BulletList items={s.items} link={s.link} />}
          {s.text && <p className="guide-text">{s.text}</p>}
        </GuideSection>
      ))}

      <RecruiterBand id={recruiter.id} title={recruiter.title} text={recruiter.text} />

      <GuideSection id="faq" title="Frequently asked questions" tone="white">
        <div className="rs-narrow guide-faq-wrap">
          <GuideFaq faqs={faqs} />
        </div>
      </GuideSection>

      <GuideFooter related={related} sources={sourcesLine} />
    </>
  );
}
