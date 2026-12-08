// Job titles for the free-text intake forms (Post a job). Plain US job titles, grouped by industry.
// Not tied to the `roles` list in ./index.ts, which drives the salary, hiring kit and candidate tools.
import type { SearchSelectOption } from "@/components/SearchSelect";

const PRACTICES = [
  "Litigation", "Civil Litigation", "Commercial Litigation", "Estate Planning", "Probate", "Trusts and Estates",
  "Personal Injury", "Family Law", "Real Estate", "Insurance Defense", "Corporate", "Transactional",
  "Employment", "Labor", "Immigration", "Workers' Compensation", "Intellectual Property", "Patent",
  "Bankruptcy", "Criminal Defense", "Medical Malpractice", "Tax", "Construction", "Mass Tort", "Elder Law",
  "Healthcare", "Environmental", "Securities", "M&A", "Banking and Finance",
];
const PARALEGAL_PRACTICES = [
  "Litigation", "Estate Planning", "Probate", "Personal Injury", "Family Law", "Real Estate", "Insurance Defense",
  "Corporate", "Employment", "Immigration", "Workers' Compensation", "Intellectual Property", "Bankruptcy",
  "Criminal Defense", "Commercial Litigation", "Medical Malpractice", "Mass Tort", "Elder Law",
];

const LEGAL: string[] = [
  ...PRACTICES.map((p) => `${p} Attorney`),
  ...PARALEGAL_PRACTICES.map((p) => `${p} Paralegal`),
  "Associate Attorney", "Junior Associate", "Mid-level Associate", "Senior Associate", "Litigation Associate",
  "Corporate Associate", "Of Counsel", "Partner", "Lateral Partner", "Junior Partner", "Equity Partner",
  "Income Partner", "Staff Attorney", "Trial Attorney", "Managing Attorney", "Senior Attorney", "Supervising Attorney",
  "In-house Counsel", "Corporate Counsel", "Compliance Counsel", "Senior Counsel", "Deputy General Counsel",
  "Assistant General Counsel", "Contracts Manager", "Contracts Administrator", "Contract Attorney",
  "Paralegal", "Senior Paralegal", "Legal Assistant", "Legal Secretary", "Legal Administrative Assistant",
  "Case Manager", "Intake Specialist", "Intake Coordinator", "Legal Billing Specialist", "Docketing Clerk",
  "Docketing Specialist", "Law Clerk", "Judicial Clerk", "Legal Administrator", "Law Firm Office Manager",
  "Litigation Support Specialist", "E-Discovery Specialist", "Records Clerk", "Receptionist (Law Firm)",
  "Legal Operations Manager", "Legal Recruiter", "Legal Nurse Consultant", "Law Librarian", "Document Review Attorney",
];

const FINANCE: string[] = [
  "Staff Accountant", "Senior Accountant", "Accounting Manager", "Assistant Controller", "Controller",
  "Senior Controller", "Accounting Director", "Cost Accountant", "General Ledger Accountant", "Revenue Accountant",
  "Fixed Asset Accountant", "Tax Accountant", "Tax Senior", "Tax Manager", "Senior Tax Manager", "Tax Director",
  "Tax Preparer", "Tax Associate", "Audit Associate", "Audit Senior", "Audit Manager", "Senior Audit Manager",
  "Internal Auditor", "Internal Audit Manager", "SOX Compliance Manager", "Financial Analyst",
  "Senior Financial Analyst", "FP&A Analyst", "FP&A Manager", "FP&A Director", "Finance Manager",
  "Finance Director", "Senior Finance Manager", "Treasury Analyst", "Treasury Manager", "Credit Analyst",
  "Credit Manager", "Accounts Payable Specialist", "Accounts Payable Manager", "Accounts Payable Clerk",
  "Accounts Receivable Specialist", "Accounts Receivable Manager", "Accounts Receivable Clerk",
  "Collections Specialist", "Billing Specialist", "Billing Coordinator", "Payroll Specialist", "Payroll Manager",
  "Payroll Administrator", "Bookkeeper", "Full-Charge Bookkeeper", "CPA", "Forensic Accountant", "Fund Accountant",
  "Project Accountant", "Consolidations Accountant", "Budget Analyst", "Accounting Clerk", "Accounting Assistant", "Accounting Supervisor", "Financial Reporting Manager",
  "Financial Reporting Analyst", "Financial Controller", "Business Analyst (Finance)", "Investment Analyst",
  "Portfolio Accountant", "Staff Auditor", "Senior Auditor", "Compliance Analyst", "Compliance Manager",
  "Risk Analyst", "Risk Manager", "Cost Analyst", "Property Accountant", "Nonprofit Accountant", "Governmental Accountant",
  "Accounting Analyst", "Finance Analyst", "Senior Accounting Manager", "Finance Business Partner",
  "Lease Accountant", "Inventory Accountant", "Reconciliation Specialist", "Accounting Operations Manager",
];

const EXECUTIVE: string[] = [
  "CEO", "President", "COO", "CFO", "CRO", "CMO", "CTO", "CIO", "CHRO", "Chief Legal Officer", "General Counsel",
  "Chief Compliance Officer", "Chief Financial Officer", "Chief Operating Officer", "Chief Executive Officer",
  "Chief Revenue Officer", "Chief Marketing Officer", "Chief Technology Officer", "Chief Information Officer",
  "Chief Human Resources Officer", "Chief Strategy Officer", "Chief Risk Officer", "Chief Accounting Officer",
  "Chief People Officer", "Chief Administrative Officer", "Chief of Staff",
  "Executive Director", "Managing Director", "Managing Partner", "Practice Group Leader", "Practice Group Manager",
  "VP of Operations", "VP of Sales", "VP of Finance", "VP of Marketing", "VP of HR", "VP of Human Resources",
  "VP of Business Development", "VP of Legal", "VP of Engineering", "VP of Product", "VP of Customer Success",
  "VP of Accounting", "VP of Compliance", "Vice President", "Senior Vice President", "SVP", "EVP",
  "Executive Vice President", "Head of Finance", "Head of Legal", "Head of Operations", "Head of Sales",
  "Head of Marketing", "Head of HR", "Head of People", "Head of Business Development", "Head of Compliance",
  "Head of Talent", "Director of Operations", "Director of Finance", "Director of HR", "Director of Sales",
  "Director of Marketing", "Director of Business Development", "Director of Legal Operations",
  "Director of Compliance", "Regional Director", "Regional Vice President", "General Manager", "Division President",
  "Country Manager", "Firm Administrator",
];

const CATCH_ALLS: Record<string, string> = {
  Legal: "Other legal role",
  "Finance and accounting": "Other finance or accounting role",
  Executive: "Other leadership role",
};

function group(hint: string, titles: string[]): SearchSelectOption[] {
  const sorted = [...new Set(titles)].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  return [...sorted, CATCH_ALLS[hint]].map((t) => ({ value: t, label: t, hint }));
}

/** Legal, then Finance and accounting, then Executive. A title that fits two groups appears once, under the more specific one. */
export const ROLE_OPTIONS: SearchSelectOption[] = [
  ...group("Legal", LEGAL),
  ...group("Finance and accounting", FINANCE),
  ...group("Executive", EXECUTIVE),
];
