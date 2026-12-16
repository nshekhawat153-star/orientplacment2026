import { buildResourceEmail } from "@/lib/resource-email";
import { orionMailConfigured, sendOrionMail } from "@/lib/orion-mail";
import { US_CITY_OPTIONS } from "@/data/usCities";
import { FAMILY_BY_ID } from "@/data/hiring/families";

/**
 * Lead capture for the resources (/salaries, /hiring-kit, /where-to-post-a-job, /where-to-hire-from,
 * and the request popup on /resources). Each request emails the resource to the visitor (src/lib/resource-email.ts)
 * and a notification to our team.
 *
 * Everything the /api/lead route needs lives here: validation, spam checks, rate limiting, the
 * notification email and the single saveLead() seam. The CRM (Manatal) copy of each employer lead is NOT written here:
 * the browser sends it straight to the Website API (POST /leads, see src/lib/crm-lead.ts), which has its own per-IP limit.
 *
 * LIMITATIONS (by design, documented on purpose):
 * - Rate-limit state lives in module-level Maps, so it is PER SERVER INSTANCE: it resets on restart and is not
 *   shared across serverless instances. These Maps are separate from the OTP flow's Maps.
 * - The client IP comes from the `x-forwarded-for` / `x-real-ip` headers, which a caller can spoof unless a
 *   trusted proxy overwrites them. The per-email limit and the honeypot / time-on-form checks are the second line.
 * - The time-on-form check compares the browser's `startedAt` with the server clock, so a visitor whose device
 *   clock is wrong can be turned away and asked to try again.
 * - The Origin check stops other websites from posting in a visitor's browser. It does not stop scripts that send
 *   no Origin header (curl and similar); the honeypot, validation and rate limits cover those.
 */

export type LeadKind = "salary" | "kit" | "kit-request" | "post" | "hire-from";
export const LEAD_KINDS: readonly LeadKind[] = ["salary", "kit", "kit-request", "post", "hire-from"];

export const LEAD_NOTIFY_DEFAULT = "justin@orionplacement.com";
export const MAX_BODY_BYTES = 6_000;
export const MAX_NAME_LEN = 120;
export const MAX_FIELD_LEN = 200;
export const MIN_FILL_MS = 2_000;
export const MAX_PER_IP_HOUR = 10;
export const MAX_PER_EMAIL_HOUR = 5;
const HOUR_MS = 60 * 60 * 1000;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
const HAS_CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;

export type LeadDetails = Record<string, string | number>;

export interface LeadRecord {
  kind: LeadKind;
  name: string;
  email: string;
  firm: string;
  details: LeadDetails;
  receivedAt: string;
}

export type LeadFailure = { ok: false; status: number; error: string; message: string; retryAfter?: number };
export type ParseResult = { ok: true; lead: Omit<LeadRecord, "receivedAt">; startedAt: number | null; honeypot: string } | LeadFailure;

const fail = (status: number, error: string, message: string, extra?: { retryAfter?: number }): LeadFailure => ({
  ok: false,
  status,
  error,
  message,
  ...extra,
});

/* ---------------- sanitizing ---------------- */

/** One line of plain text: control characters (including CR/LF) become spaces, runs of spaces collapse, ends are trimmed. */
export function oneLine(v: string): string {
  return v.replace(CONTROL_RE, " ").replace(/\s+/g, " ").trim();
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* ---------------- details whitelist per kind ---------------- */

type FieldSpec = { required: boolean; check: (v: unknown) => string | number | null };

const oneOf = (values: Iterable<string>) => {
  const set = new Set(values);
  return (v: unknown) => (typeof v === "string" && set.has(v) ? v : null);
};
const freeText = (v: unknown) => {
  if (typeof v !== "string") return null;
  const t = oneLine(v);
  return t && t.length <= MAX_FIELD_LEN ? t : null;
};
const money = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v <= 5_000_000 ? v : null);

const US_CITY_VALUES = new Set(US_CITY_OPTIONS.map((o) => o.value));
const roleText = (v: unknown) => {
  if (typeof v !== "string") return null;
  const t = oneLine(v);
  return t && t.length <= 120 ? t : null;
};
/** 7 to 20 digits once spaces, dashes, dots, parentheses and a leading + are removed. Stored as typed (one line). */
const phone = (v: unknown) => {
  if (typeof v !== "string") return null;
  const t = oneLine(v);
  if (!t || t.length > 40) return null;
  const digits = t.replace(/[\s\-.()]/g, "").replace(/^\+/, "");
  return /^\d{7,20}$/.test(digits) ? t : null;
};

