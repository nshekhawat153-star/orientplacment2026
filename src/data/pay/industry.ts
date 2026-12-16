// Industry source rows. Only figures re-read on the publisher's own page or file on 2026-12-16.
//   Robert Half 2027 Salary Guide: rows come from robertHalf.ts (generated from Robert Half's own pages by dev/pull-robert-half.py).
//   ACC / Empsight 2025, NALP 2025, AICPA MAP 2025 (via Journal of Accountancy), Chief Executive Group 2023-24: typed below
//   from the publisher's PDF or page (page numbers recorded) and checked by dev/data-check.ts against dev/raw/source-extracts.
// Left out because they could not be verified on the publisher's page: IMA salary survey, AFP title-level pay, NALA dollar
// figures, BDO ratios, Candid nonprofit medians, ALA 2018 excerpt, Robert Half 2026 snippets, Equilar/AP.
import type { Industry } from "../hiring/types";
import type { IndustryRow } from "./types";
import { RH_FINANCE, RH_LEGAL } from "./robertHalf";

const READ = "2026-12-16";
const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const RH_FRAMING = "Starting compensation, reported in 3 levels: low, mid and high. National figures.";
const RH_REPORT = "Salary Guide";
const RH_EDITION = "2027 Salary Guide";

function rhRows(kind: "finance" | "legal", titles: string[]): IndustryRow[] {
  const src = kind === "finance" ? RH_FINANCE : RH_LEGAL;
  const industry: Industry = kind === "finance" ? "finance" : "legal";
  return titles.map((t) => {
    const r = src.find((x) => x.title === t);
    if (!r) throw new Error(`Robert Half title not found on the ${kind} page: ${t}`);
    const industries: Industry[] = ["Chief Financial Officer", "Chief Legal Officer", "General Counsel", "Chief Compliance Officer"].includes(t) ? ["executive", industry] : [industry];
    return {
      id: `rh-${kind === "finance" ? "fin" : "leg"}-${slug(t)}`,
      publisher: "Robert Half", report: RH_REPORT, edition: RH_EDITION, title: r.title, industries,
      framing: RH_FRAMING, columns: ["Low", "Mid", "High"], values: [r.low, r.mid, r.high], style: "full",
      url: r.url, evidence: "VERIFIED", read: READ,
    };
  });
}

export const RH_FINANCE_TITLES = [
  "Entry-Level Accountant", "Staff Accountant", "Senior Accountant", "Revenue Accountant", "Cost Accountant", "Property Accountant", "Fund Accountant", "Forensic Accountant", "Financial Reporting Accountant",
  "Accounting Specialist", "Bookkeeper", "Full Charge Bookkeeper", "Accounts Payable Clerk", "Accounts Payable Specialist", "Accounts Payable Manager", "Accounts Receivable Clerk", "Accounts Receivable Specialist", "Accounts Receivable Manager",
  "Payroll Specialist", "Payroll Administrator", "Payroll Manager", "Billing Specialist", "Billing Manager",
  "Accounting Manager", "Assistant Controller", "Corporate Controller", "Divisional Controller", "Accounting Director", "Financial Reporting Manager",
  "Tax Preparer", "Tax Accountant", "Senior Tax Accountant", "Tax Manager", "Tax Director",
  "Internal Auditor", "Senior Internal Auditor", "Internal Audit Manager", "Internal Audit Director", "SOX Auditor", "SOX Manager", "Audit/Assurance Associate", "Senior Audit/Assurance Associate", "Audit/Assurance Manager",
  "Financial Analyst", "Senior Financial Analyst", "FP&A Manager", "FP&A Director", "Treasury Analyst", "Treasury Manager", "Credit Analyst", "Senior Credit Analyst",
  "Compliance Officer", "Compliance Manager", "Compliance Director", "Credit Risk Analyst", "Operational Risk Analyst", "Chief Compliance Officer",
  "Chief Financial Officer",
];
export const RH_LEGAL_TITLES = [
  "First-Year Attorney", "Attorney, 2-3 Years' Experience", "Attorney, 4-9 Years' Experience", "Attorney, 10+ Years' Experience",
  "In-House Counsel, 0-3 Years' Experience", "In-House Counsel, 4-9 Years' Experience", "In-House Counsel/Associate General Counsel, 10+ Years' Experience", "General Counsel", "Chief Legal Officer", "Business and Ethics Attorney",
  "Entry-Level Paralegal", "Paralegal", "Senior Paralegal", "Paralegal Manager", "Legal Assistant", "Senior Legal Assistant",
  "Entry-Level Legal Secretary", "Legal Secretary", "Senior Legal Secretary", "Legal Billing Specialist", "Administrative Assistant – Legal", "Records Specialist", "Legal Receptionist", "Office Manager – Legal", "Director of Legal Administration",
  "Legal Operations Specialist", "Legal Operations Manager", "Legal Operations Director", "Litigation and eDiscovery Specialist",
];

