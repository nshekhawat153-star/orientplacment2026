import type { ReactNode } from "react";
import { Rich } from "./Rich";

export function GuideSection({ id, title, intro, tone = "white", children }: { id: string; title: string; intro?: string; tone?: "white" | "paper"; children: ReactNode }) {
  return (
    <section id={id} className={`rs-sec guide-sec is-${tone}`} aria-labelledby={`${id}-h`}>
      <div className="rs-wrap">
        <div className="rs-head guide-head">
          <h2 className="rs-h2" id={`${id}-h`}>
            {title}
          </h2>
          {intro && (
            <p className="rs-sec-lead">
              <Rich text={intro} />
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
