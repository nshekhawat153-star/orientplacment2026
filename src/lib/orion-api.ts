/*
  Orion Placements Website API v1 client (browser only, no secrets).
  Spec: docs/website-api.md
*/
import type { ResumeSection } from "@/app/find-candidates/components/resumeTypes";
import { isAccountingJob } from "@/lib/accounting-jobs";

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
  page?: number;
  page_size?: number;
  total_pages?: number;
  has_more?: boolean;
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
  fields?: string[];
  constructor(status: number, code: string, retryAfter?: number, fields?: string[]) {
    super(code);
    this.name = "OrionApiError";
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
    this.fields = fields;
  }
}

/* ---- Timeouts (ms) ---- */
// A search can now build fresh resumes when the database has none that fit, so it may take longer
const T_SEARCH = 45_000;
const T_PAGE = 15_000;
const T_JOBS = 15_000;
const T_JOB = 15_000;
const T_LEAD = 15_000;
const T_APPLICATION = 60_000;
const T_JOB_LINK = 50_000;
const T_JOB_SUBMISSION = 50_000;
const T_DEFAULT = 25_000;
// Unlock: for a freshly built resume the API waits up to 45 s before it answers (then 202 "preparing")
const T_UNLOCK = 60_000;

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

type QueryValue = string | number | boolean | null | undefined;

interface RequestBody {
  json?: unknown;
  form?: FormData;
  query?: Record<string, QueryValue>;
}

interface RequestConfig {
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Send X-Session-Id. Defaults to true for POST and for non-/jobs GET. GET /jobs* leaves it off to avoid a preflight. */
  session?: boolean;
}

function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null) continue;
    const str = String(v);
    if (str === "") continue;
    sp.set(k, str);
  }
  const out = sp.toString();
  return out ? `?${out}` : "";
}

async function request<T>(
  method: "GET" | "POST",
  path: string,
  body: RequestBody = {},
  cfg: RequestConfig = {},
): Promise<T> {
  const base = apiBase();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), cfg.timeoutMs ?? T_DEFAULT);
  const outer = cfg.signal;
  const onOuterAbort = () => ctrl.abort();
  if (outer) {
    if (outer.aborted) ctrl.abort();
    else outer.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    const headers: Record<string, string> = {};
    if (cfg.session ?? true) headers["X-Session-Id"] = getSessionId();
    let payload: BodyInit | undefined;
    if (body.form) {
      payload = body.form; // never set Content-Type: the browser adds the multipart boundary
    } else if (body.json !== undefined) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body.json);
    }
    const res = await fetch(`${base}/website-api/v1${path}${buildQuery(body.query)}`, {
      method,
      headers,
      body: payload,
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: unknown;
        retry_after_seconds?: number;
      };
      const ra = Number(data.retry_after_seconds ?? res.headers.get("Retry-After"));
      const fields = Array.isArray(data.fields) ? data.fields.filter((f): f is string => typeof f === "string") : undefined;
      throw new OrionApiError(
        res.status,
        data.error || "error",
        Number.isFinite(ra) && ra > 0 ? ra : undefined,
        fields,
      );
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", onOuterAbort);
  }
}

export function searchTeasers(query: string, pageSize = 9): Promise<SearchResponse> {
  const q = query.trim().slice(0, 300).trim();
  if (q.length < 3) return Promise.reject(new OrionApiError(400, "invalid_query"));
  const page_size = Math.min(20, Math.max(1, Math.floor(pageSize)));
  return request<SearchResponse>("POST", "/search", { json: { query: q, page_size } }, { timeoutMs: T_SEARCH });
}

export function getTeaserPage(searchId: string, page: number, pageSize = 9): Promise<SearchResponse> {
  return request<SearchResponse>(
    "GET",
    `/searches/${encodeURIComponent(searchId)}/teasers`,
    { query: { page, page_size: pageSize } },
    { timeoutMs: T_PAGE },
  );
}

/** What unlock answers (HTTP 202) while a freshly built resume is still being prepared. */
interface PreparingReply {
  status: "preparing";
  retry_after_seconds?: number;
}

function isPreparing(v: unknown): v is PreparingReply {
  return !!v && typeof v === "object" && (v as { status?: unknown }).status === "preparing";
}

const PREPARING_MAX_MS = 90_000;

/**
 * Unlock a teaser. A resume the API has just built may answer 202 { status: "preparing" }:
 * wait retry_after_seconds (1 to 10 s) and ask again, up to 90 s, until the resume is ready.
 */