// ---------------------------------------------------------------- ACC / Empsight 2025 (executive summary PDF, page 9)
const ACC_URL = "https://www.acc.com/sites/default/files/resources/upload/ACC-2025-Law-Department-Compensation-Survey-Executive-Summary.pdf";
const ACC_FRAMING = "Medians and 90th percentiles of in-house legal department pay, all company sizes, data effective March 1, 2025. Base salary and total cash (base plus short-term incentive) are separate columns. A 90th percentile is shown only when the survey has at least 10 respondents.";
const K = (n: number | null) => (n === null ? null : n * 1000);
const acc = (title: string, base: number, base90: number | null, cash: number, cash90: number | null, industries: Industry[] = ["legal", "executive"]): IndustryRow => ({
  id: `acc-${slug(title)}`, publisher: "Association of Corporate Counsel (ACC) with Empsight International", report: "Law Department Compensation Survey, Executive Summary",
  edition: "2025 (1,632 respondents)", title, industries, framing: ACC_FRAMING,
  columns: ["Median base", "90th percentile base", "Median total cash", "90th percentile total cash"], values: [K(base), K(base90), K(cash), K(cash90)], style: "k",
  url: ACC_URL, where: "page 9, table \"Base salary and short-term incentives\"", evidence: "VERIFIED", read: READ,
});
const ACC_ROWS: IndustryRow[] = [
  acc("General Counsel - Single Lawyer", 234, 340, 255, 400),
  acc("General Counsel/Chief Legal Officer", 330, 506, 410, 764),
  acc("General Counsel - Division/Subsidiary", 279, 358, 341, 505),
  acc("Deputy General Counsel", 280, 371, 368, 514),
  acc("Associate General Counsel", 245, 340, 294, 450),
  acc("Managing Attorney", 239, 307, 283, 389),
  acc("Expert Attorney", 227, 285, 260, 358),
  acc("Senior Attorney", 201, 260, 228, 319),
  acc("Attorney", 148, 204, 160, 230),
  acc("Vice President, Legal Operations", 246, null, 285, null),
  acc("Director, Legal Operations", 178, 263, 212, 313),
  acc("Manager, Legal Operations", 150, 168, 162, 183),
  acc("Analyst, Legal Operations", 88, 123, 95, 137),
  acc("Corporate Secretary (Not GC)", 266, 317, 311, 384),
];

// ---------------------------------------------------------------- NALP 2025 (press release PDF, pages 1-2)
const NALP_URL = "https://www.nalp.org/uploads/PressReleases/NALP_USAssocSalarySurvey_May2025.pdf";
const nalp = (id: string, title: string, framing: string, value: number, where: string, note?: string): IndustryRow => ({
  id: `nalp-${id}`, publisher: "NALP", report: "U.S. Associate Salary Survey (press release, May 28, 2025)", edition: "2025 (437 respondent offices, data as of January 1, 2025)",
  title, industries: ["legal"], framing, columns: ["Figure"], values: [value], style: "full", url: NALP_URL, where, evidence: "VERIFIED", read: READ,
  note: note ?? "Skews to large firms: 87 percent of respondents were firms with more than 250 lawyers. NALP cautions against comparing years because the respondent pool changes.",
});
const NALP_ROWS: IndustryRow[] = [
  nalp("first-year-median", "First-year associates, all participating offices", "Median first-year base salary", 200000, "page 1 and page 2"),
  nalp("first-year-700-plus", "First-year associates, firms with more than 700 lawyers", "Median first-year base salary", 215000, "page 1 and page 2"),
  nalp("first-year-mode", "First-year associates, most frequently reported salary", "Most frequently reported (modal) first-year base salary; not a median", 225000, "page 1 and page 2"),
  nalp("first-year-ip", "First-year intellectual property associates", "Median first-year base salary", 225000, "page 2"),
  nalp("first-year-west", "First-year associates, West, outside the 19 major markets", "Median first-year base salary, highest outside the major markets", 181900, "page 2"),
  nalp("first-year-northeast", "First-year associates, Northeast, outside the 19 major markets", "Median first-year base salary", 170000, "page 2"),
  nalp("first-year-south-midwest", "First-year associates, South and Midwest, outside the 19 major markets", "Median first-year base salary", 160000, "page 2"),
];

// ---------------------------------------------------------------- AICPA 2025 MAP survey (Journal of Accountancy)
const JOFA_URL = "https://www.journalofaccountancy.com/news/2025/sep/map-survey-finds-big-jumps-in-cpa-firm-starting-pay/";
const aicpa = (id: string, title: string, value: number): IndustryRow => ({
  id: `aicpa-${id}`, publisher: "AICPA (2025 National Management of an Accounting Practice Survey, reported in the Journal of Accountancy)", report: "National MAP Survey",
  edition: "2025 survey, fiscal year 2024 data, 1,073 firms", title, industries: ["finance"],
  framing: "Median starting pay for new hires at CPA firms. Public accounting only.", columns: ["Median starting pay"], values: [value], style: "full",
  url: JOFA_URL, where: "Journal of Accountancy news article, September 2025", evidence: "VERIFIED", read: READ,
});
const AICPA_ROWS: IndustryRow[] = [
  aicpa("bachelors", "New hire with a bachelor's degree, CPA firm", 60834),
  aicpa("masters", "New hire with a master's degree, CPA firm", 67750),
];

