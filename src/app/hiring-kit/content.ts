import type { Faq, GuideMeta, LinkItem } from "@/components/guide/types";
import { SITE } from "@/components/guide/types";

export const meta: GuideMeta = {
  title: "Legal Hiring Kit: Attorneys & Paralegals | Orion Placement",
  description: "Pick a role and get a free job description, interview questions, scorecard and offer outline for attorneys and paralegals. Edit, copy and use.",
  path: "/hiring-kit",
  ogImage: {
    file: `${SITE}/images/resources/tool-hiring-kits.jpg`,
    width: 1000,
    height: 667,
    alt: "Pages of open books laid out side by side in a grid",
  },
};

export const hero = {
  h1: "Free hiring kit for attorneys and paralegals",
  lead: "Choose the role and we'll build a job description, interview questions, a scorecard and an offer outline you can edit and use today.",
};

export const attorneyJd = [
  "A good attorney job description has a clear title, a short summary, the main responsibilities, the requirements, the pay range, the work arrangement and your equal opportunity statement. Requirements should name bar admission in the state where the attorney will practice, and the years of experience you need.",
  "Keep responsibilities to the work the person will actually do in the first year. Candidates read pay and arrangement first, so put both where they're easy to find.",
];

export const paralegalJd = [
  "Paralegals support attorneys by keeping matters organized and moving. Typical duties include organizing case files, drafting documents for attorney review, researching laws and records, helping prepare for hearings and trial, and keeping track of deadlines.",
  "Say which tools and filing systems your firm uses, and what you expect a paralegal to handle alone. If you prefer a degree or a certificate, say so, and say whether you'd train the right person.",
];

export const assistantJd = [
  "**Legal assistant.** The role is often about the attorney's day-to-day: calendars, documents, calls and billing details. Write the job description around the work your office needs done.",
  "**Legal secretary.** The title usually points to the same kind of support, with a focus on preparing and proofreading legal documents, managing files and scheduling. Pick the title your market uses, and list the duties so candidates know what to expect.",
];

export const attorneyQs = [
  "Walk me through a recent matter you handled from start to finish.",
  "Tell me about a time a client wanted something you advised against.",
  "How do you decide when to raise a problem with a supervising attorney?",
  "Describe how you explain a complicated point to a client who isn't a lawyer.",
  "What would you need from us in your first 90 days to do well?",
];
export const paralegalQs = [
  "Walk me through a typical week in your last role.",
  "Which legal software and document tools have you used?",
  "Tell me about a time you caught a mistake before a document went out.",
  "How do you keep track of court and filing deadlines?",
  "How do you handle two attorneys asking for urgent work at once?",
];
export const interviewTip = "Ask every candidate for the role the same questions in the same order, and score them on the same scorecard. It keeps the process fair and makes the decision easier to explain.";

export const scorecardText = [
  "A scorecard lists the few things that matter for the role, with a weight for each. After every interview, rate each one from 1 to 5. You'll compare candidates on the same measures instead of on memory or first impressions, and you'll have notes to look back on.",
];

export const faqs: Faq[] = [
  {
    q: "What should an attorney job description include?",
    a: "A clear title, a short summary, the main responsibilities, requirements (including bar admission and years of experience), the pay range, the work arrangement and your equal opportunity statement.",
  },
  {
    q: "What's the difference between a paralegal and a legal assistant?",
    a: "Their duties and pay often differ. A paralegal usually supports attorneys on the substance of matters, such as research, drafting and case preparation. A legal assistant usually handles more of the office side, such as calendars, documents and calls. Write each job description around the actual work.",
  },
  {
    q: "Should I list the salary in the job posting?",
    a: "Some states and cities require it, and candidates look for it first. Check the rules where you hire.",
  },
  {
    q: "What are good attorney interview questions?",
    a: "Ask about real matters the candidate has handled, how they use judgment with clients and supervisors, and how they work with the team. Ask every candidate the same questions in the same order.",
  },
  { q: "Is this kit legal advice?", a: "No. Have your own counsel review your job description, offer and policies." },
];

export const related: LinkItem[] = [
  { label: "Salary guide", href: "/salaries" },
  { label: "Salary check", href: "/salary-check" },
  { label: "Where to post a job", href: "/where-to-post-a-job" },
  { label: "Where to hire from", href: "/where-to-hire-from" },
  { label: "Best firms to work for", href: "/best-law-firms" },
];

export const sourcesLine =
  "Duties and skills language is adapted from O*NET 31.0 (USDOL/ETA, CC BY 4.0) and the [U.S. Bureau of Labor Statistics Occupational Outlook Handbook](https://www.bls.gov/ooh/). Interview guidance is based on [EEOC small business guidance](https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring). Not legal advice.";
