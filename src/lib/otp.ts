import crypto from "crypto";
import { EMAIL_COLORS, EMAIL_FONTS, wrapEmail } from "./email-template";

const EMAIL_FONTS_AND_COLORS = { ...EMAIL_FONTS, ...EMAIL_COLORS };

/**
 * Email OTP helpers: stateless signed tokens, code generation, in-memory rate
 * limiting and email helpers. Codes are sent from Orion's own mailbox through the Website API
 * (src/lib/orion-mail.ts); Resend is the fallback.
 *
 * NOTE: rate-limit state lives in module-level Maps, so it is PER SERVER
 * INSTANCE (it resets on restart and is not shared across serverless
 * instances). Option A limitation: this verifies the email only; it does not
 * protect the resume data shipped in the client bundle.
 */

export const OTP_TTL_MS = 10 * 60 * 1000;
export const SEND_COOLDOWN_S = 30;
export const MAX_SENDS_PER_EMAIL_HOUR = 5;
export const MAX_SENDS_PER_IP_HOUR = 15;
export const MAX_WRONG_ATTEMPTS = 5;
const HOUR_MS = 60 * 60 * 1000;
const MAX_FIELD_LEN = 120;

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const isProduction = () => process.env.NODE_ENV === "production";

/** Returns the signing secret, or null when it must not be used (prod, unset). */
export function getSecret(): string | null {
  const s = process.env.OTP_SECRET;
  if (s) return s;
  if (isProduction()) return null;
  return "dev-only-otp-secret-not-for-production";
}

export function generateCode(): string {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

const hmacHex = (secret: string, data: string) =>
  crypto.createHmac("sha256", secret).update(data).digest("hex");

function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function signToken(
  secret: string,
  email: string,
  code: string,
  now = Date.now()
): string {
  const e = email.toLowerCase();
  const x = now + OTP_TTL_MS;
  const h = hmacHex(secret, `${e}:${code}:${x}`);
  const payload = Buffer.from(JSON.stringify({ e, x, h })).toString("base64url");
  return `${payload}.${hmacHex(secret, payload)}`;
}

export type VerifyResult = "ok" | "expired" | "invalid";

export function verifyToken(
  secret: string,
  token: string,
  email: string,
  code: string,
  now = Date.now()
): VerifyResult {
  if (typeof token !== "string") return "invalid";
  const parts = token.split(".");
  if (parts.length !== 2) return "invalid";
  const [payload, sig] = parts;
  if (!safeEqualHex(sig, hmacHex(secret, payload))) return "invalid";
  let data: { e?: unknown; x?: unknown; h?: unknown };
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return "invalid";
  }
  if (
    typeof data.e !== "string" ||
    typeof data.x !== "number" ||
    typeof data.h !== "string"
  ) {
    return "invalid";
  }
  if (data.e !== email.toLowerCase()) return "invalid";
  if (now > data.x) return "expired";
  if (!safeEqualHex(data.h, hmacHex(secret, `${data.e}:${code}:${data.x}`))) {
    return "invalid";
  }
  return "ok";
}

export const tokenHash = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

/* ---------------- validation ---------------- */

export function cleanField(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t || t.length > MAX_FIELD_LEN) return null;
  return t;
}

export function cleanEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (t.length > 254 || !EMAIL_RE.test(t)) return null;
  return t;
}

/* ---------------- rate limiting (in-memory, per instance) ---------------- */

const sendByEmail = new Map<string, number[]>();
const sendByIp = new Map<string, number[]>();
const wrongAttempts = new Map<string, { n: number; expires: number }>();
const usedTokens = new Map<string, number>();

function prune(list: number[], now: number): number[] {
  return list.filter((t) => now - t < HOUR_MS);
}

export type SendLimit = { ok: true } | { ok: false; retryAfter: number };

/** Checks and, if allowed, records a send for this email + ip. */
export function checkAndRecordSend(
  email: string,
  ip: string,
  now = Date.now()
): SendLimit {
  const ek = email.toLowerCase();
  const eList = prune(sendByEmail.get(ek) ?? [], now);
  const iList = prune(sendByIp.get(ip) ?? [], now);

  const last = eList[eList.length - 1];
  if (last !== undefined && now - last < SEND_COOLDOWN_S * 1000) {
    return {
      ok: false,
      retryAfter: Math.ceil((SEND_COOLDOWN_S * 1000 - (now - last)) / 1000),
    };
  }
  if (eList.length >= MAX_SENDS_PER_EMAIL_HOUR) {
    return {
      ok: false,
      retryAfter: Math.ceil((HOUR_MS - (now - eList[0])) / 1000),
    };
  }
  if (iList.length >= MAX_SENDS_PER_IP_HOUR) {
    return {
      ok: false,
      retryAfter: Math.ceil((HOUR_MS - (now - iList[0])) / 1000),
    };
  }
  eList.push(now);
  iList.push(now);
  sendByEmail.set(ek, eList);
  sendByIp.set(ip, iList);
  return { ok: true };
}

function pruneAttempts(now: number) {
  if (wrongAttempts.size < 500 && usedTokens.size < 500) return;
  for (const [k, v] of wrongAttempts) if (v.expires < now) wrongAttempts.delete(k);
  for (const [k, exp] of usedTokens) if (exp < now) usedTokens.delete(k);
}

export function attemptsExhausted(hash: string): boolean {
  return (wrongAttempts.get(hash)?.n ?? 0) >= MAX_WRONG_ATTEMPTS;
}

