import Image from "next/image";
import { CtaPair } from "./CtaPair";

export function ResourcesHero() {
  return (
    <section className="rs-hero">
      <div className="rs-wrap rs-hero-grid">
        <div className="rs-hero-copy">
          <h1 className="rs-h1">Legal hiring resources for firms and job seekers</h1>
          <p className="rs-lead">
            Hiring an attorney or paralegal takes more than a job post. Finding your next move takes more than a
            resume. Here&apos;s what we&apos;ve put together to help, and it&apos;s all free to use.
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