// ---------------------------------------------------------------- Chief Executive Group 2023-24 (Vol. 1 PDF)
const CEG_URL = "https://chiefexecutive.net/wp-content/uploads/2023/10/Vol-1-CEO-and-Senior-Executive-Compensation-Report-2023-2024.pdf";
const CEG_BASE = { publisher: "Chief Executive Group", report: "CEO and Senior Executive Compensation in Private Companies 2023-24, Volume 1", edition: "Survey of 1,634 U.S. companies, April-July 2023; pay for fiscal year 2022", url: CEG_URL, evidence: "VERIFIED" as const, read: READ };
const CEG_NOTE = "Fiscal year 2022 pay, published in 2023. Private companies only.";
const ceo = (id: string, title: string, framing: string, columns: string[], values: number[], where: string): IndustryRow => ({
  ...CEG_BASE, id: `ceg-${id}`, title, industries: ["executive"], framing, columns, values, style: "full", where, note: CEG_NOTE,
});
const REVENUE_BANDS: [string, string, number, number][] = [
  ["under-2m", "under $2 million", 150000, 168600], ["2-4-9m", "$2 to $4.9 million", 204125, 231575], ["5-9-9m", "$5 to $9.9 million", 227000, 281652],
  ["10-24-9m", "$10 to $24.9 million", 250000, 326991], ["25-49-9m", "$25 to $49.9 million", 281000, 376000], ["50-99-9m", "$50 to $99.9 million", 325000, 460000],
  ["100-249-9m", "$100 to $249.9 million", 400000, 633900], ["250-499-9m", "$250 to $499.9 million", 451723, 800023], ["500-999-9m", "$500 to $999.9 million", 534843, 1158702],
  ["1-9-9b", "$1 to $9.9 billion", 867725, 1952725], ["over-10b", "over $10 billion", 1400000, 4670090],
];
const SENIOR: [string, string, number, number][] = [
  ["president", "President", 250000, 345616], ["coo", "COO", 210000, 280616], ["cfo", "CFO", 201491, 266107], ["cmo", "CMO", 174000, 229616], ["cio", "CIO", 169775, 215391], ["chro", "CHRO", 145000, 185616],
];
const CEG_ROWS: IndustryRow[] = [
  ceo("ceo-base-all", "CEO base salary, all private companies", "Percentiles of 2022 base salary only (10th, 25th, median, 75th, 90th)", ["10th percentile", "25th percentile", "Median", "75th percentile", "90th percentile"], [150000, 220000, 300000, 400000, 568530], "page 8"),
  ceo("ceo-total-all", "CEO total compensation, all private companies", "Percentiles of 2022 total compensation: base, bonus, benefits, perks and equity together", ["10th percentile", "25th percentile", "Median", "75th percentile", "90th percentile"], [156000, 243625, 412850, 1111209, 3878530], "page 8"),
  ...REVENUE_BANDS.map(([id, label, base, total]) => ceo(`ceo-rev-${id}`, `CEO, company revenue ${label}`, "Median 2022 base salary and median 2022 total compensation (base, bonus, benefits, perks and equity together) for companies in this revenue band", ["Median base salary", "Median total compensation"], [base, total], "page 12")),
  ...SENIOR.map(([id, label, base, total]) => ceo(`senior-${id}`, `${label}, all private companies`, "Median 2022 base salary and median 2022 total compensation (base, bonus, benefits, perks and equity together)", ["Median base salary", "Median total compensation"], [base, total], "page 32")),
];

export const INDUSTRY_ROWS: IndustryRow[] = [
  ...rhRows("finance", RH_FINANCE_TITLES),
  ...rhRows("legal", RH_LEGAL_TITLES),
  ...ACC_ROWS, ...NALP_ROWS, ...AICPA_ROWS, ...CEG_ROWS,
];
export const INDUSTRY_ROW_BY_ID: Record<string, IndustryRow> = Object.fromEntries(INDUSTRY_ROWS.map((r) => [r.id, r]));
export const rhId = (kind: "finance" | "legal", title: string) => `rh-${kind === "finance" ? "fin" : "leg"}-${slug(title)}`;
export const SOURCE_NOTES_NOT_USED = [
  "IMA salary survey: the report could not be opened on imanet.org or imaglobal.org.",
  "AFP compensation survey: title-level pay is paid content; the free press release has no dollar figures by title.",
  "NALA compensation report: the free summary has no dollar compensation figure.",
  "BDO private company executive pay: ratios only, no dollar medians.",
  "Candid nonprofit compensation: the free sample covers two small budget bands only.",
  "ALA compensation survey: the free excerpt is from 2018.",
  "Equilar and AP public-company CEO pay: read in search results only, and a poor match for small and mid-size employers.",
];
