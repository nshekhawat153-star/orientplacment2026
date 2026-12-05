import { Suspense } from "react";
import { cities, roles } from "@/data";
import { guideMetadata } from "@/components/guide/metadata";
import { guideJsonLd } from "@/components/guide/jsonld";
import { GuideSection } from "@/components/guide/GuideSection";
import { BulletList } from "@/components/guide/BulletList";
import { GuideFaq } from "@/components/guide/GuideFaq";
import { GuideFooter } from "@/components/guide/GuideFooter";
import { CtaPair } from "@/app/resources/components/CtaPair";
import { ChipList } from "@/app/resources/components/ChipList";
import { ToolHero } from "@/components/leadtool/ToolHero";
import { FormSkeleton } from "@/components/leadtool/Fields";
import { Prose } from "@/components/leadtool/Prose";
import { ResultProvider } from "@/components/leadtool/ResultContext";
import { getToolData } from "@/components/leadtool/toolData";
import { SalaryForm, SalaryResults, SALARY_FORM_CELLS } from "./SalaryTool";
import { meta, hero, earnAttorney, earnParalegal, changes, howWeBuild, faqs, hiringOrHunting, related, sourcesLine } from "./content";
import "@/app/resources/resources.css";
import "@/components/guide/guide.css";
import "@/components/leadtool/leadtool.css";
import "./salaries.css";

export const metadata = guideMetadata(meta);

export default function SalariesPage() {
  const data = getToolData();
  return (
    <ResultProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideJsonLd("Salary guide", meta.path, faqs) }} />
      <ToolHero h1={hero.h1} lead={hero.lead} cta={<CtaPair tone="dark" />}>
        <Suspense fallback={<FormSkeleton cells={SALARY_FORM_CELLS} />}>
          <SalaryForm data={data} />
        </Suspense>
      </ToolHero>

      <SalaryResults data={data} />

      <GuideSection id="attorney-pay" title="How much does an attorney earn?">
        <Prose paras={earnAttorney} />
      </GuideSection>

      <GuideSection id="paralegal-pay" title="How much does a paralegal earn?" tone="paper">
        <Prose paras={earnParalegal} />
      </GuideSection>

      <GuideSection id="what-changes" title="What changes the number">
        <BulletList items={changes} />
      </GuideSection>

      <GuideSection id="how-we-build" title="How we build the bands" tone="paper">
        <Prose paras={howWeBuild} />
      </GuideSection>

      <GuideSection id="by-practice-area" title="Salary guides by practice area">
        <ChipList items={roles.map((r) => ({ label: r.name, href: `/roles/${r.slug}` }))} allHref="/practice-areas" allLabel="See all practice areas" />
      </GuideSection>

      <GuideSection id="by-city" title="Salary guides by city" tone="paper">
        <ChipList items={cities.map((c) => ({ label: `${c.name}, ${c.state}`, href: `/locations/${c.stateSlug}/${c.citySlug}` }))} allHref="/cities" allLabel="See all cities" />
      </GuideSection>

      <GuideSection id="hiring-or-hunting" title="Hiring or job hunting?">
        <BulletList items={hiringOrHunting} />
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
