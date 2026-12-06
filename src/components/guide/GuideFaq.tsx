import type { Faq } from "./types";

/** Visible FAQ (native details). The same array feeds the FAQPage JSON-LD in guideJsonLd(). */
export function GuideFaq({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="rs-faq">
      {faqs.map((f) => (
        <details key={f.q} className="rs-faq-item">
          <summary>
            <span>{f.q}</span>
            <span className="rs-faq-plus" aria-hidden="true" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
