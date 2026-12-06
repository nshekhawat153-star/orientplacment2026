import { clientIp, originAllowed } from "@/lib/lead";
import {
  REFUSAL_SCOPE,
  REPLY_RETRY,
  REPLY_UNAVAILABLE,
  buildSystemPrompt,
  checkRate,
  cleanAssistant,
  dayFacts,
  evaluateOutput,
  injectionHit,
  labelNote,
  retryReminder,
  type ChatMsg,
} from "@/lib/fee-chat";

/**
 * POST /api/fee-chat  { messages: [{ role: "user" | "assistant", content }] }  (last item must be the user's question)
 * Order: size cap, Origin, JSON, shape, rate limit, injection guard (latest message only), then the model.
 * Every agreement answer is written by the model from the server-only reference text. With no key, or if the model
 * call fails, the visitor gets a short "can't answer right now" message, never a canned agreement answer.
 * Plain JSON (no streaming) so the output filter can check the whole reply. Message text is never logged or stored.
 */

const MAX_BODY_BYTES = 16_000;
const MAX_QUESTION = 500;
const MAX_ASSISTANT = 1200;
const KEEP = 12;

const RATE_MSG =
  "You've asked a lot of questions in a short time. Please take a short break, then try again. The full fee agreement is still here to read.";
const SERVER_MSG = "Something went wrong on our end. Please try again shortly.";

const json = (body: Record<string, unknown>, status = 200, headers?: Record<string, string>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
const bad = (error: string, message: string, status = 400) => json({ ok: false, error, message }, status);

function parseMessages(body: unknown): { ok: true; messages: ChatMsg[] } | { ok: false; res: Response } {
  const invalid = () => ({ ok: false as const, res: bad("invalid_request", "Invalid request.") });
  if (!body || typeof body !== "object" || Array.isArray(body)) return invalid();
  const raw = (body as Record<string, unknown>).messages;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 40) return invalid();
  const out: ChatMsg[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return invalid();
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return invalid();
    out.push({ role, content });
  }
  const last = out[out.length - 1];
  if (last.role !== "user") return invalid();
  const q = last.content.trim();
  if (!q) return { ok: false, res: bad("invalid_request", "Please type a question about the fee agreement.") };
  if (q.length > MAX_QUESTION) return { ok: false, res: bad("too_long", "Please keep your question under 500 characters.") };
  const capped = out.map((m) => (m.role === "assistant" ? { ...m, content: m.content.slice(0, MAX_ASSISTANT) } : { ...m, content: m.content.trim() }));
  return { ok: true, messages: capped.slice(-KEEP) };
}

export async function POST(request: Request) {
  try {
    const declared = Number(request.headers.get("content-length") || 0);
    if (declared > MAX_BODY_BYTES) return bad("too_large", "That request is too large.", 413);
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return bad("too_large", "That request is too large.", 413);

    if (!originAllowed(request)) return bad("forbidden", "This request can't be accepted from here.", 403);

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return bad("invalid_request", "Invalid request.");
    }
    const parsed = parseMessages(body);
    if (!parsed.ok) return parsed.res;
    const messages = parsed.messages;
    const question = messages[messages.length - 1].content;

    const rate = checkRate(clientIp(request));
    if (!rate.ok) {
      return json({ ok: false, error: "rate_limited", message: RATE_MSG, retryAfter: rate.retryAfter }, 429, {
        "Retry-After": String(rate.retryAfter),
      });
    }

    // Narrow injection guard on the latest user message only.
    if (injectionHit(question)) return json({ ok: true, reply: REFUSAL_SCOPE, source: "guard", showChips: true });

    // The key may be stored as OPENROUTER_API_KEY or OPEN_ROUTER_API_KEY (the name used in this repo's .env).
    const key = process.env.OPENROUTER_API_KEY || process.env.OPEN_ROUTER_API_KEY;
    if (!key) return bad("unavailable", REPLY_UNAVAILABLE, 503);

    // Assistant turns are cleaned before reuse; a computed day-count note is added for the model when there are numbers.
    const history: ChatMsg[] = messages.map((m) => (m.role === "assistant" ? { ...m, content: cleanAssistant(m.content) } : m));
    const note = [dayFacts(question), labelNote(question)].filter(Boolean).join("\n");
    const prior = history.slice(0, -1);
    const latest = history[history.length - 1];
    const base = [
      { role: "system", content: buildSystemPrompt() },
      ...prior,
      ...(note ? [{ role: "system", content: note }] : []),
      latest,
    ];

    const timeoutMs = Number(process.env.FEE_CHAT_TIMEOUT_MS) > 0 ? Number(process.env.FEE_CHAT_TIMEOUT_MS) : 15_000;
    const callModel = async (msgs: Array<{ role: string; content: string }>): Promise<string> => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(process.env.OPENROUTER_URL || "https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: ctrl.signal,
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            "HTTP-Referer": request.headers.get("origin") || new URL(request.url).origin,
            "X-Title": "Orion fee agreement chat",
          },
          body: JSON.stringify({
            model: process.env.OPENROUTER_MODEL || "upstage/solar-mini-4-5",
            messages: msgs,
            temperature: 0.1,
            max_tokens: 400,
            stream: false,
          }),
        });
        if (!res.ok) {
          console.error("fee-chat", "upstream", res.status);
          throw new Error("upstream");
        }
        const data = (await res.json()) as { choices?: Array<{ message?: { content?: unknown } }> };
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) {
          console.error("fee-chat", "bad-response", res.status);
          throw new Error("upstream");
        }
        return content;
      } finally {
        clearTimeout(timer);
      }
    };

    try {
      const first = evaluateOutput(await callModel(base), question);
      if (first.kind === "offtopic") return json({ ok: true, reply: REFUSAL_SCOPE, source: "llm-offtopic", showChips: true });
      if (first.kind === "ok") return json({ ok: true, reply: first.reply, source: "llm", showChips: false });
      // One automatic retry with a short reminder naming what to avoid; never a canned answer.
      const second = evaluateOutput(await callModel([...base, { role: "system", content: retryReminder(first.avoid) }]), question);
      if (second.kind === "offtopic") return json({ ok: true, reply: REFUSAL_SCOPE, source: "llm-offtopic", showChips: true });
      if (second.kind === "ok") return json({ ok: true, reply: second.reply, source: "llm-retry", showChips: false });
      return json({ ok: true, reply: REPLY_RETRY, source: "llm-filtered", showChips: false });
    } catch (e) {
      const timeout = e instanceof Error && e.name === "AbortError";
      console.error("fee-chat", timeout ? "timeout" : "upstream", 0);
      return bad("upstream_error", REPLY_UNAVAILABLE, timeout ? 504 : 502);
    }
  } catch {
    console.error("fee-chat", "server", 500);
    return bad("server_error", SERVER_MSG, 500);
  }
}

const methodNotAllowed = () => bad("method_not_allowed", "Method not allowed.", 405);
export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