export async function unlockTeaser(
  teaserId: string,
  email: string,
  opts: { onPreparing?: () => void } = {},
): Promise<UnlockResponse> {
  const started = Date.now();
  for (;;) {
    const res = await request<UnlockResponse | PreparingReply>(
      "POST",
      `/teasers/${encodeURIComponent(teaserId)}/unlock`,
      { json: { email } },
      { timeoutMs: T_UNLOCK },
    );
    if (!isPreparing(res) && (res as UnlockResponse).resume) return res as UnlockResponse;
    if (Date.now() - started > PREPARING_MAX_MS) throw new OrionApiError(202, "preparing");
    opts.onPreparing?.();
    const n = Number(isPreparing(res) ? res.retry_after_seconds : NaN);
    const wait = Math.min(10, Math.max(1, Number.isFinite(n) && n > 0 ? n : 3)) * 1000;
    await new Promise((r) => setTimeout(r, wait));
  }
}

/* ---- Jobs (CRM) ---- */
export interface ApiJobSalary {
  min: number | null;
  max: number | null;
  currency?: string | null;
  period: "year" | "month" | "hour" | string | null;
}

export interface ApiJob {
  id: number;
  title: string;
  role_family: string | null;
  practice_area: string | null;
  industry: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  remote: boolean;
  salary: ApiJobSalary | null;
  posted_at: string | null;
  updated_at: string | null;
}

export interface ApiJobDetail extends ApiJob {
  description_html?: string | null;
}

export interface FilterCount {
  value: string;
  count: number;
}

export interface JobFilters {
  role_family: FilterCount[];
  practice_area: FilterCount[];
  state: FilterCount[];
}

export interface JobsResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  jobs: ApiJob[];
  filters: JobFilters;
  /** Accounting jobs dropped from this page (feature 45). `total` is still the API's count, which includes them. */
  removed?: number;
}

export interface JobsQuery {
  q?: string;
  role_family?: string;
  practice_area?: string;
  state?: string;
  city?: string;
  remote?: boolean;
  salary_min?: number;
  posted_within_days?: number;
  sort?: "newest" | "oldest" | "salary" | "title";
  page?: number;
  page_size?: number;
}

/** GET /jobs. Empty values are dropped; page_size is clamped to 1-50. No X-Session-Id (avoids a CORS preflight). */
export function getJobs(filters: JobsQuery = {}, signal?: AbortSignal): Promise<JobsResponse> {
  const query: Record<string, QueryValue> = {};
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "string" && v.trim() === "") continue;
    if (typeof v === "number" && !Number.isFinite(v)) continue;
    query[k] = typeof v === "string" ? v.trim() : v;
  }
  if (query.page_size !== undefined) query.page_size = Math.min(50, Math.max(1, Math.floor(Number(query.page_size))));
  return request<JobsResponse>("GET", "/jobs", { query }, { timeoutMs: T_JOBS, signal, session: false }).then((res) => {
    // Orion does not list accounting jobs. The API cannot exclude them, so each page is cleaned here, before anything shows it.
    const all = Array.isArray(res.jobs) ? res.jobs : [];
    const jobs = all.filter((j) => !isAccountingJob(j));
    return { ...res, jobs, removed: all.length - jobs.length };
  });
}

export function getJob(id: number | string, signal?: AbortSignal): Promise<ApiJobDetail> {
  return request<ApiJobDetail>(
    "GET",
    `/jobs/${encodeURIComponent(String(id))}`,
    {},
    { timeoutMs: T_JOB, signal, session: false },
  ).then((job) => {
    // An accounting job's link behaves like a job that no longer exists (the /jobs page shows its "closed" notice)
    if (isAccountingJob(job)) throw new OrionApiError(404, "not_found");
    return job;
  });
}

/* ---- Forms (CRM) ---- */
export interface FormReply {
  id: string;
  crm: "saved" | "pending" | string;
}

export interface LeadInput {
  form: string;
  email: string;
  company: string;
  name?: string;
  phone?: string;
  title?: string;
  company_website?: string;
  role_needed?: string;
  hires?: string | number;
  city?: string;
  state?: string;
  message?: string;
  search_query?: string;
  page_url?: string;
  utm?: Record<string, string>;
  honeypot?: string;
}

/** Drops empty strings (and empty objects). The honeypot key is always sent, even when empty. */
function stripEmpty<T extends object>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "string" && v.trim() === "") continue;
    if (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0) continue;
    out[k] = typeof v === "string" ? v.trim() : v;
  }
  return out;
}

export function postLead(input: LeadInput, signal?: AbortSignal): Promise<FormReply> {
  const body = { ...stripEmpty(input), honeypot: input.honeypot ?? "" };
  return request<FormReply>("POST", "/leads", { json: body }, { timeoutMs: T_LEAD, signal });
}

export const RESUME_MAX_BYTES = 10 * 1024 * 1024;
const RESUME_EXT_RE = /\.(pdf|docx?)$/i;
const RESUME_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

