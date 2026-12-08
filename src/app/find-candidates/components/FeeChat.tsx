"use client";

import React, { useEffect, useRef, useState } from "react";
import "./fee-chat.css";
import { FEE_CHAT_CHIPS, FEE_CHAT_GREETING } from "@/data/feeChatKnowledge";

/** The suggested questions shown (each one is sent to the assistant like a typed question). */
const SHOWN_CHIP_IDS = ["chip-fee", "chip-leaves", "chip-pay", "chip-why-sign"];
const SHOWN_CHIPS = SHOWN_CHIP_IDS.map((id) => FEE_CHAT_CHIPS.find((c) => c.id === id)).filter(
  (c): c is (typeof FEE_CHAT_CHIPS)[number] => Boolean(c)
);

interface FeeChatProps {
  /** In read-only mode there is no sign button (the modal only offers Close). */
  readOnly?: boolean;
  /** Called by the "Sign the fee agreement" button under the chat. */
  onSignClick?: () => void;
  /** Where the sign button goes (opens in a new tab as a real link). */
  signHref?: string;
  /** Hides the pane (kept mounted so the history survives switching to the sign view). */
  hidden?: boolean;
}

type Msg = { id: number; role: "user" | "assistant"; content: string; error?: boolean; greeting?: boolean; streaming?: boolean };

/** The assistant always "thinks" for at least this long, so an answer never pops in instantly. */
const MIN_THINK_MS = 1100;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Letter-by-letter reveal, like a modern chat model. The step grows with the answer so even a long one takes about 3.5s at most. */
const TYPE_TICK_MS = 18;
const typeStep = (len: number) => Math.max(2, Math.ceil(len / 190));

const MAX_LEN = 500;
const MAX_HISTORY = 40;
const NETWORK_MSG = "Sorry, I couldn't answer that just now. Please try again, or tap one of the questions below.";

/** Markdown-lite: **bold**, "- " bullets and line breaks, rendered as React nodes (no HTML injection, no links). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith("**") && p.endsWith("**") && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </>
  );
}

function RichText({ text, caret = false }: { text: string; caret?: boolean }) {
  type Block = { kind: "p"; text: string } | { kind: "ul"; items: string[] };
  const blocks: Block[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) {
      blocks.push({ kind: "ul", items: bullets });
      bullets = [];
    }
  };
  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) bullets.push(line.slice(2));
    else {
      flush();
      if (line.trim()) blocks.push({ kind: "p", text: line });
    }
  }
  flush();
  const caretEl = <span className="fc-caret" aria-hidden="true" />;
  const last = blocks.length - 1;
  return (
    <>
      {blocks.map((b, i) =>
        b.kind === "p" ? (
          <p key={i}>
            <Inline text={b.text} />
            {caret && i === last && caretEl}
          </p>
        ) : (
          <ul key={i}>
            {b.items.map((it, j) => (
              <li key={j}>
                <Inline text={it} />
                {caret && i === last && j === b.items.length - 1 && caretEl}
              </li>
            ))}
          </ul>
        ),
      )}
      {caret && blocks.length === 0 && caretEl}
    </>
  );
}

/** While an answer is being typed out, a half-written **bold** would show raw asterisks: close or drop it. */
function closeOpenBold(partial: string): string {
  const stars = (partial.match(/\*\*/g) || []).length;
  if (stars % 2 === 0) return partial;
  return partial.endsWith("**") ? partial.slice(0, -2) : partial + "**";
}

