// Practice-area extras for legal kits. Copied (and trimmed) from src/data/hiringKitContent.ts ROLE_KITS so the old file can be
// retired in Phase B. A practice-area title (for example "Estate Planning Attorney") adds these duties and questions on top of
// the family kit. Bracketed lines are prompts the hiring firm fills in.
import type { PracticeExtra } from "./types";

const LIT_Q = ["Tell me about a deposition or hearing you handled. How did you prepare, and what would you change?", "How do you decide whether a case should settle or go forward?"];

export const PRACTICE_EXTRAS: PracticeExtra[] = [
  { id: "estate-planning-attorney", match: ["estate planning", "probate", "trusts and estates", "elder law"], kind: "attorney",
    summary: "You will help individuals and families plan for the future and carry out those plans, meeting clients, drafting documents and guiding families through probate and trust administration.",
    duties: ["Meet with clients to learn their goals and recommend a plan.", "Draft wills, trusts, powers of attorney and related documents.", "Guide executors, trustees and families through probate and trust administration.", "Review and organize client assets as part of the planning process."],
    tips: ["Add the estate tax, business succession or elder law work your firm handles."],
    questions: ["Tell me about an estate plan you designed, from the first meeting to the signing.", "A client's family members disagree with the plan. How do you handle the meeting?"] },
  { id: "litigation-attorney", match: ["litigation", "trial", "criminal defense", "bankruptcy", "mass tort", "medical malpractice"], kind: "attorney",
    summary: "You will represent clients in disputes, from the first investigation through resolution, working with a team of attorneys and staff.",
    duties: ["Investigate the facts of a dispute, gather evidence and weigh the likely outcomes.", "Prepare and file pleadings, motions and briefs.", "Take or defend depositions and prepare witnesses.", "Negotiate settlements and report back to clients on the options.", "Appear in court and before agencies when a matter needs it."],
    tips: [],
    questions: LIT_Q },
  { id: "commercial-litigation-attorney", match: ["commercial litigation"], kind: "attorney",
    summary: "You will represent businesses in contract, partnership and other commercial disputes, working with a team of attorneys and staff.",
    duties: ["Investigate the facts of a business dispute and review contracts and records.", "Prepare and file pleadings, motions and briefs.", "Manage document-heavy discovery and work with clients to collect records.", "Negotiate settlements and report back to clients on the options."],
    tips: ["Add the types of commercial disputes your firm handles."],
    questions: ["Tell me about a commercial dispute you worked on. What was your part in the strategy?", "How do you keep discovery on schedule and on budget for a business client?"] },
  { id: "personal-injury-attorney", match: ["personal injury", "workers' compensation"], kind: "attorney",
    summary: "You will represent people who have been hurt, guiding each client from the first call through settlement or trial.",
    duties: ["Meet with injured clients, collect records and evaluate a claim.", "Gather medical and other records and work with experts.", "Prepare demand letters, pleadings and motions.", "Negotiate with insurers and report back to clients on the options."],
    tips: ["Add the types of injury matters your firm handles."],
    questions: ["Tell me about a claim you took from intake to resolution. How did you value it?", "How do you support a client who is recovering and anxious about the case?"] },
  { id: "insurance-defense-attorney", match: ["insurance defense"], kind: "attorney",
    summary: "You will defend insureds in claims brought against them, reporting to carriers and managing matters from assignment to resolution.",
    duties: ["Review new assignments, evaluate the claim and report to the carrier.", "Prepare and file answers, motions and briefs.", "Take and defend depositions and prepare witnesses.", "Negotiate resolutions within the carrier's guidelines."],
    tips: ["Add the lines of coverage and claim types your firm defends."],
    questions: ["Tell me about a file you managed for a carrier. How did you keep reporting current and on budget?", "How do you explain a case's risks to an insured who is worried?"] },
  { id: "real-estate-attorney", match: ["real estate", "construction"], kind: "attorney",
    summary: "You will guide clients through property transactions, from contract to closing, and help resolve title and lease questions.",
    duties: ["Draft and review purchase agreements, deeds, leases and mortgage documents.", "Search public records to confirm ownership and spot title problems.", "Coordinate with lenders, title companies and other parties on closings.", "Advise clients on the risks and options in a transaction."],
    tips: ["Add the residential, commercial or landlord-tenant work your firm handles."],
    questions: ["Tell me about a closing that ran into a problem. How did you solve it?", "How do you review a lease or purchase agreement for the issues that matter most to a client?"] },
  { id: "family-law-attorney", match: ["family law"], kind: "attorney",
    summary: "You will guide clients through family matters, from divorce and custody to support, with care and clear advice.",
    duties: ["Meet with clients, explain the process and set realistic expectations.", "Prepare petitions, agreements and financial filings.", "Negotiate settlements and take matters to court when needed.", "Appear at hearings and mediations."],
    tips: ["Add the family law matters your firm handles."],
    questions: ["Tell me about a family matter you resolved without a trial. What made that possible?", "How do you support a client through an emotional process while keeping the case on track?"] },
  { id: "employment-attorney", match: ["employment", "labor"], kind: "attorney",
    summary: "You will advise on workplace issues and represent clients in employment disputes, working with a team of attorneys and staff.",
    duties: ["Advise clients on workplace rules, policies and disputes.", "Investigate claims and review personnel records.", "Prepare pleadings, agency responses and motions.", "Negotiate settlements and separation agreements."],
    tips: ["Add whether your firm represents employers, employees or both."],
    questions: ["Tell me about a workplace dispute you handled. How did you advise the client?", "How do you stay current on changes in employment rules?"] },
  { id: "estate-planning-paralegal", match: ["estate planning", "probate", "elder law"], kind: "paralegal",
    summary: "You will support attorneys in estate planning and probate, preparing documents, organizing client information and keeping matters moving.",
    duties: ["Gather client and asset information for new estate plans.", "Prepare drafts of wills, trusts and related documents for attorney review.", "Help with probate and trust administration, including notices and inventories.", "Coordinate signings and keep client files complete."],
    tips: ["Add any estate tax or court filing work your firm handles."],
    questions: ["Tell me about preparing a set of estate planning documents. How did you check your work?", "How do you handle a family member who keeps calling for updates on an estate?"] },
  { id: "litigation-paralegal", match: ["litigation", "personal injury", "insurance defense", "mass tort", "medical malpractice", "criminal defense", "bankruptcy"], kind: "paralegal",
    summary: "You will support attorneys on disputes from intake to trial, organizing evidence, preparing filings and keeping deadlines on track.",
    duties: ["Collect and organize evidence, records and exhibits.", "Prepare drafts of pleadings, discovery requests and responses.", "Prepare for depositions, hearings and trial, including binders and exhibits.", "Summarize records and transcripts for the attorney.", "File documents with courts and track every deadline."],
    tips: [],
    questions: ["Tell me about preparing for a trial or hearing. What did you own?", "How do you track court deadlines so none are missed?"] },
];

/** Practice extra for a job title, or undefined. Attorney extras apply to attorney titles, paralegal extras to paralegal titles. */
export function practiceExtraFor(title: string): PracticeExtra | undefined {
  const t = title.toLowerCase();
  const paralegal = /paralegal|legal assistant/.test(t);
  const attorney = !paralegal && /attorney|counsel|lawyer|associate/.test(t);
  if (!paralegal && !attorney) return undefined;
  const want = paralegal ? "paralegal" : "attorney";
  const pool = PRACTICE_EXTRAS.filter((p) => p.kind === want);
  // The most specific (longest) match wins, so "Commercial Litigation" beats "Litigation".
  let best: { p: PracticeExtra; len: number } | undefined;
  for (const p of pool) for (const m of p.match) if (t.includes(m) && (!best || m.length > best.len)) best = { p, len: m.length };
  return best?.p;
}
