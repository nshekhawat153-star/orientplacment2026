import React from "react";
import Link from "next/link";
import { FAQS, type Faq } from "./faq-data";

function renderAnswer(f: Faq): React.ReactNode {
  let parts: (string | React.ReactElement)[] = [f.a];
  (f.links ?? []).forEach((l) => {
    const next: (string | React.ReactElement)[] = [];
    parts.forEach((p, idx) => {
      const i = typeof p === "string" ? p.indexOf(l.text) : -1;
      if (typeof p !== "string" || i < 0) {
        next.push(p);
        return;
      }
      next.push(p.slice(0, i), <Link key={`${l.href}-${idx}`} href={l.href}>{l.text}</Link>, p.slice(i + l.text.length));
    });
    parts = next;
  });
  return parts.map((p, i) => <React.Fragment key={i}>{p}</React.Fragment>);
}

export function FaqList() {
  return (
    <div className="rs-faq">
      {FAQS.map((f) => (
        <details key={f.q} className="rs-faq-item">
          <summary>
            <span>{f.q}</span>
            <span className="rs-faq-plus" aria-hidden="true" />
          </summary>
          <p>{renderAnswer(f)}</p>
        </details>
      ))}
    </div>
  );
}
