// Role families per industry, seniority labels, and the title -> family mapping.
import { ROLE_OPTIONS } from "../roleOptions";
import type { Family, Industry, Seniority } from "./types";

export const FAMILIES: Family[] = [
  { id: "associate", industry: "legal", label: "Associate and staff attorneys", blurb: "Associate, staff and trial attorneys by practice area" },
  { id: "senior-attorney", industry: "legal", label: "Senior attorneys and partners", blurb: "Senior attorney, of counsel, partner, lateral partner" },
  { id: "in-house", industry: "legal", label: "In-house and corporate counsel", blurb: "In-house counsel, contracts and compliance counsel" },
  { id: "paralegal", industry: "legal", label: "Paralegals and legal assistants", blurb: "Paralegals and legal assistants" },
  { id: "legal-staff", industry: "legal", label: "Legal secretaries and firm staff", blurb: "Secretaries, billing, docketing, intake, case managers, office managers" },
  { id: "clerk", industry: "legal", label: "Law clerks and new graduates", blurb: "Law clerks, judicial clerks, new graduates" },
  { id: "legal-ops", industry: "legal", label: "Legal operations and litigation support", blurb: "Legal operations, e-discovery, litigation support" },

  { id: "accounting-support", industry: "finance", label: "Accounting support", blurb: "AP, AR, payroll, billing, bookkeepers and clerks" },
  { id: "accountant", industry: "finance", label: "Staff and senior accountants", blurb: "Staff, senior, GL, revenue, cost, fund and property accountants" },
  { id: "controller", industry: "finance", label: "Controllers and accounting managers", blurb: "Accounting manager, assistant controller, controller, accounting director" },
  { id: "tax", industry: "finance", label: "Tax", blurb: "Tax preparers, associates, managers and directors" },
  { id: "audit", industry: "finance", label: "Audit and internal audit", blurb: "Public audit, internal audit and SOX" },
  { id: "fpa", industry: "finance", label: "FP&A, treasury and analysis", blurb: "FP&A, financial, budget, treasury and credit analysts and managers" },
  { id: "compliance-risk", industry: "finance", label: "Compliance and risk", blurb: "Compliance and risk analysts and managers" },
  { id: "finance-leader", industry: "finance", label: "Finance managers and directors", blurb: "Finance manager, finance director, FP&A director" },

  { id: "ceo-coo", industry: "executive", label: "CEO, president and COO", blurb: "CEO, president, COO, chief of staff, general manager" },
  { id: "cfo", industry: "executive", label: "CFO and finance executives", blurb: "CFO, chief accounting officer, VP of finance" },
  { id: "general-counsel", industry: "executive", label: "General counsel and compliance leaders", blurb: "General counsel, chief legal officer, chief compliance officer" },
  { id: "hr-leader", industry: "executive", label: "HR and people leaders", blurb: "CHRO, VP of HR, head of people" },
  { id: "revenue-leader", industry: "executive", label: "Sales and marketing leaders", blurb: "CMO, CRO, VP of sales and marketing" },
  { id: "tech-leader", industry: "executive", label: "Technology leaders", blurb: "CTO, CIO, VP of engineering and product" },
  { id: "law-firm-leader", industry: "executive", label: "Law firm leadership", blurb: "Managing partner, practice group leader, firm administrator" },
  { id: "nonprofit-ed", industry: "executive", label: "Nonprofit leaders", blurb: "Executive director and nonprofit CEO" },
  { id: "director-vp", industry: "executive", label: "Directors and vice presidents", blurb: "Other director and VP roles" },
];

export const FAMILY_BY_ID: Record<string, Family> = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));
export const familiesFor = (industry: Industry) => FAMILIES.filter((f) => f.industry === industry);

export const INDUSTRY_LABEL: Record<Industry, string> = {
  legal: "Legal",
  finance: "Finance and accounting",
  executive: "Executive",
};

export const SENIORITY_LABELS: Record<Industry, Record<Seniority, string>> = {
  legal: { entry: "Junior (1–3 yrs)", mid: "Mid-level (4–7 yrs)", senior: "Senior or partner (8+ yrs)" },
  finance: { entry: "Entry level", mid: "Mid-level", senior: "Manager and above" },
  executive: { entry: "Director", mid: "Vice president", senior: "C-suite" },
};

export const DEFAULT_FAMILY: Record<Industry, string> = { legal: "associate", finance: "accountant", executive: "director-vp" };

// ---------------------------------------------------------------------------
// Explicit title -> family tables (every title in src/data/roleOptions.ts).
// ---------------------------------------------------------------------------
const table = (family: string, titles: string[]): [string, string][] => titles.map((t) => [t, family]);

