// All visible page copy for the six salary-guide and hiring-kit industry pages (feature .loop/28-salary-kit-pages; the two hub pages were removed in feature 29):
//   /salaries/legal, /salaries/accounting-finance, /salaries/executive,
//   /hiring-kit/legal, /hiring-kit/accounting-finance, /hiring-kit/executive.
// Pages import copy from here only; tables, kit outlines and figures come from src/data/pay/* and src/data/kits/*.
// Figures in copy are tokens, never typed numbers: {{ind:ROW_ID:Column}} (industry row) and {{bls:SOC:stat}} (BLS national),
// resolved by fillTokens() so every number in a sentence traces to a verified row.
// Voice: docs/voice-and-terms-guide.md and .claude/skills/orion-website-content/SKILL.md. No "free", no fee numbers, no phone numbers.
import { BLS_NATIONAL } from "./bls";
import type { BlsRow } from "./bls";
import { INDUSTRY_ROW_BY_ID, rhId } from "./industry";
import { fmtBls, fmtIndustry } from "./index";
import type { Industry } from "../hiring/types";

export { CLOSING } from "../hiring/guides";
export const SITE_URL = "https://www.orionplacement.com";
export const DATA_READ_DATE = "December 16, 2026";

export type Faq = { q: string; a: string };
export type Meta = { title: string; description: string; path: string };
export type Card = { title: string; line: string; href: string; photoBrief: string };
export type Slug = "legal" | "accounting-finance" | "executive";
export const GUIDE_SLUG: Record<Industry, Slug> = { legal: "legal", finance: "accounting-finance", executive: "executive" };

const L = (t: string) => rhId("legal", t);
const F = (t: string) => rhId("finance", t);

// ---------------------------------------------------------------------------
// Token filler
// ---------------------------------------------------------------------------
export function fillTokens(text: string): string {
  return text
    .replace(/\{\{ind:([^:}]+):([^}]+)\}\}/g, (_m, id: string, col: string) => {
      const row = INDUSTRY_ROW_BY_ID[id];
      if (!row) throw new Error(`Unknown industry row in copy: ${id}`);
      const i = row.columns.indexOf(col);
      if (i < 0) throw new Error(`Unknown column ${col} for ${id}`);
      return fmtIndustry(row, i);
    })
    .replace(/\{\{bls:([^:}]+):([^}]+)\}\}/g, (_m, soc: string, stat: string) => {
      const row: BlsRow | undefined = BLS_NATIONAL[soc];
      if (!row) throw new Error(`Unknown SOC in copy: ${soc}`);
      const v = fmtBls((row as unknown as Record<string, never>)[stat]);
      if (!v) throw new Error(`BLS does not publish ${stat} for ${soc}`);
      return v;
    });
}

/** A figure shown in a short-answer list, always resolved from data. rowId is an industry row id, or "bls:SOC:stat" for a BLS national figure. */
export type FigureRef = { label: string; rowId: string; column: string; lead?: string };

