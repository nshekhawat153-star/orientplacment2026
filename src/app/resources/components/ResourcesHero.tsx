import Image from "next/image";
import { CtaPair } from "./CtaPair";

export function ResourcesHero() {
  return (
    <section className="rs-hero">
      <div className="rs-wrap rs-hero-grid">
        <div className="rs-hero-copy">
          <h1 className="rs-h1">Hiring on your own? We&apos;ve got you.</h1>
          <p className="rs-lead">
            Pick what you need, answer two or three quick questions and we&apos;ll email it to you. Free, with no
            account to set up.
          </p>
          <CtaPair tone="dark" />
        </div>
        <div className="rs-hero-photo">
          <Image
            src="/images/resources/hero-documents.jpg"
            alt="Two colleagues going over a form together at a table, the kind of paperwork our legal hiring resources help with"
            width={1600}
            height={1067}
            sizes="(max-width: 900px) 100vw, 560px"
            priority
          />
        </div>
      </div>
    </section>
  );
}
