import type { ReactNode } from "react";

/** Dark hero in the /resources look: H1, lead and CTA pair on the left, the tool's form card on the right. No eyebrow. */
export function ToolHero({ h1, lead, cta, children }: { h1: string; lead: string; cta: ReactNode; children: ReactNode }) {
  return (
    <section className="rs-hero guide-hero lt-hero">
      <div className="rs-wrap lt-hero-grid">
        <div className="rs-hero-copy">
          <h1 className="rs-h1">{h1}</h1>
          <p className="rs-lead">{lead}</p>
          {cta}
        </div>
        <div className="lt-card">{children}</div>
      </div>
    </section>
  );
}
