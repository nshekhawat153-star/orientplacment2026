// The four guides of one industry as photo cards. Used by the industry pages' guides segment.
// Same card markup as the "More guides" cards on a guide page (hp-icard), so the photos and look stay in one place.
import Image from "next/image";
import Link from "next/link";
import type { Industry } from "@/data/hiring/types";
import { guideLinks } from "./guideLinks";
import "./hiring.css";

export function GuideCards({ industry }: { industry: Industry }) {
  return (
    <div className="hp hp-guides">
      <div className="hp-cards hp-cards-4">
        {guideLinks(industry).map((g) => (
          <Link key={g.id} href={g.href} className="hp-icard">
            <div className="hp-icard-img">
              <Image src={g.photo.src} alt={g.photo.alt} fill sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 280px" />
            </div>
            <div className="hp-icard-body">
              <h3>{g.title}</h3>
              <p>{g.line}</p>
              <span className="hp-arrow">{g.cta} &rarr;</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
