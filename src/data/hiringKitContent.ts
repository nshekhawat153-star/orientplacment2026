/**
 * Content for the /hiring-kit tool. Every duty and skill line is written in our own words from the research in
 * .loop/13-lead-magnets/research/hiring-kit-sources.md: O*NET 31.0 (Lawyers 23-1011.00, Paralegals and Legal Assistants
 * 23-2011.00, Legal Secretaries and Administrative Assistants 43-6012.00) and the BLS Occupational Outlook Handbook.
 * Nothing here is copied from O*NET OnLine page text. Where we have no citable practice-area source, the line is a
 * bracketed prompt the firm fills in.
 */

export type RoleKit = {
  summary: string;
  duties: string[]; // role-specific responsibilities, added to the shared ones for the kind
  skills: string[];
  flavor: string[]; // two role-specific interview questions
  competencies: { k: string; hint: string; w: number }[]; // role-specific scorecard rows (attorney: weights total 30, others: 25)
};

export const attorneyDuties = [
  "Advise clients on their legal options and recommend a course of action.",
  "Keep clients and colleagues updated on the status of each matter.",
];
export const paralegalDuties = [
  "Gather, organize and maintain case files and legal documents.",
  "Keep attorneys' calendars, deadlines and meetings on track.",
  "Keep matter notes current and flag anything that needs an attorney's attention.",
];
export const assistantDuties = [
  "Keep case files, forms and the firm's reference materials organized.",
  "Prepare, proofread and send legal documents and correspondence for attorney review.",
  "Schedule appointments, hearings and meetings, and manage attorney calendars.",
  "Answer calls and emails from clients, courts and other offices, and route them to the right person.",
  "Prepare invoices and expense records and keep billing details accurate.",
];

export const attorneyCore = [
  { g: "Experience", q: "Walk me through a recent matter you handled from start to finish. What was your part, and what would you do differently?" },
  { g: "Experience", q: "Which parts of this role have you done on your own, and where have you relied on a partner's review?" },
  { g: "Judgment", q: "Tell me about a time a client wanted something you advised against. How did you handle it?" },
  { g: "Judgment", q: "How do you decide when to raise a problem with a supervising attorney and when to solve it yourself?" },
  { g: "Client work", q: "Describe how you explain a complicated legal point to a client who isn't a lawyer." },
  { g: "Client work", q: "How do you keep a client informed when a matter moves slowly or the news isn't good?" },
  { g: "Teamwork", q: "Tell me about working with a paralegal or legal assistant. What did you hand off, and how did you check the work?" },
  { g: "Teamwork", q: "Describe a time you disagreed with a colleague about how to handle a matter. What happened?" },
  { g: "Fit", q: "What kind of firm and which kinds of matters do you do your best work on?" },
  { g: "Fit", q: "What would you need from us in your first 90 days to do well here?" },
];
export const supportCore = [
  { g: "Experience", q: "Walk me through a typical week in your last role. What took most of your time?" },
  { g: "Experience", q: "Which legal software and document tools have you used, and how comfortable are you with each?" },
  { g: "Judgment", q: "Tell me about a time you spotted a mistake in a document before it went out. What did you do?" },
  { g: "Judgment", q: "When two attorneys give you competing deadlines, how do you decide what comes first?" },
  { g: "Client work", q: "How do you handle a call from an upset client when the attorney isn't available?" },
  { g: "Client work", q: "How do you keep client information confidential in your day-to-day work?" },
  { g: "Teamwork", q: "How do you let an attorney know a deadline is at risk?" },
  { g: "Teamwork", q: "Describe how you like to receive instructions and feedback from the attorneys you support." },
  { g: "Fit", q: "What kind of office and pace do you do your best work in?" },
  { g: "Fit", q: "What would you need from us in your first 90 days to do well here?" },
];

export const attorneyCompetencies = [
  { k: "Legal analysis and writing", hint: "Clear reasoning and clean drafts", w: 20 },
  { k: "Client communication", hint: "Explains plainly and keeps clients informed", w: 15 },
  { k: "Judgment and ethics", hint: "Knows when to escalate and protects confidences", w: 15 },
  { k: "Teamwork and supervision", hint: "Works well with paralegals and colleagues", w: 10 },
  { k: "Fit with the firm", hint: "Matches the firm's size, pace and way of working", w: 10 },
];
export const supportCompetencies = [
  { k: "Accuracy and attention to detail", hint: "Catches errors before they leave the office", w: 20 },
  { k: "Organization and deadlines", hint: "Keeps files and calendars in order", w: 20 },
  { k: "Written and spoken communication", hint: "Clear, professional and courteous", w: 15 },
  { k: "Tools and software", hint: "Comfortable with the firm's systems", w: 10 },
  { k: "Fit with the team", hint: "Matches the office's pace and way of working", w: 10 },
];