/** Shared by "post" and "hire-from": the two-step form on /where-to-post-a-job and /where-to-hire-from. */
const HIRING_SPEC: Record<string, FieldSpec> = {
  industry: { required: true, check: oneOf(["legal", "finance", "executive"]) },
  role: { required: true, check: roleText },
  family: { required: true, check: oneOf(Object.keys(FAMILY_BY_ID)) },
  seniority: { required: true, check: oneOf(["entry", "mid", "senior"]) },
  city: { required: false, check: oneOf(US_CITY_VALUES) },
  arrangement: { required: true, check: oneOf(["on-site", "hybrid", "remote"]) },
  timeline: { required: true, check: oneOf(["asap", "month", "planning"]) },
  phone: { required: false, check: phone },
};

const SPECS: Record<LeadKind, Record<string, FieldSpec>> = {
  // Salary guide (/salaries and its guides): industry, role, family, level, city (Remote (US) counts), who is asking, optional current base.
  salary: {
    industry: { required: true, check: oneOf(["legal", "finance", "executive"]) },
    role: { required: true, check: roleText },
    family: { required: true, check: oneOf(Object.keys(FAMILY_BY_ID)) },
    seniority: { required: true, check: oneOf(["entry", "mid", "senior"]) },
    city: { required: true, check: oneOf(US_CITY_VALUES) },
    audience: { required: true, check: oneOf(["hiring", "self"]) },
    currentBase: { required: false, check: money },
    phone: { required: false, check: phone },
  },
  // Hiring kit (/hiring-kit and its guides): location is optional.
  kit: {
    industry: { required: true, check: oneOf(["legal", "finance", "executive"]) },
    role: { required: true, check: roleText },
    family: { required: true, check: oneOf(Object.keys(FAMILY_BY_ID)) },
    seniority: { required: true, check: oneOf(["entry", "mid", "senior"]) },
    arrangement: { required: true, check: oneOf(["on-site", "hybrid", "remote"]) },
    city: { required: false, check: oneOf(US_CITY_VALUES) },
    phone: { required: false, check: phone },
  },
  "kit-request": {
    industry: { required: true, check: oneOf(["finance", "executives"]) },
    roleText: { required: true, check: freeText },
  },

  post: HIRING_SPEC,
  "hire-from": HIRING_SPEC,
};

function parseDetails(kind: LeadKind, raw: unknown): { ok: true; details: LeadDetails } | LeadFailure {
  const bad = fail(400, "invalid_details", "Some of the details look off. Please check the form and try again.");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return bad;
  const spec = SPECS[kind];
  const input = raw as Record<string, unknown>;
  for (const key of Object.keys(input)) if (!(key in spec)) return bad;
  const details: LeadDetails = {};
  for (const [key, f] of Object.entries(spec)) {
    const v = input[key];
    if (v === undefined || v === null || v === "") {
      if (f.required) return bad;
      continue;
    }
    const checked = f.check(v);
    if (checked === null) return bad;
    details[key] = checked;
  }
  if (kind !== "kit-request" && FAMILY_BY_ID[String(details.family)]?.industry !== details.industry) return bad;
  // A current base only makes sense for someone checking their own pay.
  if (kind === "salary" && details.currentBase !== undefined && details.audience !== "self") return bad;
  return { ok: true, details };
}

/* ---------------- request parsing ---------------- */

export function parseLead(body: unknown): ParseResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "invalid_request", "Invalid request.");
  const b = body as Record<string, unknown>;

  const kind = b.kind;
  if (typeof kind !== "string" || !(LEAD_KINDS as readonly string[]).includes(kind)) {
    return fail(400, "invalid_kind", "Invalid request.");
  }

  const name = typeof b.name === "string" ? oneLine(b.name) : "";
  if (!name || name.length > MAX_NAME_LEN) {
    return fail(400, "invalid_name", `Please enter your name (up to ${MAX_NAME_LEN} characters).`);
  }
  const email = typeof b.email === "string" ? b.email.trim() : "";
  if (!email || email.length > 254 || !EMAIL_RE.test(email) || HAS_CONTROL_RE.test(email)) {
    return fail(400, "invalid_email", "Please enter a valid email like name@yourfirm.com.");
  }

  let firm = "";
  if (b.firm !== undefined && b.firm !== null && b.firm !== "") {
    if (typeof b.firm !== "string") return fail(400, "invalid_firm", `Please keep the firm name under ${MAX_NAME_LEN} characters.`);
    firm = oneLine(b.firm);
    if (firm.length > MAX_NAME_LEN) return fail(400, "invalid_firm", `Please keep the firm name under ${MAX_NAME_LEN} characters.`);
  }

  const details = parseDetails(kind as LeadKind, b.details);
  if (!details.ok) return details;
  // The firm is required for hiring managers (salary "hiring" and the kit); someone checking their own pay may leave it blank.
  if (!firm && (kind === "kit" || (kind === "salary" && details.details.audience === "hiring"))) {
    return fail(400, "invalid_firm", "Please enter your firm or company.");
  }

  const startedAt = typeof b.startedAt === "number" && Number.isFinite(b.startedAt) ? b.startedAt : null;
  const honeypot = typeof b.website === "string" ? b.website : b.website == null ? "" : "filled";

  return { ok: true, lead: { kind: kind as LeadKind, name, email, firm, details: details.details }, startedAt, honeypot };
}