const LEGAL_TITLES: [string, string][] = [
  ...table("associate", ["Associate Attorney", "Junior Associate", "Mid-level Associate", "Senior Associate", "Litigation Associate", "Corporate Associate", "Staff Attorney", "Trial Attorney", "Contract Attorney", "Document Review Attorney", "Other legal role"]),
  ...table("senior-attorney", ["Of Counsel", "Partner", "Lateral Partner", "Junior Partner", "Equity Partner", "Income Partner", "Managing Attorney", "Senior Attorney", "Supervising Attorney"]),
  ...table("in-house", ["In-house Counsel", "Corporate Counsel", "Compliance Counsel", "Senior Counsel", "Deputy General Counsel", "Assistant General Counsel", "Contracts Manager", "Contracts Administrator"]),
  ...table("paralegal", ["Paralegal", "Senior Paralegal", "Legal Assistant"]),
  ...table("legal-staff", ["Legal Secretary", "Legal Administrative Assistant", "Case Manager", "Intake Specialist", "Intake Coordinator", "Legal Billing Specialist", "Docketing Clerk", "Docketing Specialist", "Legal Administrator", "Law Firm Office Manager", "Records Clerk", "Receptionist (Law Firm)", "Legal Recruiter", "Law Librarian"]),
  ...table("clerk", ["Law Clerk", "Judicial Clerk"]),
  ...table("legal-ops", ["Litigation Support Specialist", "E-Discovery Specialist", "Legal Operations Manager", "Legal Nurse Consultant"]),
];

const FINANCE_TITLES: [string, string][] = [
  ...table("accounting-support", ["Accounts Payable Specialist", "Accounts Payable Manager", "Accounts Payable Clerk", "Accounts Receivable Specialist", "Accounts Receivable Manager", "Accounts Receivable Clerk", "Collections Specialist", "Billing Specialist", "Billing Coordinator", "Payroll Specialist", "Payroll Manager", "Payroll Administrator", "Bookkeeper", "Full-Charge Bookkeeper", "Accounting Clerk", "Accounting Assistant", "Reconciliation Specialist"]),
  ...table("accountant", ["Staff Accountant", "Senior Accountant", "Cost Accountant", "General Ledger Accountant", "Revenue Accountant", "Fixed Asset Accountant", "Forensic Accountant", "Fund Accountant", "Project Accountant", "Consolidations Accountant", "Portfolio Accountant", "Property Accountant", "Nonprofit Accountant", "Governmental Accountant", "Accounting Analyst", "Lease Accountant", "Inventory Accountant", "CPA", "Financial Reporting Analyst", "Other finance or accounting role"]),
  ...table("controller", ["Accounting Manager", "Assistant Controller", "Controller", "Senior Controller", "Accounting Director", "Accounting Supervisor", "Financial Reporting Manager", "Financial Controller", "Senior Accounting Manager", "Accounting Operations Manager"]),
  ...table("tax", ["Tax Accountant", "Tax Senior", "Tax Manager", "Senior Tax Manager", "Tax Director", "Tax Preparer", "Tax Associate"]),
  ...table("audit", ["Audit Associate", "Audit Senior", "Audit Manager", "Senior Audit Manager", "Internal Auditor", "Internal Audit Manager", "SOX Compliance Manager", "Staff Auditor", "Senior Auditor"]),
  ...table("fpa", ["Financial Analyst", "Senior Financial Analyst", "FP&A Analyst", "FP&A Manager", "Budget Analyst", "Treasury Analyst", "Treasury Manager", "Credit Analyst", "Credit Manager", "Business Analyst (Finance)", "Investment Analyst", "Cost Analyst", "Finance Analyst", "Finance Business Partner"]),
  ...table("compliance-risk", ["Compliance Analyst", "Compliance Manager", "Risk Analyst", "Risk Manager"]),
  ...table("finance-leader", ["Finance Manager", "Finance Director", "Senior Finance Manager", "FP&A Director"]),
];

const EXEC_TITLES: [string, string][] = [
  ...table("ceo-coo", ["CEO", "Chief Executive Officer", "President", "COO", "Chief Operating Officer", "Chief of Staff", "Chief Strategy Officer", "Chief Administrative Officer", "General Manager", "Division President", "Country Manager"]),
  ...table("cfo", ["CFO", "Chief Financial Officer", "Chief Accounting Officer", "Chief Risk Officer", "VP of Finance", "VP of Accounting", "Head of Finance", "Director of Finance"]),
  ...table("general-counsel", ["Chief Legal Officer", "General Counsel", "Chief Compliance Officer", "VP of Legal", "Head of Legal", "VP of Compliance", "Head of Compliance", "Director of Legal Operations", "Director of Compliance"]),
  ...table("hr-leader", ["CHRO", "Chief Human Resources Officer", "Chief People Officer", "VP of HR", "VP of Human Resources", "Head of HR", "Head of People", "Head of Talent", "Director of HR"]),
  ...table("revenue-leader", ["CRO", "CMO", "Chief Revenue Officer", "Chief Marketing Officer", "VP of Sales", "VP of Marketing", "VP of Business Development", "VP of Customer Success", "Head of Sales", "Head of Marketing", "Head of Business Development", "Director of Sales", "Director of Marketing", "Director of Business Development"]),
  ...table("tech-leader", ["CTO", "CIO", "Chief Technology Officer", "Chief Information Officer", "VP of Engineering", "VP of Product"]),
  ...table("law-firm-leader", ["Managing Partner", "Practice Group Leader", "Practice Group Manager", "Firm Administrator"]),
  ...table("nonprofit-ed", ["Executive Director"]),
  ...table("director-vp", ["Vice President", "Senior Vice President", "SVP", "EVP", "Executive Vice President", "Managing Director", "VP of Operations", "Head of Operations", "Director of Operations", "Regional Director", "Regional Vice President", "Other leadership role"]),
];

