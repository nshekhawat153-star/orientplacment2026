"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./global-sticky-cta.css";

/* Pages that already carry their own bottom bar (homepage, hire-attorneys, the candidate resume page)
   or where the button would only point back to the same page (the resume upload form). */
const OWN_BAR = ["/hire-attorneys", "/candidate/", "/upload-resume"];
/* Candidate-side pages: the nav button there is "Submit resume" (same list as the header). */
const CANDIDATE_SIDE = ["/candidates", "/upload-resume", "/salary-check", "/best-law-firms", "/jobs"];

function ctaFor(pathname: string): { label: string; href: string } | null {
  if (pathname === "/" || OWN_BAR.some((p) => pathname.startsWith(p))) return null;
  if (CANDIDATE_SIDE.some((p) => pathname.startsWith(p))) return { label: "Submit resume", href: "/upload-resume" };
  if (pathname === "/find-candidates") return { label: "Submit an open position", href: "/submit-job" };
  return { label: "Request candidates", href: "/find-candidates" };
}

/**
 * Phone-only bottom bar for every page. The header's "Request candidates" button is hidden on phones,
 * so this bar is the call to action there. It slides in once the visitor has scrolled a little
 * (about 30% of the screen height, never less than 100px).
 */
export function GlobalStickyCta() {
  const pathname = usePathname();
  const cta = ctaFor(pathname);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => setShow(window.scrollY >= Math.max(100, window.innerHeight * 0.3));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  if (!cta) return null;

  return (
    <div className={`gsb${show ? " is-visible" : ""}`} aria-hidden={!show}>
      <Link href={cta.href} tabIndex={show ? 0 : -1}>
        <span>{cta.label}</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