// ---------------------------------------------------------------------------
// Family copy: one short intro per family for the salary guides and for the kit guides.
// ---------------------------------------------------------------------------
export const FAMILY_COPY: Record<string, { label: string; term: string; kitIntro: string }> = {
  associate: { label: "Associate and staff attorneys", term: "associate attorney job description", kitIntro: "An associate role is built around the practice area. Add yours and the kind of clients you serve." },
  "senior-attorney": { label: "Senior attorneys and partners", term: "senior attorney job description", kitIntro: "A senior role is about leading matters and people. Say so plainly in the outline." },
  "in-house": { label: "In-house and corporate counsel", term: "in-house counsel job description", kitIntro: "In-house counsel works with business teams all day. Name the teams and the main contracts." },
  paralegal: { label: "Paralegals and legal assistants", term: "paralegal job description", kitIntro: "A clear paralegal job description saves everyone time. Name the practice area and the tools." },
  "legal-staff": { label: "Legal secretaries and firm staff", term: "legal secretary job description", kitIntro: "Office roles vary a lot from firm to firm. List the tasks the role really covers." },
  clerk: { label: "Law clerks and new graduates", term: "law clerk job description", kitIntro: "A clerk role is a place to learn. Say who will teach and what they will work on." },
  "legal-ops": { label: "Legal operations and litigation support", term: "legal operations job description", kitIntro: "Legal operations roles are new at many firms. Describe the systems and the vendors involved." },
  "accounting-support": { label: "Accounting support", term: "bookkeeper job description", kitIntro: "AP, AR, payroll and bookkeeping roles share a base of accuracy. Name the systems you use." },
  accountant: { label: "Staff and senior accountants", term: "accountant job description", kitIntro: "A staff or senior accountant outline starts with the close. Say how big the team is." },
  controller: { label: "Controllers and accounting managers", term: "controller job description", kitIntro: "A controller job description should say who the role reports to and what the team owns." },
  tax: { label: "Tax", term: "tax manager job description", kitIntro: "Say whether the work is in a firm or inside a company, and which returns are involved." },
  audit: { label: "Audit and internal audit", term: "internal auditor job description", kitIntro: "Say whether the role is public audit, internal audit or SOX, since the work differs." },
  fpa: { label: "FP&A, treasury and analysis", term: "financial analyst job description", kitIntro: "An analyst outline works best when it names the models, tools and leaders the role supports." },
  "compliance-risk": { label: "Compliance and risk", term: "compliance manager job description", kitIntro: "Name the regulations that matter to you so candidates can see the fit." },
  "finance-leader": { label: "Finance managers and directors", term: "finance director job description", kitIntro: "A finance leader outline should say who the role advises and how big the team is." },
  "ceo-coo": { label: "CEO, president and COO", term: "CEO job description", kitIntro: "A CEO or COO outline should name the company's stage and the main challenge ahead." },
  cfo: { label: "CFO and finance executives", term: "CFO job description", kitIntro: "A CFO job description should say what the company is raising, reporting or fixing." },
  "general-counsel": { label: "General counsel and compliance leaders", term: "general counsel job description", kitIntro: "Describe the department's size and the disputes and regulations it handles." },
  "hr-leader": { label: "HR and people leaders", term: "HR director job description", kitIntro: "Say what the people team owns now and what you want it to build." },
  "revenue-leader": { label: "Sales and marketing leaders", term: "VP of sales job description", kitIntro: "Name the revenue goal and the size of the sales and marketing teams." },
  "tech-leader": { label: "Technology leaders", term: "CTO job description", kitIntro: "Say what the company builds or runs, and how security and delivery are split." },
  "law-firm-leader": { label: "Law firm leadership", term: "law firm administrator job description", kitIntro: "A managing partner and an administrator do different jobs. Say which one you need." },
  "nonprofit-ed": { label: "Nonprofit leaders", term: "executive director job description", kitIntro: "An executive director outline should name the mission, the board and the funding mix." },
  "director-vp": { label: "Directors and vice presidents", term: "VP job description", kitIntro: "Pick the function-specific kit if one fits. This one is a starting point for any department." },
};

export { FORM_COPY, RESULT_COPY } from "./formCopy";

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------
export type SalaryGuide = {
  industry: Industry;
  meta: Meta;
  hero: { h1: string; lead: string; ticks: string[]; photoBrief: string };
  shortAnswer: { heading: string; intro: string; picks: FigureRef[] };
  families: string[];
  metro?: { heading: string; intro: string; tables: { soc: string; label: string }[] };
  /** A subtle one-line note shown in small gray text under that family's tables. */
  note?: { family: string; text: string };
  moves: { heading: string; items: { title: string; text: string }[] };
  faq: Faq[];
};

