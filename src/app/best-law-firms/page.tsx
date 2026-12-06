import { Suspense } from "react";
import { bestFirmsCriteria, cities, roles } from "@/data";
import { guideMetadata } from "@/components/guide/metadata";
import { guideJsonLd } from "@/components/guide/jsonld";
import { GuideSection } from "@/components/guide/GuideSection";
import { BulletList } from "@/components/guide/BulletList";
import { GuideFaq } from "@/components/guide/GuideFaq";
import { GuideFooter } from "@/components/guide/GuideFooter";
import { ChipList } from "@/app/resources/components/ChipList";
import { ToolHero } from "@/components/leadtool/ToolHero";
import { CandidateCtaPair } from "@/components/leadtool/CandidateCtaPair";
import { FormSkeleton } from "@/components/leadtool/Fields";
import { Prose } from "@/components/leadtool/Prose";
import { ResultProvider } from "@/components/leadtool/ResultContext";
import { getToolData } from "@/components/leadtool/toolData";
import { BestFirmsForm, BestFirmsResults, FIRMS_FORM_CELLS } from "./BestFirmsTool";
import { meta, hero, goodPlace, questions, moveLinks, faqs, related, sourcesLine } from "./content";
import "@/app/resources/resources.css";
import "@/components/guide/guide.css";
import "@/components/leadtool/leadtool.css";
import "./best-law-firms.css";

export const metadata = guideMetadata(meta);

export default function BestLawFirmsPage() {
  const data = getToolData();
  const criteria = bestFirmsCriteria as [string, string][];
  return (
    <ResultProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideJsonLd("Best law firms to work for", meta.path, faqs) }} />
      <ToolHero h1={hero.h1} lead={hero.lead} cta={<CandidateCtaPair tone="dark" />}>
        <Suspense fallback={<FormSkeleton cells={FIRMS_FORM_CELLS} />}>
          <BestFirmsForm data={data} />
        </Suspense>
      </ToolHero>

      <BestFirmsResults data={data} criteria={criteria} />

      <GuideSection id="good-place" title="What makes a law firm a good place to work">
        <Prose paras={goodPlace} />
      </GuideSection>

      <GuideSection id="how-we-choose" title="How we choose firms" tone="paper">
        <BulletList items={criteria.map(([t, d]) => `**${t}.** ${d}`)} />
      </GuideSection>

      <GuideSection id="by-area-and-city" title="Best law firms by practice area and city">
        <ChipList items={roles.map((r) => ({ label: r.name, href: `/roles/${r.slug}` }))} allHref="/practice-areas" allLabel="See all practice areas" />
        <div className="lt-gap" />
        <ChipList items={cities.map((c) => ({ label: `${c.name}, ${c.state}`, href: `/locations/${c.stateSlug}/${c.citySlug}` }))} allHref="/cities" allLabel="See all cities" />
      </GuideSection>

      <GuideSection id="interview-questions" title="Questions to ask in an interview" tone="paper">
        <BulletList items={questions} />
      </GuideSection>

      <GuideSection id="confidential-move" title="Looking for a move, confidentially?">
        <BulletList items={moveLinks} />
      </GuideSection>

      <GuideSection id="faq" title="Frequently asked questions" tone="paper">
        <div className="rs-narrow guide-faq-wrap">
          <GuideFaq faqs={faqs} />
        </div>
      </GuideSection>

      <GuideFooter related={related} sources={sourcesLine} />
    </ResultProvider>
  );
}
