"use client";

import { useEffect } from "react";

const UTM_KEY = "orion-utm";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

/** Stores the first-touch utm_* values of this tab (sessionStorage) so lead forms can send them. Renders nothing. */
export function UtmCapture() {
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(UTM_KEY)) return;
      const sp = new URLSearchParams(window.location.search);
      const found: Record<string, string> = {};
      for (const k of KEYS) {
        const v = sp.get(k)?.trim();
        if (v) found[k] = v.slice(0, 200);
      }
      if (Object.keys(found).length > 0) window.sessionStorage.setItem(UTM_KEY, JSON.stringify(found));
    } catch {
      /* storage unavailable */
    }
  }, []);
  return null;
}
