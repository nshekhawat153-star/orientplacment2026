import Link from "next/link";
import { Arrow } from "./Arrow";

/** Dark closing band: recruiter explanation with Request Candidates, Submit an open position and the fees link. */
export function RecruiterBand({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <section id={id} className="rs-closing guide-recruiter" aria-labelledby={`${id}-h`}>
      <div className="rs-wrap rs-closing-in">
        <h2 className="rs-h2" id={`${id}-h`}>
          {title}
        </h2>
        <p>{text}</p>
        <div className="guide-actions">
          <Link href="/find-candidates" className="rs-btn">
            Request Candidates
            <Arrow />
          </Link>
          <Link href="/submit-job" className="guide-btn-ghost">
            Submit an open position
          </Link>
        </div>
        <p className="guide-fees">
          <Link href="/fees">How our fees work</Link>
        </p>
      </div>
    </section>
  );
}
