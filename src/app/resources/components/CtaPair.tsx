import Link from "next/link";

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Request Candidates button with the small "Looking for a job? Apply Now" line beneath it. */
export function CtaPair({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <div className={`rs-cta is-${tone} ${className}`.trim()}>
      <Link href="/find-candidates" className="rs-btn">
        Request Candidates
        <Arrow />
      </Link>
      <p className="rs-cta-sub">
        Looking for a job? <Link href="/upload-resume">Apply Now</Link>
      </p>
    </div>
  );
}
