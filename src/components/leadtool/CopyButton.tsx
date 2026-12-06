"use client";

import { useRef, useState } from "react";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and non-secure pages: fall back to a temporary textarea.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/** Copies the text returned by getText(). The confirmation is announced politely and fades back after a moment. */
export function CopyButton({ getText, label = "Copy", what }: { getText: () => string; label?: string; what: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  async function onClick() {
    const ok = await copyText(getText());
    setState(ok ? "done" : "failed");
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setState("idle"), 2500);
  }
  return (
    <>
      <button type="button" className="lt-btn-ghost" onClick={onClick} data-copy={what}>
        {state === "done" ? "Copied" : state === "failed" ? "Copy failed" : label}
      </button>
      <span className="lt-sr" role="status" aria-live="polite">
        {state === "done" ? `${what} copied to the clipboard.` : state === "failed" ? `Could not copy ${what}. Select the text and copy it by hand.` : ""}
      </span>
    </>
  );
}
