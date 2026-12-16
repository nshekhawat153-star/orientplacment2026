// Shared offer outline (no pay numbers). Each kit adds its own `offerExtras` after these items.
export const OFFER_OUTLINE: { item: string; text: string }[] = [
  { item: "Position and start date", text: "Job title, who the person reports to, and the start date." },
  { item: "Compensation", text: "Base pay, pay schedule and when pay is next reviewed. [Add any bonus or commission terms.]" },
  { item: "Benefits", text: "Health coverage, retirement plan, paid time off and any role-specific items." },
  { item: "Work arrangement", text: "On-site, hybrid or remote, the location, and the usual working hours." },
  { item: "Contingencies", text: "Credential verification, plus any background or reference checks, run the same way for every finalist. [Add your state's rules on checks.]" },
  { item: "Confidentiality and other terms", text: "Confidentiality and any restrictive terms. [Have your counsel review.]" },
  { item: "Employment terms", text: "At-will or term note. [Have your counsel review.]" },
  { item: "Acceptance", text: "A date to reply by and a signature line." },
];
export const OFFER_NOTE = "Pay numbers are deliberately left out, so you can add your own.";
