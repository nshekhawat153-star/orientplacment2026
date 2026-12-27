/*
  Feature 45: Orion no longer lists accounting jobs. The Orion API still returns them, so every place that lists or opens a
  job drops them with isAccountingJob() (see getJobs / getJob in orion-api.ts).
*/

/**
 * One list of title keywords for accounting work (matched case-insensitively, whole words only).
 * Finance roles stay: Controller, CFO, Financial Analyst, FP&A, Finance Manager, Treasury, Investment are NOT in this list.
 */
export const ACCOUNTING_TITLE_PATTERNS: string[] = [
  "accountants?",
  "accounting",
  "bookkeepers?",
  "bookkeeping",
  "CPAs?",
  "tax",
  "audit",
  "auditors?",
  "accounts payable",
  "accounts receivable",
  "AP\\s*/\\s*AR",
  "A[PR]\\s+(?:specialist|clerk|analyst|coordinator|manager)",
  "payroll",
  "billing\\s+(?:specialist|coordinator)",
];

/**
 * Legal roles that merely carry a tax word ("Tax Attorney", "Tax Associate (Attorney)", "Trusts & Estates Paralegal")
 * stay. "associate" alone does not protect a title: "Tax Associate" and "Audit Associate" are accounting jobs.
 */
const LEGAL_TITLE_RE = /\b(?:attorneys?|lawyers?|counsel|paralegals?)\b/i;

const ACCOUNTING_TITLE_RE = new RegExp(`\\b(?:${ACCOUNTING_TITLE_PATTERNS.join("|")})\\b`, "i");

/** Category words (role_family / practice_area / industry) that name accounting itself. "accounting_finance" is NOT one: that family also holds Controller, CFO and other finance roles. */
const ACCOUNTING_CATEGORY_RE = /^(?:accounting|accountant|bookkeeping|audit|tax_accounting|accounting_audit_tax)$/i;

export function isAccountingTitle(title: string | null | undefined): boolean {
  const t = (title || "").replace(/[_]+/g, " ");
  if (!t.trim()) return false;
  if (LEGAL_TITLE_RE.test(t)) return false;
  return ACCOUNTING_TITLE_RE.test(t);
}

interface JobLike {
  title?: string | null;
  role_family?: string | null;
  practice_area?: string | null;
}

/** True when a job is an accounting job: by its title, or by a category that is plainly "accounting". */
export function isAccountingJob(job: JobLike | null | undefined): boolean {
  if (!job) return false;
  if (isAccountingTitle(job.title)) return true;
  if (LEGAL_TITLE_RE.test(job.title || "")) return false;
  return [job.role_family, job.practice_area].some((c) => !!c && ACCOUNTING_CATEGORY_RE.test(c.trim()));
}
