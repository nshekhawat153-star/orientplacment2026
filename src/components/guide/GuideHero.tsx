import Image from "next/image";
import { CtaPair } from "@/app/resources/components/CtaPair";
import type { GuideHeroData } from "./types";

/** Dark hero in the same split layout as /resources: copy and CTA pair left, photo right (photo stays ~560px wide so the 1000px source stays sharp). */
export function GuideHero({ hero }: { hero: GuideHeroData }) {
  return (
    <section className="rs-hero guide-hero">
      <div className="rs-wrap rs-hero-grid">
        <div className="rs-hero-copy">
          <h1 className="rs-h1">{hero.h1}</h1>
          <p className="rs-lead">{hero.lead}</p>
          <CtaPair tone="dark" />
        </div>
        <div className="rs-hero-photo">
          <Image src={hero.photo.src} alt={hero.photo.alt} width={hero.photo.width} height={hero.photo.height} sizes="(max-width: 900px) 100vw, 560px" priority />
        </div>
      </div>
    </section>
  );
}
