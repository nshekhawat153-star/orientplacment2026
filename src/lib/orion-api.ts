/*
  Orion Placements Website API v1 client (browser only, no secrets).
  Spec: knowledge-base/website-api (1).md
*/
import type { ResumeSection } from "@/app/find-candidates/components/resumeTypes";

export interface Teaser {
  teaser_id: string;
  headline: string | null;
  practice_area: string | null;
  location: { city: string | null; state: string | null } | null;
  years_experience: number | null;
  top_skills: string[] | null;
  bar_admissions: string[] | null;
  degrees: string[] | null;
  salary: { min: number | null; max: number | null } | null;
}

export interface SearchResponse {
  search_id: string;
  understood: string | null;
  relaxed: string[];
  total_matches: number;
  teasers: Teaser[];
}

export interface ApiResume {
  title: string;
  location: string;
  sections: ResumeSection[];
}

export interface PdfLink {
  design: string;
  name: string;
  url: string;
}

export interface UnlockResponse extends Teaser {
  skills?: string[] | null;
  certifications?: string[] | null;
  resume: ApiResume;
  html?: string;
  pdfs: PdfLink[];
}

export class OrionApiError extends Error {
  status: number;
  code: string;
  retryAfter?: number;
  constructor(status: number, code: string, retryAfter?: number) {
    super(code);
    this.name = "OrionApiError";
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const TIMEOUT_MS = 25_000;
const SID_KEY = "orion-sid";
const SID_RE = /^[A-Za-z0-9_-]{8,100}$/;

function apiBase(): string {
  const base = (process.env.NEXT_PUBLIC_ORION_API_URL || "").trim().replace(/\/+$/, "");
  if (!base) throw new OrionApiError(0, "config");
  return base;
}

let memorySid: string | null = null;

function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

/** One id per browser tab. Falls back to an in-memory id when sessionStorage is unavailable. */
export function getSessionId(): string {
  try {
    const saved = window.sessionStorage.getItem(SID_KEY);
    if (saved && SID_RE.test(saved)) return saved;
    const id = newId();
    window.sessionStorage.setItem(SID_KEY, id);
    return id;
  } catch {
    if (!memorySid) memorySid = newId();
    return memorySid;
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const base = apiBase();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${base}/website-api/v1${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Session-Id": getSessionId() },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string; retry_after_seconds?: number };
      const ra = Number(data.retry_after_seconds ?? res.headers.get("Retry-After"));
      throw new OrionApiError(res.status, data.error || "error", Number.isFinite(ra) && ra > 0 ? ra : undefined);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function searchTeasers(query: string): Promise<SearchResponse> {
  const q = query.trim().slice(0, 300).trim();
  if (q.length < 3) return Promise.reject(new OrionApiError(400, "invalid_query"));
  return post<SearchResponse>("/search", { query: q });
}

export function unlockTeaser(teaserId: string, email: string): Promise<UnlockResponse> {
  return post<UnlockResponse>(`/teasers/${encodeURIComponent(teaserId)}/unlock`, { email });
}

/** Absolute URL for a PDF link from an unlock response (its url starts with /website-api/v1/). */
export function pdfUrl(pdf: Pick<PdfLink, "url">): string {
  const base = (process.env.NEXT_PUBLIC_ORION_API_URL || "").trim().replace(/\/+$/, "");
  return pdf.url.startsWith("http") ? pdf.url : `${base}${pdf.url}`;
}

export function friendlyError(err: unknown): string {
  if (err instanceof OrionApiError) {
    if (err.status === 429) return `You're searching quickly. Please wait ${err.retryAfter ?? 30} seconds and try again.`;
    if (err.status === 400 && err.code === "invalid_query") return "Please describe the role in a few more words.";
    if (err.code === "config") return "Candidate search isn't available right now. Please try again shortly.";
  }
  if (err instanceof DOMException && err.name === "AbortError") {
    return "We couldn't reach the candidate search. Please try again.";
  }
  if (err instanceof TypeError) return "We couldn't reach the candidate search. Please try again.";
  return "Something went wrong with the candidate search. Please try again.";
}

/* ---- Per-tab cache so the /candidate/<teaser id> page can show a resume that was just unlocked ---- */
const UNLOCK_CACHE_PREFIX = "orion-unlock:";
const LAST_TEASERS_KEY = "orion-last-teasers";

export function readCachedUnlock(id: string): UnlockResponse | null {
  try {
    const raw = window.sessionStorage.getItem(UNLOCK_CACHE_PREFIX + id);
    if (!raw) return null;
    return parseCachedUnlock(raw, id);
  } catch {
    return null;
  }
}

export function parseCachedUnlock(raw: string | null, id: string): UnlockResponse | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as UnlockResponse;
    return v && v.teaser_id === id && v.resume ? v : null;
  } catch {
    return null;
  }
}

export const unlockCacheKey = (id: string) => UNLOCK_CACHE_PREFIX + id;

/** Returns false when storage is unavailable. The raw HTML page is dropped (not used). */
export function cacheUnlock(res: UnlockResponse): boolean {
  try {
    window.sessionStorage.setItem(UNLOCK_CACHE_PREFIX + res.teaser_id, JSON.stringify({ ...res, html: undefined }));
    return true;
  } catch {
    return false;
  }
}

export function saveLastTeasers(teasers: Teaser[]) {
  try {
    window.sessionStorage.setItem(LAST_TEASERS_KEY, JSON.stringify(teasers));
  } catch {
    /* ignore */
  }
}

export const LAST_TEASERS_STORAGE_KEY = LAST_TEASERS_KEY;

export function parseTeasers(raw: string | null): Teaser[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? (v as Teaser[]).filter((t) => t && typeof t.teaser_id === "string") : [];
  } catch {
    return [];
  }
}
