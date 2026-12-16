// Form and result copy. Kept apart from pages.ts so the client form can import it without the BLS data.
// ---------------------------------------------------------------------------
// Form and result copy (used by the Phase B form and emails)
// ---------------------------------------------------------------------------
export const FORM_COPY = {
  salary: { kicker: "Your pay range", heading: "What does the role pay?", sub: "Tell us the role and city and we'll show the pay.", audience: ["Hiring for this role", "Checking my own pay"], submit: "Show the pay range", firmSelfLabel: "Current employer (optional)", baseLabel: "Your current base pay (optional)" },
  kit: { kicker: "Your hiring kit", heading: "Which role are you hiring?", sub: "Tell us the role and we'll show a preview of your kit.", submit: "Show my kit" },
  back: "Back",
  next: "Continue",
};

export const RESULT_COPY = {
  salary: {
    heading: (role: string, place: string) => `${role} pay, ${place}`,
    industryBox: "Industry source",
    blsBox: "U.S. Bureau of Labor Statistics",
    // ref = what the pay was compared with, e.g. "the BLS 25th to 75th percentile range for this occupation".
    below: (ref: string) => `Your base pay is below ${ref}. It's a starting point for a conversation, not a verdict.`,
    within: (ref: string) => `Your base pay sits within ${ref}.`,
    above: (ref: string) => `Your base pay is above ${ref}.`,
    atMedian: "Your base pay is the same as the BLS median for this occupation.",
    refBlsRange: "the BLS 25th to 75th percentile range for this occupation",
    refBlsMedian: "the BLS median for this occupation",
    refIndustryRange: "the industry range shown",
    usedLabel: "Figures used",
    sent: (email: string) => `Your full salary report is on its way to ${email}.`,
    noSource: "We don't have a published figure we can verify for this role yet.",
  },
  kit: {
    heading: (role: string) => `Your hiring kit: ${role}`,
    sent: (email: string) => `The full kit is on its way to ${email}.`,
    preview: "A preview of your kit",
  },
};