const litigationBase: RoleKit = {
  summary: "You will represent clients in disputes, from the first investigation through resolution, working with a team of attorneys and staff.",
  duties: [
    "Investigate the facts of a dispute, gather evidence and weigh the likely outcomes.",
    "Prepare and file pleadings, motions and briefs.",
    "Take or defend depositions and prepare witnesses.",
    "Negotiate settlements and report back to clients on the options.",
    "Appear in court and before agencies when a matter needs it.",
  ],
  skills: ["Persuasive writing", "Oral advocacy", "Case strategy", "Comfort with discovery"],
  flavor: [
    "Tell me about a deposition or hearing you handled. How did you prepare, and what would you change?",
    "How do you decide whether a case should settle or go forward?",
  ],
  competencies: [
    { k: "Advocacy and case strategy", hint: "Builds and explains a plan for the matter", w: 15 },
    { k: "Discovery and motion practice", hint: "Runs the paper side of a case", w: 10 },
    { k: "Court and deposition skills", hint: "Prepared and composed in front of others", w: 5 },
  ],
};

export const ROLE_KITS: Record<string, RoleKit> = {
  "estate-planning-attorney": {
    summary: "You will help individuals and families plan for the future and carry out those plans, meeting clients, drafting documents and guiding families through probate and trust administration.",
    duties: [
      "Meet with clients to learn their goals and recommend a plan.",
      "Draft wills, trusts, powers of attorney and related documents.",
      "Guide executors, trustees and families through probate and trust administration.",
      "Review and organize client assets as part of the planning process.",
      "[Add the estate tax, business succession or elder law work your firm handles.]",
    ],
    skills: ["Drafting wills and trusts", "Client counseling", "Probate and trust administration"],
    flavor: [
      "Tell me about an estate plan you designed, from the first meeting to the signing.",
      "A client's family members disagree with the plan. How do you handle the meeting?",
    ],
    competencies: [
      { k: "Drafting wills and trusts", hint: "Accurate documents that need little rework", w: 15 },
      { k: "Probate and trust administration", hint: "Carries a matter through to closing", w: 10 },
      { k: "Client counseling", hint: "Leads meetings with families", w: 5 },
    ],
  },
  "litigation-attorney": { ...litigationBase },
  "commercial-litigation-attorney": {
    ...litigationBase,
    summary: "You will represent businesses in contract, partnership and other commercial disputes, working with a team of attorneys and staff.",
    duties: [
      "Investigate the facts of a business dispute and review contracts and records.",
      "Prepare and file pleadings, motions and briefs.",
      "Manage document-heavy discovery and work with clients to collect records.",
      "Negotiate settlements and report back to clients on the options.",
      "[Add the types of commercial disputes your firm handles.]",
    ],
    skills: ["Contract analysis", "Persuasive writing", "Managing discovery"],
    flavor: [
      "Tell me about a commercial dispute you worked on. What was your part in the strategy?",
      "How do you keep discovery on schedule and on budget for a business client?",
    ],
  },
  "personal-injury-attorney": {
    ...litigationBase,
    summary: "You will represent people who have been hurt, guiding each client from the first call through settlement or trial.",
    duties: [
      "Meet with injured clients, collect records and evaluate a claim.",
      "Gather medical and other records and work with experts.",
      "Prepare demand letters, pleadings and motions.",
      "Negotiate with insurers and report back to clients on the options.",
      "[Add the types of injury matters your firm handles.]",
    ],
    skills: ["Case evaluation", "Negotiation", "Working with medical records"],
    flavor: [
      "Tell me about a claim you took from intake to resolution. How did you value it?",
      "How do you support a client who is recovering and anxious about the case?",
    ],
  },
  "insurance-defense-attorney": {
    ...litigationBase,
    summary: "You will defend insureds in claims brought against them, reporting to carriers and managing matters from assignment to resolution.",
    duties: [
      "Review new assignments, evaluate the claim and report to the carrier.",
      "Prepare and file answers, motions and briefs.",
      "Take and defend depositions and prepare witnesses.",
      "Negotiate resolutions within the carrier's guidelines.",
      "[Add the lines of coverage and claim types your firm defends.]",
    ],
    skills: ["Case evaluation and reporting", "Motion practice", "Working within carrier guidelines"],
    flavor: [
      "Tell me about a file you managed for a carrier. How did you keep reporting current and on budget?",
      "How do you explain a case's risks to an insured who is worried?",
    ],
  },
  "real-estate-attorney": {
    summary: "You will guide clients through property transactions, from contract to closing, and help resolve title and lease questions.",
    duties: [
      "Draft and review purchase agreements, deeds, leases and mortgage documents.",
      "Search public records to confirm ownership and spot title problems.",
      "Coordinate with lenders, title companies and other parties on closings.",
      "Advise clients on the risks and options in a transaction.",
      "[Add the residential, commercial or landlord-tenant work your firm handles.]",
    ],
    skills: ["Contract drafting", "Title and records review", "Closing management"],
    flavor: [
      "Tell me about a closing that ran into a problem. How did you solve it?",
      "How do you review a lease or purchase agreement for the issues that matter most to a client?",
    ],
    competencies: [
      { k: "Transaction drafting", hint: "Clean, complete agreements", w: 15 },
      { k: "Title and records review", hint: "Finds issues before closing", w: 10 },
      { k: "Closing coordination", hint: "Keeps lenders, title and parties moving", w: 5 },
    ],
  },
  "family-law-attorney": {
    summary: "You will guide clients through family matters, from divorce and custody to support, with care and clear advice.",
    duties: [
      "Meet with clients, explain the process and set realistic expectations.",
      "Prepare petitions, agreements and financial filings.",
      "Negotiate settlements and take matters to court when needed.",
      "Appear at hearings and mediations.",
      "[Add the family law matters your firm handles.]",
    ],
    skills: ["Client counseling in sensitive matters", "Negotiation and mediation", "Drafting agreements"],
    flavor: [
      "Tell me about a family matter you resolved without a trial. What made that possible?",
      "How do you support a client through an emotional process while keeping the case on track?",
    ],
    competencies: [
      { k: "Sensitive client counseling", hint: "Calm, clear and kind", w: 15 },
      { k: "Negotiation and settlement", hint: "Reaches workable agreements", w: 10 },
      { k: "Court preparation", hint: "Ready for hearings", w: 5 },
    ],
  },
  "employment-attorney": {
    ...litigationBase,
    summary: "You will advise on workplace issues and represent clients in employment disputes, working with a team of attorneys and staff.",
    duties: [
      "Advise clients on workplace rules, policies and disputes.",
      "Investigate claims and review personnel records.",
      "Prepare pleadings, agency responses and motions.",
      "Negotiate settlements and separation agreements.",
      "[Add whether your firm represents employers, employees or both.]",
    ],
    skills: ["Employment law knowledge", "Investigation", "Negotiation"],
    flavor: [
      "Tell me about a workplace dispute you handled. How did you advise the client?",
      "How do you stay current on changes in employment rules?",
    ],
  },
  "estate-planning-paralegal": {
    summary: "You will support attorneys in estate planning and probate, preparing documents, organizing client information and keeping matters moving.",
    duties: [
      "Gather client and asset information for new estate plans.",
      "Prepare drafts of wills, trusts and related documents for attorney review.",
      "Help with probate and trust administration, including notices and inventories.",
      "Coordinate signings and keep client files complete.",
      "[Add any estate tax or court filing work your firm handles.]",
    ],
    skills: ["Document drafting", "Estate and asset inventories", "Probate filings"],
    flavor: [
      "Tell me about preparing a set of estate planning documents. How did you check your work?",
      "How do you handle a family member who keeps calling for updates on an estate?",
    ],
    competencies: [
      { k: "Estate document preparation", hint: "Accurate drafts for attorney review", w: 15 },
      { k: "Probate and trust procedures", hint: "Knows the steps and the filings", w: 10 },
    ],
  },
  "litigation-paralegal": {
    summary: "You will support attorneys on disputes from intake to trial, organizing evidence, preparing filings and keeping deadlines on track.",
    duties: [
      "Collect and organize evidence, records and exhibits.",
      "Prepare drafts of pleadings, discovery requests and responses.",
      "Prepare for depositions, hearings and trial, including binders and exhibits.",
      "Summarize records and transcripts for the attorney.",
      "File documents with courts and track every deadline.",
    ],
    skills: ["Discovery management", "Court filing", "Exhibit and trial preparation"],
    flavor: [
      "Tell me about preparing for a trial or hearing. What did you own?",
      "How do you track court deadlines so none are missed?",
    ],
    competencies: [
      { k: "Discovery and document management", hint: "Organized and accurate", w: 15 },
      { k: "Court filings and deadlines", hint: "Nothing is late", w: 10 },
    ],
  },
  "legal-assistant": {
    summary: "You will keep the office running for a team of attorneys, handling documents, calendars, client calls and billing details.",
    duties: [
      "Keep calendars, appointments and travel arrangements for attorneys.",
      "Attend meetings and take notes when asked.",
      "[Add any court filing, e-filing or records requests your firm needs.]",
    ],
    skills: ["Scheduling", "Proofreading", "Billing basics"],
    flavor: [
      "Tell me about a day when everything needed attention at once. How did you decide what came first?",
      "What do you check before a document goes out under an attorney's name?",
    ],
    competencies: [
      { k: "Scheduling and calendars", hint: "Keeps attorneys where they need to be", w: 15 },
      { k: "Documents and proofreading", hint: "Clean, accurate paperwork", w: 10 },
    ],
  },
};

export const OFFER_SECTIONS: [string, string][] = [
  ["Position and start date", "Job title, who they report to, and the start date."],
  ["Compensation", "Annual base salary, pay schedule and when pay is next reviewed. [Add any bonus or origination terms.]"],
  ["Benefits", "Health coverage, retirement plan, paid time off, bar dues and continuing legal education."],
  ["Work arrangement", "On-site, hybrid or remote, and the usual working hours."],
  ["Contingencies", "Active bar admission in good standing (attorneys), and any background or reference checks your firm runs."],
  ["Conflicts and confidentiality", "For lateral attorneys: a conflicts check early in the process, and how client confidences are protected."],
  ["Employment terms", "At-will or term note. [Have your counsel review.]"],
  ["Acceptance", "A date to reply by and a signature line."],
];