const EXPLICIT: Record<Industry, Map<string, string>> = {
  legal: new Map(LEGAL_TITLES),
  finance: new Map(FINANCE_TITLES),
  executive: new Map(EXEC_TITLES),
};

/** Titles built as "<Practice> Attorney" / "<Practice> Paralegal" in roleOptions.ts. */
const SUFFIX_RULES: [RegExp, string][] = [
  [/ Paralegal$/, "paralegal"],
  [/ Attorney$/, "associate"],
];

/** Free-typed titles that are not in the list. First match wins. */
const KEYWORDS: Record<Industry, [RegExp, string][]> = {
  legal: [
    [/paralegal|legal assistant|legal analyst/i, "paralegal"],
    [/e-?discovery|litigation support|legal ops|operations|legal technolog|nurse consultant/i, "legal-ops"],
    [/in-?house|general counsel|corporate counsel|contracts?|compliance counsel/i, "in-house"],
    [/partner|of counsel|senior attorney|senior counsel|supervising|managing attorney|shareholder|principal/i, "senior-attorney"],
    [/clerk|graduate|intern|law student/i, "clerk"],
    [/secretary|assistant|billing|docket|intake|receptionist|office manager|administrator|case manager|records|coordinator|librarian/i, "legal-staff"],
    [/attorney|lawyer|associate|counsel|esq/i, "associate"],
  ],
  finance: [
    [/controller|accounting (manager|director|supervisor)|financial reporting manager/i, "controller"],
    [/tax/i, "tax"],
    [/audit|sox/i, "audit"],
    [/compliance|risk|aml|kyc/i, "compliance-risk"],
    [/fp&a|fpa|treasur|credit|budget|analyst|financial planning|investment|business partner/i, "fpa"],
    [/finance (manager|director)|director of finance|head of finance|vp finance/i, "finance-leader"],
    [/payable|receivable|payroll|billing|bookkeep|collections|clerk|assistant|reconcil/i, "accounting-support"],
    [/accountant|accounting|cpa|ledger/i, "accountant"],
  ],
  executive: [
    [/counsel|legal|compliance/i, "general-counsel"],
    [/cfo|financ|accounting|treasur/i, "cfo"],
    [/hr\b|human resources|people|talent/i, "hr-leader"],
    [/cto|cio|technolog|engineering|product|information officer|\bit\b/i, "tech-leader"],
    [/sales|marketing|revenue|cmo|cro\b|business development|customer/i, "revenue-leader"],
    [/managing partner|practice group|firm administrator|law firm/i, "law-firm-leader"],
    [/nonprofit|non-profit|executive director/i, "nonprofit-ed"],
    [/ceo|coo|president|chief executive|chief operating|chief of staff|general manager|country manager/i, "ceo-coo"],
  ],
};

export type MapSource = "explicit" | "rule" | "keyword" | "default";

export function mapRole(title: string, industry: Industry): { family: string; source: MapSource } {
  const t = title.trim();
  const hit = EXPLICIT[industry].get(t);
  if (hit) return { family: hit, source: "explicit" };
  if (industry === "legal") {
    for (const [re, fam] of SUFFIX_RULES) if (re.test(t)) return { family: fam, source: "rule" };
  }
  for (const [re, fam] of KEYWORDS[industry]) if (re.test(t)) return { family: fam, source: "keyword" };
  return { family: DEFAULT_FAMILY[industry], source: "default" };
}

export function roleToFamily(title: string, industry: Industry): string {
  return mapRole(title, industry).family;
}

const HINT_TO_INDUSTRY: Record<string, Industry> = {
  Legal: "legal",
  "Finance and accounting": "finance",
  Executive: "executive",
};

/** Test helper. Lists every title in roleOptions.ts that is not mapped by the explicit table or the practice-area rule (must be empty), plus titles whose family belongs to another industry. */
export function unmappedTitles(): { title: string; industry: Industry; why: string }[] {
  const out: { title: string; industry: Industry; why: string }[] = [];
  for (const o of ROLE_OPTIONS) {
    const industry = HINT_TO_INDUSTRY[o.hint ?? ""];
    if (!industry) {
      out.push({ title: o.value, industry: "legal", why: `unknown hint ${o.hint}` });
      continue;
    }
    const m = mapRole(o.value, industry);
    if (m.source === "keyword" || m.source === "default") out.push({ title: o.value, industry, why: `mapped by ${m.source}` });
    if (FAMILY_BY_ID[m.family]?.industry !== industry) out.push({ title: o.value, industry, why: `family ${m.family} is not in ${industry}` });
  }
  return out;
}
