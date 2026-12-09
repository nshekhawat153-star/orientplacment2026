"use client";

import { useEffect, useRef } from "react";
import type { ToolData } from "@/components/leadtool/toolData";
import { ResourceRequestForm } from "./ResourceRequestForm";
import { RESOURCES, type ResourceId } from "./resourceConfig";

/** The request popup on /resources: title, one line on what we send, the form. Esc, the close button or a click outside closes it. */
export function ResourceModal({ id, data, onClose }: { id: ResourceId; data: ToolData; onClose: () => void }) {
  const res = RESOURCES[id];
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    opener.current = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("select, input:not([type=radio]), input:checked, textarea, button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !box.current) return;
      // keep Tab inside the popup
      const f = [...box.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([type=hidden]):not([tabindex="-1"]), select, textarea')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const firstEl = f[0];
      const lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className="rm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rm-box" role="dialog" aria-modal="true" aria-labelledby="rm-title" ref={box}>
        <button type="button" className="rm-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className="rm-head">
          <p className="rm-kicker">Free · Sent to your inbox</p>
          <h2 className="rm-title" id="rm-title">
            {res.title}
          </h2>
          <p className="rm-lead">{res.lead}</p>
        </div>
        <ResourceRequestForm id={id} data={data} />
      </div>
    </div>
  );
}