export function recordWrongAttempt(hash: string, now = Date.now()) {
  pruneAttempts(now);
  const cur = wrongAttempts.get(hash);
  wrongAttempts.set(hash, {
    n: (cur?.n ?? 0) + 1,
    expires: now + OTP_TTL_MS + 60_000,
  });
}

export const isTokenUsed = (hash: string) => usedTokens.has(hash);
export function markTokenUsed(hash: string, now = Date.now()) {
  usedTokens.set(hash, now + OTP_TTL_MS + 60_000);
}

/* ---------------- email ---------------- */

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Local development with no mail sender configured: the code is logged and returned instead of emailed. */
export const devMode = () => !process.env.RESEND_API_KEY && !process.env.WEBSITE_API_KEY && !isProduction();

export type EmailPayload = {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
};

/** Sends via Resend. Returns true on success, false on any failure. */
export async function sendResendEmail(p: EmailPayload): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: p.from,
        to: [p.to],
        subject: p.subject,
        html: p.html,
        text: p.text,
      }),
    });
    if (!res.ok) {
      // Log Resend's reason (status + message only; never the code or the key) so a failed send can be diagnosed
      let detail = "";
      try {
        detail = JSON.stringify(await res.json());
      } catch {}
      console.error(`[otp] Resend rejected the email (HTTP ${res.status}) ${detail}`);
    }
    return res.ok;
  } catch (err) {
    console.error("[otp] Could not reach Resend:", err instanceof Error ? err.message : err);
    return false;
  }
}

export function buildOtpEmail(from: string, to: string, name: string, code: string): EmailPayload {
  const n = escapeHtml(name || "there");
  const c = escapeHtml(code);
  const minutes = Math.round(OTP_TTL_MS / 60000);
  const { SANS, SERIF, MONO, NAVY, BLUE, MUTED } = EMAIL_FONTS_AND_COLORS;

  const content =
    `<h1 class="oe-h1" style="margin:0 0 14px;font-family:${SERIF};font-size:28px;line-height:1.2;font-weight:normal;color:${NAVY};letter-spacing:-0.01em;">Hi ${n},</h1>` +
    `<p style="margin:0 0 26px;font-family:${SANS};font-size:16px;line-height:1.6;color:#334155;">` +
    `Thanks for taking a look at our candidates. Enter this code on the page to open the full resume. It only takes a moment.</p>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px;">` +
    `<tr><td align="center" style="padding:26px 16px;background-color:#F4F7FD;border:1px solid #DBE5FF;border-radius:12px;">` +
    `<p style="margin:0 0 10px;font-family:${MONO};font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${BLUE};">Your verification code</p>` +
    `<p class="oe-code" style="margin:0;font-family:${MONO};font-size:42px;line-height:1.1;font-weight:700;letter-spacing:10px;color:${NAVY};">${c}</p>` +
    `</td></tr></table>` +
    `<p style="margin:0 0 28px;text-align:center;font-family:${SANS};font-size:13px;color:${MUTED};">This code expires in ${minutes} minutes.</p>` +
    `<p style="margin:0 0 22px;padding:14px 16px;border-left:3px solid ${BLUE};background-color:#FAF9F5;font-family:${SANS};font-size:14px;line-height:1.6;color:#475569;">` +
    `Didn&rsquo;t ask for this? No worries, you can ignore this email. Nothing opens without the code.</p>` +
    `<p style="margin:0;font-family:${SANS};font-size:15px;line-height:1.6;color:#334155;">Warmly,<br/><strong style="color:${NAVY};">The Orion Placement team</strong></p>`;

  return {
    from,
    to,
    subject: `Your Orion Placement code: ${code}`,
    html: wrapEmail(content, {
      preheader: `Your Orion Placement code is ${c}. It expires in ${minutes} minutes.`,
    }),
    text:
      `Hi ${name || "there"},\n\n` +
      `Thanks for taking a look at our candidates. Enter this code on the page to open the full resume:\n\n` +
      `    ${code}\n\n` +
      `This code expires in ${minutes} minutes.\n\n` +
      `Didn't ask for this? No worries, you can ignore this email. Nothing opens without the code.\n\n` +
      `Warmly,\nThe Orion Placement team\n\n` +
      `Orion Placement LLC, 510 Southeast 5th Avenue, Unit 1513, Fort Lauderdale, FL 33301\n` +
      `Questions? Just reply to this email. We're happy to help.`,
  };
}

export function buildLeadEmail(
  from: string,
  to: string,
  lead: { name: string; email: string; firm: string; candidateId: string },
  when = new Date()
): EmailPayload {
  const ts = when.toISOString();
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Firm", lead.firm],
    ["Candidate", lead.candidateId || "(not provided)"],
    ["Time", ts],
  ];
  return {
    from,
    to,
    subject: `New verified resume request: ${lead.firm}`,
    html:
      `<p>Good news, someone just verified their email and asked to see a full resume.</p>` +
      `<ul>${rows.map(([k, v]) => `<li><b>${k}:</b> ${escapeHtml(v)}</li>`).join("")}</ul>`,
    text:
      `Good news, someone just verified their email and asked to see a full resume.\n\n` +
      rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function json(body: Record<string, unknown>, status = 200, headers?: Record<string, string>) {
  return Response.json(body, { status, headers });
}

export const GENERIC_SERVER_ERROR = "Something went wrong on our end. Please try again shortly.";