export const SALARY_LEGAL: SalaryGuide = {
  industry: "legal",
  meta: {
    title: "Legal Salary Guide: Paralegal to General Counsel | Orion",
    description: "Paralegal, legal assistant, associate attorney and general counsel pay by level and city, from BLS data, NALP, ACC and Robert Half.",
    path: "/salaries/legal",
  },
  hero: {
    h1: "Legal salary guide: paralegal, attorney and general counsel pay",
    lead: "A fair offer wins people you'd like to hire. Tell us the role and city and see what each source publishes.",
    ticks: ["BLS, NALP, ACC and Robert Half", "Every figure shows its source", "Full report by email"],
    photoBrief: "Law library shelves or courthouse columns in warm light, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Pay varies by role, level and city. These three figures are a good place to start.",
    picks: [
      { label: "Paralegals and legal assistants, median pay (BLS)", rowId: "bls:23-2011:median", column: "median" },
      { label: "Lawyers, median pay (BLS)", rowId: "bls:23-1011:median", column: "median" },
      { label: "First-year associate, median base salary (NALP)", rowId: "nalp-first-year-median", column: "Figure" },
    ],
  },
  families: ["associate", "senior-attorney", "in-house", "paralegal", "legal-staff", "clerk", "legal-ops"],
  metro: {
    heading: "Legal pay *by city*",
    intro: "Median pay in the largest metro areas, with the national figure at the bottom.",
    tables: [{ soc: "23-2011", label: "Paralegals and legal assistants" }, { soc: "23-1011", label: "Lawyers" }],
  },
  note: { family: "associate", text: "NALP's figures lean toward large firms. Smaller firms often pay differently." },
  moves: {
    heading: "What moves *legal pay*",
    items: [
      { title: "Practice area", text: "How specialized the work is." },
      { title: "Firm size", text: "Whether the role is billable." },
      { title: "Experience", text: "Years in practice, and bar admission in the state." },
      { title: "Location", text: "The city, and whether the role can be remote." },
    ],
  },
  faq: [
    { q: "How much does a paralegal make?", a: "BLS reports a median annual wage of {{bls:23-2011:median}} for paralegals and legal assistants. Robert Half's 2027 guide shows mid-level starting compensation of {{ind:" + L("Paralegal") + ":Mid}} for a paralegal." },
    { q: "Who gets paid more, a legal assistant or a paralegal?", a: "In Robert Half's 2027 guide, mid-level starting compensation is {{ind:" + L("Paralegal") + ":Mid}} for a paralegal and {{ind:" + L("Legal Assistant") + ":Mid}} for a legal assistant." },
    { q: "What does a first-year associate make?", a: "NALP's 2025 survey reports a median first-year base salary of {{ind:nalp-first-year-median:Figure}} across participating offices, and {{ind:nalp-first-year-700-plus:Figure}} at firms with more than 700 lawyers. Smaller firms often differ." },
    { q: "What does general counsel pay?", a: "ACC's 2025 survey reports a median base salary of {{ind:acc-general-counsel-chief-legal-officer:Median base}} for a general counsel or chief legal officer. Company size changes it a great deal." },
    { q: "Does pay differ by city?", a: "Yes. The city tables above show median pay for large metro areas." },
  ],
};

