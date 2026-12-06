import Link from "next/link";
import { guideMetadata } from "@/components/guide/metadata";
import { guideJsonLd } from "@/components/guide/jsonld";
import { GuideHero } from "@/components/guide/GuideHero";
import { Arrow } from "@/components/guide/Arrow";
import { AnswerBox } from "@/components/guide/AnswerBox";
import { GuideSection } from "@/components/guide/GuideSection";
import { VenueGrid } from "@/components/guide/VenueGrid";
import { DataTable } from "@/components/guide/DataTable";
import { BulletList } from "@/components/guide/BulletList";
import { GuideFaq } from "@/components/guide/GuideFaq";
import { RecruiterBand } from "@/components/guide/RecruiterBand";
import { GuideFooter } from "@/components/guide/GuideFooter";
import { meta, hero, shortAnswer, general, legalBoards, barBoards, paralegalBoards, lawSchools, affinity, tips, recruiter, faqs, sourcesLine, related, orionPromo } from "@/data/whereToPost";
import "@/app/resources/resources.css";
import "@/components/guide/guide.css";

export const metadata = guideMetadata(meta);

export default function WhereToPostPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: guideJsonLd("Where to post a job", meta.path, faqs) }} />
      <GuideHero hero={hero} />
      <AnswerBox title={shortAnswer.title} items={shortAnswer.items} />

      <GuideSection id={orionPromo.id} title={orionPromo.title} tone="paper">
        <div className="rs-narrow">
          <p className="guide-text">{orionPromo.text}</p>
          <div className="guide-actions guide-promo-actions">
            <Link href="/find-candidates" className="rs-btn">
              Request Candidates
              <Arrow />
            </Link>
            <Link href="/fees" className="guide-int">
              How our fees work
            </Link>
          </div>
        </div>
      </GuideSection>

      <GuideSection id={general.id} title={general.title} intro={general.intro}>
        <VenueGrid venues={general.venues} cols={3} />
      </GuideSection>

      <GuideSection id={legalBoards.id} title={legalBoards.title} intro={legalBoards.intro} tone="paper">
        <VenueGrid venues={legalBoards.venues} cols={2} />
      </GuideSection>

      <GuideSection id={barBoards.id} title={barBoards.title} intro={barBoards.intro}>
        <DataTable table={barBoards.table} id="bar-table" />
      </GuideSection>

      <GuideSection id={paralegalBoards.id} title={paralegalBoards.title} tone="paper">
        <VenueGrid venues={paralegalBoards.venues} cols={3} />
      </GuideSection>

      <GuideSection id={lawSchools.id} title={lawSchools.title} intro={lawSchools.intro}>
        <BulletList items={lawSchools.items} sources={lawSchools.sources} />
      </GuideSection>

      <GuideSection id={affinity.id} title={affinity.title} intro={affinity.intro} tone="paper">
        <BulletList items={affinity.items} />
      </GuideSection>

      <GuideSection id={tips.id} title={tips.title}>
        <BulletList items={tips.items} link={tips.link} />
      </GuideSection>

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