export function FeeChat({ readOnly = false, onSignClick, signHref, hidden = false }: FeeChatProps) {
  // The chat starts empty: the welcome message is typed out after a short pause, so the visitor watches it arrive.
  const [messages, setMessages] = useState<Msg[]>([]);
  const [introPending, setIntroPending] = useState(true); // typing dots before the welcome starts
  const [introDone, setIntroDone] = useState(false); // welcome fully typed: suggestions appear, questions can be sent
  const introStarted = useRef(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);
  const busyRef = useRef(false);
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const skipRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  // stop any typing animation if the chat goes away mid-answer
  useEffect(() => () => window.clearInterval(timerRef.current), []);

  useEffect(() => {
    const el = listRef.current;
    // keep the greeting's first line in view until the visitor says something
    if (el && messages.length > 1) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  /** The suggested questions are only offered until the visitor has asked something. */
  const hasAsked = messages.some((m) => m.role === "user");

  // Put the cursor in the chat box as soon as the chat is on screen (opening the modal, or coming back from the
  // signing form). Phones are skipped so the keyboard doesn't cover the greeting.
  useEffect(() => {
    if (hidden || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [hidden]);

  const focusInput = () => requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));

  const add = (role: Msg["role"], content: string, error = false) => {
    const m: Msg = { id: nextId.current++, role, content, error };
    setMessages((prev) => [...prev, m]);
    return m;
  };

  /** Types the answer into a new assistant bubble, a few letters at a time. Resolves when it is complete. */
  const typeOut = (full: string, opts?: { greeting?: boolean }) =>
    new Promise<void>((resolve) => {
      const id = nextId.current++;
      setMessages((prev) => [...prev, { id, role: "assistant", content: "", streaming: true, greeting: opts?.greeting }]);
      setStreamingId(id);
      const finish = () => {
        window.clearInterval(timerRef.current);
        skipRef.current = null;
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: full, streaming: false } : m)));
        setStreamingId(null);
        setAnnounce(full);
        resolve();
      };
      skipRef.current = finish;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }
      const step = typeStep(full.length);
      let shown = 0;
      timerRef.current = window.setInterval(() => {
        shown = Math.min(full.length, shown + step);
        if (shown >= full.length) {
          finish();
          return;
        }
        const partial = closeOpenBold(full.slice(0, shown));
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: partial } : m)));
      }, TYPE_TICK_MS);
    });

  // Welcome message: short pause with typing dots, then it is typed out like every answer. The ref keeps it
  // from starting twice (React runs effects twice in development).
  useEffect(() => {
    if (introStarted.current) return;
    introStarted.current = true;
    busyRef.current = true; // no question can be sent until the welcome is complete
    window.setTimeout(async () => {
      setIntroPending(false);
      await typeOut(FEE_CHAT_GREETING, { greeting: true });
      busyRef.current = false;
      setIntroDone(true);
    }, 800);
  }, []);

  /** One pipeline for typed questions and suggested questions: show the question, show the typing indicator,
      ask the server (AI), wait out a minimum thinking time, then show the answer. */
  const ask = async (text: string) => {
    if (!text || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setInput("");
    const userMsg: Msg = { id: nextId.current++, role: "user", content: text };
    const history = [...messages, userMsg]
      .filter((m) => !m.greeting && !m.error)
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    const minThink = wait(MIN_THINK_MS); // runs alongside the request, so the delay is never longer than needed
    let reply: string | null = null;
    let failure: string | null = null;
    try {
      const res = await fetch("/api/fee-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      let data: { ok?: boolean; reply?: string; message?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (res.ok && data?.ok && typeof data.reply === "string") reply = data.reply;
      else failure = typeof data?.message === "string" ? data.message : NETWORK_MSG;
    } catch {
      failure = NETWORK_MSG;
    }
    await minThink;
    setBusy(false); // the typing dots give way to the answer
    if (reply !== null) await typeOut(reply);
    else add("assistant", failure ?? NETWORK_MSG, true);
    busyRef.current = false;
    focusInput();
  };

  const askChip = (id: string) => {
    const chip = FEE_CHAT_CHIPS.find((c) => c.id === id);
    if (chip) void ask(chip.label);
  };

  const send = () => void ask(input.trim());

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  return (
    <section className="fc-chat" aria-label="Questions about the fee agreement" hidden={hidden}>
      <div className="fc-chat-list" ref={listRef} role="log" aria-live="polite" aria-relevant="additions" aria-label="Fee agreement chat">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`fc-msg is-${m.role}${m.error ? " is-error" : ""}${m.streaming ? " is-streaming" : ""}`}
            aria-hidden={m.streaming ? true : undefined}
            onClick={m.streaming ? () => skipRef.current?.() : undefined}
            title={m.streaming ? "Click to show the whole answer" : undefined}
          >
            <RichText text={m.content} caret={m.streaming} />
          </div>
        ))}
        {introDone && !hasAsked && !busy && (
          <div className="fc-chips" role="group" aria-label="Suggested questions">
            {SHOWN_CHIPS.map((c) => (
              <button key={c.id} type="button" className="fc-chip" onClick={() => askChip(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        )}
        <span className="fc-sr" role="status" aria-live="polite">{announce}</span>
        {(busy || introPending) && (
          <div className="fc-msg is-assistant fc-typing" role="status" aria-label="Assistant is typing">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <div className="fc-compose">
        <div className="fc-compose-row">
          <textarea
            id="fee-chat-input"
            ref={inputRef}
            className="fc-input"
            rows={2}
            maxLength={MAX_LEN}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="e.g. What if the hire leaves early?"
          />
          <button type="button" className="fc-send" aria-label="Send" disabled={!input.trim() || busy || streamingId !== null || !introDone} onClick={send}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      {!readOnly && signHref && (
        <a href={signHref} target="_blank" rel="noopener noreferrer" className="fm-btn fc-card-cta-btn fc-chat-cta" onClick={onSignClick}>
          Sign the fee agreement
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      )}
    </section>
  );
}