export const SALARY_ACCT: SalaryGuide = {
  industry: "finance",
  meta: {
    title: "Accounting Salary Guide: Controller to CFO Pay | Orion",
    description: "Accountant, controller, tax, audit, FP&A and CFO pay by level and metro, with each figure traced to BLS, Robert Half or the AICPA. Full report by email.",
    path: "/salaries/accounting-finance",
  },
  hero: {
    h1: "Accounting salary guide: pay from bookkeeper to CFO",
    lead: "Finance roles cover a wide range, and so does their pay. Tell us the role and city and see what each source publishes.",
    ticks: ["BLS, Robert Half and AICPA", "Every figure shows its source", "Full report by email"],
    photoBrief: "Ledger, calculator and a laptop on a tidy desk, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Pay varies by role, level and city. These three figures are a good place to start.",
    picks: [
      { label: "Accountants and auditors, median pay (BLS)", rowId: "bls:13-2011:median", column: "median" },
      { label: "Senior accountant, mid-level starting compensation (Robert Half)", rowId: F("Senior Accountant"), column: "Mid" },
      { label: "Corporate controller, mid-level starting compensation (Robert Half)", rowId: F("Corporate Controller"), column: "Mid" },
    ],
  },
  families: ["accounting-support", "accountant", "controller", "tax", "audit", "fpa", "compliance-risk", "finance-leader"],
  metro: {
    heading: "Accounting and finance pay *by city*",
    intro: "Median pay in the largest metro areas, with the national figure at the bottom.",
    tables: [{ soc: "13-2011", label: "Accountants and auditors" }, { soc: "11-3031", label: "Financial managers" }],
  },
  moves: {
    heading: "What moves *accounting pay*",
    items: [
      { title: "Credentials", text: "A CPA license, and the systems someone knows." },
      { title: "Company", text: "Size, industry and how complex the books are." },
      { title: "Level", text: "From staff to manager to director." },
      { title: "Location", text: "The city, and whether the role can be remote." },
    ],
  },
  faq: [
    { q: "How much does an accountant make?", a: "BLS reports a median annual wage of {{bls:13-2011:median}} for accountants and auditors. Robert Half's 2027 guide shows mid-level starting compensation of {{ind:" + F("Staff Accountant") + ":Mid}} for a staff accountant." },
    { q: "Is a controller paid more than an accountant?", a: "Usually, because the role leads the team. Robert Half's 2027 guide shows mid-level starting compensation of {{ind:" + F("Corporate Controller") + ":Mid}} for a corporate controller and {{ind:" + F("Senior Accountant") + ":Mid}} for a senior accountant." },
    { q: "Do you need a CPA to be a controller?", a: "Many employers prefer one, but it's their choice. CPAs are licensed by state boards of accountancy, and the rules differ by state." },
    { q: "How much does a CFO make?", a: "Robert Half's 2027 guide shows mid-level starting compensation of {{ind:" + F("Chief Financial Officer") + ":Mid}}. See the executive guide for a private-company survey as well." },
    { q: "What do new accounting graduates earn at CPA firms?", a: "The AICPA's 2025 MAP survey, reported in the Journal of Accountancy, found median starting pay of {{ind:aicpa-bachelors:Median starting pay}} with a bachelor's degree and {{ind:aicpa-masters:Median starting pay}} with a master's, at CPA firms." },
    { q: "Does pay differ by city?", a: "Yes. The city tables above show median pay for large metro areas." },
  ],
};

export const SALARY_EXEC: SalaryGuide = {
  industry: "executive",
  meta: {
    title: "Executive Salary Guide: CEO, CFO and VP Pay | Orion",
    description: "CEO, COO, CFO, general counsel and HR leader pay by role and company size, with base and total pay kept separate and every source named.",
    path: "/salaries/executive",
  },
  hero: {
    h1: "Executive salary guide: CEO, COO, CFO and VP pay",
    lead: "Executive pay depends on company size more than anything else. Tell us the role and see what each source publishes.",
    ticks: ["BLS, ACC, Robert Half and CEG", "Base and total pay kept apart", "Full report by email"],
    photoBrief: "City skyline at dusk or an empty conference table, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "There is no single executive salary. These three figures are a place to start.",
    picks: [
      { label: "CEO base salary, median, private companies (Chief Executive Group, 2022)", rowId: "ceg-ceo-base-all", column: "Median" },
      { label: "CFO base salary, median, private companies (Chief Executive Group, 2022)", rowId: "ceg-senior-cfo", column: "Median base salary" },
      { label: "General counsel or chief legal officer, median base salary (ACC)", rowId: "acc-general-counsel-chief-legal-officer", column: "Median base" },
    ],
  },
  families: ["ceo-coo", "cfo", "general-counsel", "hr-leader", "revenue-leader", "tech-leader", "law-firm-leader", "nonprofit-ed", "director-vp"],
  metro: {
    heading: "CEO pay *by city*",
    intro: "Median pay in the largest metro areas, with the national figure at the bottom.",
    tables: [{ soc: "11-1011", label: "Chief executives" }],
  },
  note: { family: "ceo-coo", text: "Executive pay varies a great deal with company revenue." },
  moves: {
    heading: "What moves *executive pay*",
    items: [
      { title: "Company size", text: "Revenue and headcount." },
      { title: "The package", text: "How much is base pay, bonus and equity." },
      { title: "Ownership", text: "Private, public or nonprofit." },
      { title: "Location", text: "The city, and whether the role can be remote." },
    ],
  },
  faq: [
    { q: "Who gets paid more, a CEO or a CFO?", a: "At private companies in 2022, the Chief Executive Group reports a median CEO base salary of {{ind:ceg-ceo-base-all:Median}} and a median CFO base salary of {{ind:ceg-senior-cfo:Median base salary}}. Company size changes both." },
    { q: "How much does a CFO make?", a: "Robert Half's 2027 guide shows mid-level starting compensation of {{ind:" + F("Chief Financial Officer") + ":Mid}}. The Chief Executive Group reports a median base salary of {{ind:ceg-senior-cfo:Median base salary}} at private companies for 2022." },
    { q: "What does a CEO make at a mid-size company?", a: "It depends on revenue. For companies with $50 to $99.9 million in revenue, the Chief Executive Group reports a median CEO base salary of {{ind:ceg-ceo-rev-50-99-9m:Median base salary}} and median total compensation of {{ind:ceg-ceo-rev-50-99-9m:Median total compensation}}, for 2022." },
    { q: "What does BLS say about chief executive pay?", a: "BLS reports a median annual wage of {{bls:11-1011:median}} for chief executives." },
    { q: "What does a general counsel make?", a: "ACC's 2025 survey reports a median base salary of {{ind:acc-general-counsel-chief-legal-officer:Median base}} for a general counsel or chief legal officer, and {{ind:acc-general-counsel-chief-legal-officer:Median total cash}} in total cash." },
  ],
};

