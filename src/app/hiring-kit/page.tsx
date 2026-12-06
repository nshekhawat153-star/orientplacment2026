import { Suspense } from "react";
import { roles } from "@/data";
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
import { HiringKitForm, HiringKitResults, KIT_FORM_CELLS } from "./HiringKitTool";
import { meta, hero, attorneyJd, paralegalJd, assistantJd, attorneyQs, paralegalQs, interviewTip, scorecardText, faqs, related, sourcesLine } from "./content";
import "@/app/resources/resources.css";
import "@/components/guide/guide.css";
import "@/components/leadtool/leadtool.css";
import "./hiring-kit.css";

export const metadata = guideMetadata(meta);

export default function HiringKitPage() {
  const data = getToolData();
  return (
    <ResultProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideJsonLd("Hiring kit", meta.path, faqs) }} />
      <ToolHero h1={hero.h1} lead={hero.lead} cta={<CtaPair tone="dark" />}>
        <Suspense fallback={<FormSkeleton cells={KIT_FORM_CELLS} />}>
          <HiringKitForm data={data} />
        </Suspense>
      </ToolHero>

      <HiringKitResults data={data} />

      <GuideSection id="attorney-jd" title="What goes in an attorney job description">
        <Prose paras={attorneyJd} />
      </GuideSection>

      <GuideSection id="paralegal-jd" title="What goes in a paralegal job description" tone="paper">
        <Prose paras={paralegalJd} />
      </GuideSection>

      <GuideSection id="assistant-jd" title="Legal assistant and legal secretary job descriptions">
        <Prose paras={assistantJd} />
      </GuideSection>

      <GuideSection id="attorney-questions" title="Attorney interview questions" tone="paper">
        <BulletList items={attorneyQs} />
        <p className="guide-text lt-tip">{interviewTip}</p>
      </GuideSection>

      <GuideSection id="paralegal-questions" title="Paralegal interview questions">
        <BulletList items={paralegalQs} />
      </GuideSection>

      <GuideSection id="scorecards" title="Scorecards keep hiring fair" tone="paper">
        <Prose paras={scorecardText} />
      </GuideSection>

      <GuideSection id="by-practice-area" title="Hiring kits by practice area" intro="Pick a practice area to open the kit with that role filled in. Know what to offer? See the [salary guide](/salaries). Need somewhere to post? See [where to post a job](/where-to-post-a-job) and [where to hire from](/where-to-hire-from).">
        <ChipList items={roles.map((r) => ({ label: r.name, href: `/hiring-kit?role=${r.slug}` }))} allHref="/practice-areas" allLabel="See all practice areas" />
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
