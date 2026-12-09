"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ToolData } from "@/components/leadtool/toolData";
import { ResourceModal } from "./ResourceModal";
import { EMPLOYER_RESOURCES, RESOURCES, type ResourceId } from "./resourceConfig";

const Mail = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** The /resources cards. Every resource opens the request popup; Salary Check is an instant tool, so it links straight to it. */
export function ResourceHub({ data }: { data: ToolData }) {
  const [open, setOpen] = useState<ResourceId | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const firms = RESOURCES.firms;

  return (
    <>
      <section className="rs-sec is-white rh-sec" aria-labelledby="rh-emp">
        <div className="rs-wrap">
          <h2 className="rs-h2 rh-h2" id="rh-emp">
            For employers
          </h2>
          <ul className="rh-grid">
            {EMPLOYER_RESOURCES.map((id) => {
              const r = RESOURCES[id];
              return (
                <li key={id} className="rh-card">
                  <div className="rh-photo">
                    <Image src={r.img.src} alt={r.img.alt} width={r.img.w} height={r.img.h} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 290px" />
                  </div>
                  <div className="rh-body">
                    <h3 className="rs-h3">{r.title}</h3>
                    <p>{r.card}</p>
                    <button type="button" className="rh-get" onClick={() => setOpen(id)} aria-haspopup="dialog">
                      <Mail />
                      Get it by email
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="rs-sec is-paper rh-sec" aria-labelledby="rh-cand">
        <div className="rs-wrap">
          <h2 className="rs-h2 rh-h2" id="rh-cand">
            For attorneys and paralegals
          </h2>
          <ul className="rh-row">
            <li className="rh-wide">
              <div>
                <h3 className="rs-h3">{firms.title}</h3>
                <p>{firms.card}</p>
              </div>
              <button type="button" className="rh-get" onClick={() => setOpen("firms")} aria-haspopup="dialog">
                <Mail />
                Get my list
              </button>
            </li>
            <li className="rh-wide">
              <div>
                <h3 className="rs-h3">Salary check</h3>
                <p>Put your current base next to your city and level. Instant, nothing to sign up for.</p>
              </div>
              <Link href="/salary-check" className="rh-get is-outline">
                Check my salary
                <Arrow />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {open && <ResourceModal id={open} data={data} onClose={close} />}
    </>
  );
}