// ---------------------------------------------------------------------------
// Hiring kit pages
// ---------------------------------------------------------------------------
export type KitGuide = {
  industry: Industry;
  meta: Meta;
  hero: { h1: string; lead: string; ticks: string[]; photoBrief: string };
  shortAnswer: { heading: string; intro: string; lines: string[] };
  families: string[];
  notAsk: { heading: string; intro: string };
  attribution: { heading: string };
  faq: Faq[];
};

export const KIT_LEGAL: KitGuide = {
  industry: "legal",
  meta: {
    title: "Legal Hiring Kit: Paralegal and Attorney Job Descriptions",
    description: "Job description outlines, interview questions, a scorecard and an offer outline for paralegal, attorney, legal assistant and general counsel hires.",
    path: "/hiring-kit/legal",
  },
  hero: {
    h1: "Legal hiring kit: paralegal and attorney job descriptions",
    lead: "Hiring for your firm is personal. Tell us the role and get a paralegal job description, interview questions and an interview scorecard you can use today.",
    ticks: ["Seven legal role families", "Preview now, full kit by email", "Includes what not to ask"],
    photoBrief: "Law books and a notepad on a desk in warm light, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "A good legal hire starts with a clear outline and the same questions for every candidate.",
    lines: ["Write the job description around real duties, not a wish list.", "Ask every candidate the same questions in the same order.", "Score each person right after the interview, using the same scorecard."],
  },
  families: ["associate", "senior-attorney", "in-house", "paralegal", "legal-staff", "clerk", "legal-ops"],
  notAsk: { heading: "Questions *not to ask*", intro: "Topics to steer clear of, with a job-focused question to ask instead." },
  attribution: { heading: "*Credits*" },
  faq: [
    { q: "What does a paralegal do?", a: "A paralegal supports attorneys by drafting documents, organizing case files, researching, preparing for hearings and trials, and keeping deadlines on track. The exact mix depends on your practice area." },
    { q: "Do paralegals need a degree?", a: "That's your call. NALA's Certified Paralegal exam shows how varied the paths are: it has three ways to qualify, a paralegal studies program, a bachelor's degree, or paralegal work experience." },
    { q: "What should I ask a paralegal candidate?", a: "Ask about a typical week, the tools they've used, how they catch errors and how they handle competing deadlines. Our kit has nine questions, plus practice-area ones where we have them." },
    { q: "What should an attorney job description include?", a: "The practice area, the kind of clients, the duties, the level of experience, bar admission in your state and how the role works with paralegals and staff." },
    { q: "Do I need to check bar admission?", a: "Yes. Each jurisdiction decides its own bar admission, so confirm admission with the state where the role sits." },
  ],
};

