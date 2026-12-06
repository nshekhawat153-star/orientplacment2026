/*
  Sends an employer lead to the CRM (POST /leads) straight from the browser.
  Never throws: it returns "saved" | "pending" | "failed" so callers decide what to show.
  - Fire-and-forget forms ignore the result.
  - Forms where the CRM is the only sink (hire-attorneys, request profile, fee terms email) await it
    and show an inline retry error on "failed".
*/
import { OrionApiError, friendlyError, postLead, type LeadInput } from "@/lib/orion-api";

export type LeadResult = "saved" | "pending" | "failed";

export interface CrmLeadInput {
  form: string;
  email: string;
  /** Firm name. When empty we send "<email domain> (firm not given)". */
  company?: string;
  name?: string;
  phone?: string;
  title?: string;
  role_needed?: string;
  hires?: string | number;
  city?: string;
  state?: string;
  message?: string;
  search_query?: string;
  honeypot?: string;
}

export interface SendLeadOptions {
  /** Skip the call when this form + email was already saved in this tab. Default true. */
  dedupe?: boolean;
}

const UTM_KEY = "orion-utm";
const SENT_KEY = "orion-leads-sent";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inFlight = new Set<string>();

/** Inline error for an awaited form that got status "failed": the wait message on 429, else the given generic text. */
export function leadFailureMessage(r: DetailedLeadResult, generic: string): string {
  return r.retryAfter ? friendlyError(new OrionApiError(429, "rate_limited", r.retryAfter), "form") : generic;
}

export const isLeadEmail = (v: string) => EMAIL_RE.test(v.trim());

function readUtm(): Record<string, string> {
  try {
    const raw = window.sessionStorage.getItem(UTM_KEY);
    if (!raw) return {};
    const v = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, string> = {};
    for (const [k, val] of Object.entries(v)) if (k.startsWith("utm_") && typeof val === "string" && val) out[k] = val;
    return out;
  } catch {
    return {};
  }
}

function readSent(): string[] {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(SENT_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function markSent(key: string) {
  try {
    const list = readSent();
    if (!list.includes(key)) window.sessionStorage.setItem(SENT_KEY, JSON.stringify([...list, key]));
  } catch {
    /* ignore */
  }
}

function companyFor(company: string | undefined, email: string): string {
  const c = (company || "").trim();
  if (c) return c;
  const domain = email.split("@")[1]?.trim().toLowerCase();
  return `${domain || "unknown"} (firm not given)`;
}

export interface DetailedLeadResult {
  status: LeadResult;
  /** Seconds to wait, only set when the API answered 429 (retry_after_seconds, else Retry-After header, else 30). */
  retryAfter?: number;
}

/** Same as sendLeadToCrm, but a 429 also returns the wait in seconds. Never throws. */
export async function sendLeadToCrmDetailed(input: CrmLeadInput, opts: SendLeadOptions = {}): Promise<DetailedLeadResult> {
  try {
    const email = (input.email || "").trim();
    if (!isLeadEmail(email)) return { status: "failed" };
    const key = `${input.form}|${email.toLowerCase()}`;
    const dedupe = opts.dedupe ?? true;
    if (dedupe) {
      if (inFlight.has(key) || readSent().includes(key)) return { status: "saved" };
      inFlight.add(key);
    }
    try {
      const body: LeadInput = {
        form: input.form,
        email,
        company: companyFor(input.company, email),
        name: input.name,
        phone: input.phone,
        title: input.title,
        role_needed: input.role_needed,
        hires: input.hires,
        city: input.city,
        state: input.state,
        message: input.message,
        search_query: input.search_query,
        page_url: window.location.href,
        utm: readUtm(),
        honeypot: input.honeypot ?? "",
      };
      const res = await postLead(body);
      if (dedupe) markSent(key);
      return { status: res.crm === "pending" ? "pending" : "saved" };
    } finally {
      inFlight.delete(key);
    }
  } catch (err) {
    if (err instanceof OrionApiError && err.status === 429) return { status: "failed", retryAfter: err.retryAfter ?? 30 };
    return { status: "failed" };
  }
}

export async function sendLeadToCrm(input: CrmLeadInput, opts: SendLeadOptions = {}): Promise<LeadResult> {
  return (await sendLeadToCrmDetailed(input, opts)).status;
}