/** PDF, DOC or DOCX (by extension or MIME), up to 10 MB. Returns null when OK, else a short reason for the visitor. */
export function resumeFileProblem(file: File): "type" | "size" | "empty" | null {
  if (!file || file.size === 0) return "empty";
  if (!RESUME_EXT_RE.test(file.name) && !RESUME_MIMES.has(file.type)) return "type";
  if (file.size > RESUME_MAX_BYTES) return "size";
  return null;
}

export function isValidResumeFile(file: File): boolean {
  return resumeFileProblem(file) === null;
}

/** POST /applications (multipart). Checks the resume file first and rejects with invalid_resume without a request. */
export function postApplication(form: FormData, signal?: AbortSignal): Promise<FormReply> {
  const file = form.get("resume");
  if (!(file instanceof File) || !isValidResumeFile(file)) {
    return Promise.reject(new OrionApiError(400, "invalid_resume"));
  }
  if (!form.has("honeypot")) form.set("honeypot", "");
  return request<FormReply>("POST", "/applications", { form }, { timeoutMs: T_APPLICATION, signal });
}

export interface JobLinkRead {
  job_link: string;
  job: {
    job_title?: string | null;
    company?: string | null;
    location?: string | null;
    remote?: boolean | null;
    workplace_type?: string | null;
    salary_min?: number | null;
    salary_max?: number | null;
    salary_period?: "year" | "month" | "hour" | string | null;
    salary_text?: string | null;
    experience?: string | null;
    description?: string | null;
  };
}

export function readJobLink(jobLink: string, signal?: AbortSignal): Promise<JobLinkRead> {
  return request<JobLinkRead>(
    "POST",
    "/job-links/read",
    { json: { job_link: jobLink.trim() } },
    { timeoutMs: T_JOB_LINK, signal },
  );
}

export interface JobSubmissionInput {
  email: string;
  company: string;
  name?: string;
  phone?: string;
  title?: string;
  company_website?: string;
  job_link?: string;
  job_title?: string;
  location?: string;
  remote?: boolean;
  salary_min?: number;
  salary_max?: number;
  salary_period?: "year" | "month" | "hour";
  experience?: string;
  description?: string;
  notes?: string;
  honeypot?: string;
}

export interface JobSubmissionReply extends FormReply {
  job?: {
    title?: string;
    location?: string;
    remote?: boolean;
    salary_min?: number | null;
    salary_max?: number | null;
    salary_period?: string | null;
    read_from_link?: boolean;
  };
}

export function submitJob(input: JobSubmissionInput, signal?: AbortSignal): Promise<JobSubmissionReply> {
  const body = { ...stripEmpty(input), honeypot: input.honeypot ?? "" };
  return request<JobSubmissionReply>("POST", "/job-submissions", { json: body }, { timeoutMs: T_JOB_SUBMISSION, signal });
}

/** Absolute URL for a PDF link from an unlock response (its url starts with /website-api/v1/). */
export function pdfUrl(pdf: Pick<PdfLink, "url">): string {
  const base = (process.env.NEXT_PUBLIC_ORION_API_URL || "").trim().replace(/\/+$/, "");
  return pdf.url.startsWith("http") ? pdf.url : `${base}${pdf.url}`;
}

export type ErrorContext = "search" | "jobs" | "form";

const CONTEXT_NOUN: Record<ErrorContext, string> = {
  search: "the candidate search",
  jobs: "the job board",
  form: "our team",
};

/** Plain-language message for the visitor. Never shows raw error codes. */
export function friendlyError(err: unknown, context: ErrorContext = "search"): string {
  if (err instanceof OrionApiError) {
    if (err.status === 429) {
      const n = err.retryAfter ?? 30;
      return context === "search"
        ? `You're searching quickly. Please wait ${n} seconds and try again.`
        : `Please wait ${n} seconds and try again.`;
    }
    if (err.code === "preparing") {
      return "This resume is still being prepared. Please try again in a minute.";
    }
    if (err.code === "config") {
      return context === "search"
        ? "Candidate search isn't available right now. Please try again shortly."
        : context === "jobs"
          ? "Jobs aren't available right now. Please try again shortly."
          : "This form isn't available right now. Please try again shortly.";
    }
    if (context === "search" && err.status === 400 && err.code === "invalid_query") {
      return "Please describe the role in a few more words.";
    }
    if (context === "form" && err.status === 400) {
      return "Please check the details you entered and try again.";
    }
  }
  if ((err instanceof DOMException && err.name === "AbortError") || err instanceof TypeError) {
    return `We couldn't reach ${CONTEXT_NOUN[context]}. Please try again.`;
  }
  return context === "search"
    ? "Something went wrong with the candidate search. Please try again."
    : context === "jobs"
      ? "Something went wrong loading jobs. Please try again."
      : "Something went wrong. Please try again.";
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
