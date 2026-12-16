// What not to ask. Every item is tied to the U.S. Equal Employment Opportunity Commission's own pages (read 2026-12-16),
// plus the California salary-history rule read on the California Department of Industrial Relations page (same date).
// No legal-advice phrasing. Pay-range posting rules are in each industry's where-to-post guide (feature 26 data), not repeated here.
export type NotAskItem = { id: string; topic: string; avoid: string; instead: string; sourceLabel: string; url: string };

const EEOC_1 = "https://www.eeoc.gov/what-shouldnt-i-ask-when-hiring";
const EEOC_2 = "https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring";
const EEOC_3 = "https://www.eeoc.gov/prohibited-employment-policiespractices";

export const WHAT_NOT_TO_ASK: NotAskItem[] = [
  { id: "race-language", topic: "Race, ethnic background and language at home", avoid: "Are you biracial? What language do you speak at home?", instead: "Ask which languages the job needs, and how the person would use them in the work.", sourceLabel: "EEOC: What shouldn't I ask when hiring?", url: EEOC_1 },
  { id: "religion", topic: "Religion", avoid: "Which church do you attend?", instead: "Describe the work schedule the job needs and ask if the person can meet it.", sourceLabel: "EEOC: What shouldn't I ask when hiring?", url: EEOC_1 },
  { id: "age", topic: "Age", avoid: "How old are you?", instead: "Ask about skills and experience. Ask about age only to confirm a legal age requirement for the job.", sourceLabel: "EEOC: What shouldn't I ask when hiring?", url: EEOC_1 },
  { id: "pregnancy-family", topic: "Pregnancy and family plans", avoid: "Are you pregnant? Do you plan to have children?", instead: "Describe the travel or hours the job needs and ask if the person can meet them.", sourceLabel: "EEOC: What shouldn't I ask when hiring?", url: EEOC_1 },
  { id: "disability-medical", topic: "Disability and health, before an offer", avoid: "Do you have a disability? What medications do you take?", instead: "Ask the person to describe or show how they would do specific job tasks.", sourceLabel: "EEOC: What can't I ask when hiring?", url: EEOC_2 },
  { id: "genetic", topic: "Family medical history and genetic tests", avoid: "Have you had genetic tests to find out if you are at risk for cancer? What is your family medical history?", instead: "Leave health history out of the interview entirely.", sourceLabel: "EEOC: What can't I ask when hiring?", url: EEOC_2 },
  { id: "photos", topic: "Photographs", avoid: "Can you send a photo with your resume?", instead: "Ask for a resume and work samples only. An ID photo can wait until after an offer is accepted.", sourceLabel: "EEOC: Prohibited employment policies and practices", url: EEOC_3 },
  { id: "job-ads", topic: "Wording in the job ad", avoid: "Ads that prefer or discourage people by a protected trait, such as an ad that may discourage men or people over 40.", instead: "Describe the duties and the skills the job needs.", sourceLabel: "EEOC: Prohibited employment policies and practices", url: EEOC_3 },
  { id: "salary-history-ca", topic: "Salary history in California", avoid: "What did you earn at your last job? (California employers generally can't seek salary history.)", instead: "Ask what pay the person is looking for. The California Department of Industrial Relations says employers may ask about salary expectations.", sourceLabel: "California DIR: Equal Pay Act FAQ", url: "https://www.dir.ca.gov/dlse/california_equal_pay_act.htm" },
];

export const NOT_ASK_INTRO =
  "The EEOC suggests avoiding questions about traits the law protects. Such questions can put candidates off, and the EEOC may treat them as evidence of intent to discriminate.";
export const NOT_ASK_SAFE_LINE =
  "Ask every candidate the same questions in the same order, and keep your notes. The EEOC suggests asking people to describe or show how they would do specific job tasks.";
export const NOT_ASK_DISCLAIMER = "This isn't legal advice. Check with your employment counsel.";
/** Points at the same industry's where-to-post guide (slug: legal | accounting-finance | executive). */
export const notAskPayLink = (slug: string) => ({ text: "Rules on showing a pay range in a job post are in our where-to-post guide.", href: `/where-to-post-a-job/${slug}` });

/** One quiet note under the "questions not to ask" table. */
export const NOT_ASK_NOTE = "Ask every candidate the same questions in the same order. This isn't legal advice, so check with your employment counsel.";
/** Short label for a row's source link. */
export const sourceShort = (url: string) => (/eeoc\.gov/.test(url) ? "EEOC" : /dir\.ca\.gov/.test(url) ? "California DIR" : "Source");