export const KIT_ACCT: KitGuide = {
  industry: "finance",
  meta: {
    title: "Accounting Hiring Kit: Controller Job Description | Orion",
    description: "Controller, accountant, bookkeeper and CFO job description outlines, interview questions and a scorecard. Plus an offer outline and what not to ask.",
    path: "/hiring-kit/accounting-finance",
  },
  hero: {
    h1: "Accounting hiring kit: controller and accountant job descriptions",
    lead: "Finding the right accountant takes care. Tell us the role and get a controller job description, interview questions and an interview scorecard.",
    ticks: ["Eight finance role families", "Preview now, full kit by email", "Includes what not to ask"],
    photoBrief: "Folders and a calculator on a tidy desk, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Finance roles share a base of accuracy and controls. What changes is the level and the systems.",
    lines: ["Name the systems and the close schedule in the job description.", "Mix technical questions with judgment questions.", "Score every candidate on the same weighted list."],
  },
  families: ["accounting-support", "accountant", "controller", "tax", "audit", "fpa", "compliance-risk", "finance-leader"],
  notAsk: { heading: "Questions *not to ask*", intro: "Topics to steer clear of, with a job-focused question to ask instead." },
  attribution: { heading: "*Credits*" },
  faq: [
    { q: "What are the duties of a controller?", a: "A controller runs the accounting function: the close, financial statements, controls, audits and the team. Our outline lists the duties and what to add for your company." },
    { q: "What's the difference between a CFO and a controller?", a: "A controller focuses on accounting, reporting and controls. A CFO also leads financial strategy, capital and investor relationships. See both outlines in this kit." },
    { q: "Do you need a CPA to be a controller?", a: "Many employers prefer one, but it's their choice. CPAs are licensed by state boards of accountancy, and the rules differ by state." },
    { q: "What should I ask in an accounting interview?", a: "Ask how they run the close, how they found a reconciling difference, how they explain a variance and how they handle audits. Each kit has eight or nine questions." },
    { q: "What degree does a CFO need?", a: "There's no single rule. Employers often look for finance or accounting degrees and senior experience. Say what you need in the job description." },
  ],
};

export const KIT_EXEC: KitGuide = {
  industry: "executive",
  meta: {
    title: "Executive Hiring Kit: CEO, COO and CFO Job Descriptions",
    description: "Job description outlines, interview questions and a scorecard for CEO, COO, CFO and VP hires. Offer outline and what not to ask included.",
    path: "/hiring-kit/executive",
  },
  hero: {
    h1: "Executive hiring kit: CEO, COO and CFO job descriptions",
    lead: "A senior hire shapes the whole company. Tell us the role and get a CFO job description, interview questions and an interview scorecard.",
    ticks: ["Nine executive role families", "Preview now, full kit by email", "Includes what not to ask"],
    photoBrief: "Empty conference table with natural light, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Executive roles turn on stage and fit. Say where the company is and what the first year must deliver.",
    lines: ["Describe the company's stage and the main challenge.", "Ask for stories with numbers, not opinions.", "Score fit with the company's stage alongside skills."],
  },
  families: ["ceo-coo", "cfo", "general-counsel", "hr-leader", "revenue-leader", "tech-leader", "law-firm-leader", "nonprofit-ed", "director-vp"],
  notAsk: { heading: "Questions *not to ask*", intro: "Topics to steer clear of, with a job-focused question to ask instead." },
  attribution: { heading: "*Credits*" },
  faq: [
    { q: "What does a COO do?", a: "A COO runs day-to-day operations so the CEO can focus on direction. The outline lists typical duties and what to add for your company." },
    { q: "What's the difference between a CEO and a COO?", a: "A CEO sets direction and answers to the board or owners. A COO runs operations and reports to the CEO. Smaller companies sometimes combine the roles." },
    { q: "How should I interview a VP candidate?", a: "Ask the same stories-with-numbers questions of every candidate and score each answer on the scorecard. Our director and VP kit has eight questions to start." },
    { q: "What should be in an executive offer?", a: "The position and reporting line, base pay, any bonus or equity, benefits, work arrangement, conditions and a reply date. Have counsel review incentive and severance terms." },
    { q: "Do executive hires need background checks?", a: "Many employers run them. Run them the same way for every finalist, and check your state's rules before you do." },
  ],
};