/** True when the form was submitted too fast to be a person (or sent no start time at all). */
export function tooFast(startedAt: number | null, now = Date.now()): boolean {
  return startedAt === null || now - startedAt < MIN_FILL_MS;
}

/* ---------------- origin check ---------------- */

const hostOnly = (h: string) => h.toLowerCase().replace(/^\[/, "").replace(/\](:\d+)?$/, "").replace(/:\d+$/, "");
const isLocalHost = (h: string) => {
  const x = hostOnly(h);
  return x === "localhost" || x === "127.0.0.1" || x === "::1" || x.endsWith(".localhost");
};

/** Rejects browser posts from other websites. A missing Origin header (non-browser client) is allowed; see the file header. */
export function originAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  let o: URL;
  try {
    o = new URL(origin);
  } catch {
    return false;
  }
  const hosts = [req.headers.get("host"), req.headers.get("x-forwarded-host")]
    .filter((h): h is string => !!h)
    .map((h) => h.split(",")[0].trim().toLowerCase());
  if (hosts.includes(o.host.toLowerCase())) return true;
  return isLocalHost(o.hostname) && hosts.some(isLocalHost);
}

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/* ---------------- rate limiting (in-memory, per instance, separate from OTP) ---------------- */

const leadsByIp = new Map<string, number[]>();
const leadsByEmail = new Map<string, number[]>();

const recent = (list: number[] | undefined, now: number) => (list ?? []).filter((t) => now - t < HOUR_MS);

function sweep(map: Map<string, number[]>, now: number) {
  if (map.size < 2000) return;
  for (const [k, v] of map) if (recent(v, now).length === 0) map.delete(k);
}

export type RateResult = { ok: true } | { ok: false; retryAfter: number };

/** 10 leads per IP per hour and 5 per email per hour. Records the request only when both limits allow it. */
export function checkLeadRate(ip: string, email: string, now = Date.now()): RateResult {
  sweep(leadsByIp, now);
  sweep(leadsByEmail, now);
  const ek = email.toLowerCase();
  const ipList = recent(leadsByIp.get(ip), now);
  const emList = recent(leadsByEmail.get(ek), now);
  if (ipList.length >= MAX_PER_IP_HOUR) return { ok: false, retryAfter: Math.max(1, Math.ceil((HOUR_MS - (now - ipList[0])) / 1000)) };
  if (emList.length >= MAX_PER_EMAIL_HOUR) return { ok: false, retryAfter: Math.max(1, Math.ceil((HOUR_MS - (now - emList[0])) / 1000)) };
  ipList.push(now);
  emList.push(now);
  leadsByIp.set(ip, ipList);
  leadsByEmail.set(ek, emList);
  return { ok: true };
}

/* ---------------- notification email ---------------- */

const KIND_LABEL: Record<LeadKind, string> = {
  salary: "Salary guide",
  kit: "Hiring kit",
  "kit-request": "Hiring kit request",
  post: "Where to post a job",
  "hire-from": "Where to hire from",
};

const DETAIL_LABEL: Record<string, string> = {
  role: "Role",
  city: "City",
  exp: "Years of experience",
  audience: "Visitor is",
  currentBase: "Current base (USD)",
  industry: "Industry",
  seniority: "Seniority",
  arrangement: "Work arrangement",
  roleText: "Role they are hiring",
  cityOther: "Other city",
  firmSize: "Firm size preference",
  roleType: "Hiring for",
  family: "Role group",
  timeline: "How soon",
  phone: "Phone",
};

export type LeadEmail = { from: string; to: string; replyTo: string; subject: string; html: string; text: string };

