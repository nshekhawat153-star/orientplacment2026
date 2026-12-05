import Link from "next/link";
import { Arrow } from "@/components/guide/Arrow";

/** Candidate-facing CTA pair: Submit your resume is the main button, with the small "Hiring? Request Candidates" line beneath. */
export function CandidateCtaPair({ tone = "dark" }: { tone?: "light" | "dark" }) {
  return (
    <div className={`rs-cta is-${tone}`}>
      <Link href="/upload-resume" className="rs-btn">
        Submit your resume
        <Arrow />
      </Link>
      <p className="rs-cta-sub">
        Hiring? <Link href="/find-candidates">Request Candidates</Link>
      </p>
    </div>
  );
}