export const SALARY_GUIDES: Record<Industry, SalaryGuide> = { legal: SALARY_LEGAL, finance: SALARY_ACCT, executive: SALARY_EXEC };
export const KIT_GUIDES: Record<Industry, KitGuide> = { legal: KIT_LEGAL, finance: KIT_ACCT, executive: KIT_EXEC };
export const GUIDE_LABEL: Record<Slug, string> = { legal: "Legal", "accounting-finance": "Finance and accounting", executive: "Executive" };

/** Resolve a FigureRef to display text, e.g. "$62,890". Throws on anything unpublished, so a bad ref fails the checker. */
export function figureText(ref: FigureRef): { label: string; text: string } {
  if (ref.rowId.startsWith("bls:")) {
    const [, soc, stat] = ref.rowId.split(":");
    return { label: ref.label, text: fillTokens(`{{bls:${soc}:${stat}}}`) };
  }
  return { label: ref.label, text: fillTokens(`{{ind:${ref.rowId}:${ref.column}}}`) };
}

/** Section headings for each role family: one italic accent phrase, set here (not computed). `*` marks the accent. */
export const FAMILY_H2: Record<string, string> = {
  associate: "Associate and staff *attorneys*", "senior-attorney": "Senior attorneys and *partners*", "in-house": "In-house and *corporate counsel*",
  paralegal: "Paralegals and *legal assistants*", "legal-staff": "Legal secretaries and *firm staff*", clerk: "Law clerks and *new graduates*",
  "legal-ops": "Legal operations and *litigation support*", "accounting-support": "Accounting *support*", accountant: "Staff and senior *accountants*",
  controller: "Controllers and *accounting managers*", tax: "Tax *professionals*", audit: "Audit and *internal audit*", fpa: "FP&A, treasury and *analysis*",
  "compliance-risk": "Compliance and *risk*", "finance-leader": "Finance managers and *directors*", "ceo-coo": "CEO, president and *COO*",
  cfo: "CFO and *finance executives*", "general-counsel": "General counsel and *compliance leaders*", "hr-leader": "HR and *people leaders*",
  "revenue-leader": "Sales and *marketing leaders*", "tech-leader": "*Technology* leaders", "law-firm-leader": "Law firm *leadership*",
  "nonprofit-ed": "*Nonprofit* leaders", "director-vp": "Directors and *vice presidents*",
};
export const KIT_H2: Record<string, string> = {
  associate: "Associate *attorney*", "senior-attorney": "Senior attorney or *partner*", "in-house": "In-house *counsel*", paralegal: "*Paralegal*",
  "legal-staff": "Legal secretary or *office staff*", clerk: "*Law clerk*", "legal-ops": "Legal operations or *litigation support*",
  "accounting-support": "Accounts payable, payroll or *bookkeeping*", accountant: "Staff or senior *accountant*", controller: "*Controller* or accounting manager",
  tax: "Tax accountant or *tax manager*", audit: "Auditor or *internal audit manager*", fpa: "FP&A, treasury or *financial analyst*",
  "compliance-risk": "Compliance or *risk analyst*", "finance-leader": "Finance manager or *finance director*", "ceo-coo": "CEO, president or *COO*",
  cfo: "CFO or *VP of finance*", "general-counsel": "General counsel or *chief legal officer*", "hr-leader": "CHRO or *head of people*",
  "revenue-leader": "CMO, CRO or *VP of sales and marketing*", "tech-leader": "CTO, CIO or *VP of engineering*", "law-firm-leader": "Managing partner or *firm administrator*",
  "nonprofit-ed": "*Executive director*", "director-vp": "Director or *vice president*",
};