export function buildLeadNotification(from: string, to: string, lead: LeadRecord): LeadEmail {
  const rows: [string, string][] = [
    ["Kind", KIND_LABEL[lead.kind]],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Firm", lead.firm || "(not given)"],
    ...Object.entries(lead.details).map(([k, v]): [string, string] => [DETAIL_LABEL[k] ?? k, String(v)]),
    ["Received (UTC)", lead.receivedAt],
  ];
  // Subject: single line, no CR/LF or other control characters, capped in length.
  const subject = oneLine(`New ${KIND_LABEL[lead.kind]} lead: ${lead.name}${lead.firm ? ` (${lead.firm})` : ""}`).slice(0, 200);
  return {
    from,
    to,
    replyTo: lead.email,
    subject,
    html:
      `<p>Someone just used a resource on the Orion Placement website.</p>` +
      `<ul>${rows.map(([k, v]) => `<li><b>${escapeHtml(k)}:</b> ${escapeHtml(v)}</li>`).join("")}</ul>`,
    text: `Someone just used a resource on the Orion Placement website.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}`,
  };
}

const resendUrl = () =>
  // The override exists so the email call can be pointed at a local stub when testing; it is ignored in production.
  process.env.NODE_ENV !== "production" && process.env.LEAD_RESEND_URL ? process.env.LEAD_RESEND_URL : "https://api.resend.com/emails";

async function sendViaResend(key: string, mail: LeadEmail): Promise<boolean> {
  try {
    const res = await fetch(resendUrl(), {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: mail.from, to: [mail.to], reply_to: mail.replyTo, subject: mail.subject, html: mail.html, text: mail.text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      let detail = "";
      try {
        detail = JSON.stringify(await res.json());
      } catch {}
      console.error(`[lead] Resend rejected the notification (HTTP ${res.status}) ${detail}`);
    }
    return res.ok;
  } catch (err) {
    console.error("[lead] Could not reach Resend:", err instanceof Error ? err.message : err);
    return false;
  }
}

/**
 * The single seam for storing a lead. Today it emails LEAD_NOTIFY_EMAIL through Resend (same env as the OTP flow).
 * Without RESEND_API_KEY / OTP_FROM_EMAIL it logs the lead to the server console and reports delivered:false.
 * It never throws, so the visitor's result is never blocked. The CRM copy is sent from the browser (src/lib/crm-lead.ts), not from here.
 */
export async function saveLead(lead: LeadRecord): Promise<{ delivered: boolean; sent: boolean }> {
  try {
    const key = process.env.RESEND_API_KEY;
    const from = process.env.OTP_FROM_EMAIL;
    const configured = (process.env.LEAD_NOTIFY_EMAIL || "").trim();
    const to = EMAIL_RE.test(configured) && !HAS_CONTROL_RE.test(configured) ? configured : LEAD_NOTIFY_DEFAULT;
    const resend = key && from ? { key, from } : null;
    if (!resend && !orionMailConfigured()) {
      console.log(`[lead] not emailed (no WEBSITE_API_KEY, and RESEND_API_KEY or OTP_FROM_EMAIL not set). Lead: ${JSON.stringify(lead)}`);
      return { delivered: false, sent: false };
    }
    // The visitor's resource goes out from Orion's own mailbox (Website API), with Resend as the fallback.
    // The team notification stays on Resend: the Website API allows only 5 emails per address in 10 minutes,
    // which a busy day of leads to one inbox would hit.
    const [sent, delivered] = await Promise.all([
      sendResourceToVisitor(resend, to, lead),
      resend ? sendViaResend(resend.key, buildLeadNotification(resend.from, to, lead)) : Promise.resolve(false),
    ]);
    if (!delivered) console.error(`[lead] notification not emailed; lead kept in the log: ${JSON.stringify(lead)}`);
    return { delivered, sent };
  } catch (err) {
    console.error("[lead] saveLead failed:", err instanceof Error ? err.message : err);
    return { delivered: false, sent: false };
  }
}

/** Emails the visitor the resource they asked for. Never throws; false when it could not be built or sent. */
async function sendResourceToVisitor(resend: { key: string; from: string } | null, team: string, lead: LeadRecord): Promise<boolean> {
  try {
    const mail = buildResourceEmail(lead);
    if (!mail) return false;
    const subject = oneLine(mail.subject).slice(0, 200);
    if (orionMailConfigured()) {
      const r = await sendOrionMail({ to: lead.email, subject, html: mail.html, text: mail.text });
      if (r.ok) return true;
    }
    if (!resend) return false;
    const ok = await sendViaResend(resend.key, { from: resend.from, to: lead.email, replyTo: team, subject, html: mail.html, text: mail.text });
    if (!ok) console.error(`[lead] could not email the ${lead.kind} resource to the visitor`);
    return ok;
  } catch (err) {
    console.error("[lead] building the resource email failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
