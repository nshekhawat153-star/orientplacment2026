// Attribution shown under every kit (page and email). Text copied from the credit pages read on 2026-12-16.
export const ONET_LICENSE_URL = "https://www.onetcenter.org/license_db.html";
export const ONET_VERSION = "O*NET 31.1 Database";

/** Exact wording from the O*NET license page (read 2026-12-16), standard attribution. */
export const ONET_ATTRIBUTION_PAGE =
  "This page includes information from the O*NET 31.1 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA.";
/** Same sentence with "page" changed to "email" for the emailed kit (the only change). */
export const ONET_ATTRIBUTION_EMAIL = ONET_ATTRIBUTION_PAGE.replace("This page includes", "This email includes");
/** The license page's wording for edited content, with the company name filled in. */
export const ONET_MODIFICATION =
  "Orion Placement has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.";
export const ONET_CHANGES_NOTE =
  "What we changed: we reworded O*NET task statements into plain-language duties and added interview questions, scorecards and offer outlines of our own.";

export const BLS_CREDIT = {
  text: "Pay figures from the U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), May 2025.",
  url: "https://www.bls.gov/oes/",
};
export const EEOC_CREDIT = {
  text: "What-not-to-ask guidance follows the U.S. Equal Employment Opportunity Commission's own pages, linked beside each item.",
  url: "https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring",
};

export type AttributionLine = { text: string; href?: string };
/** Lines shown under a kit. `variant` picks the page or email wording of the O*NET credit. */
export function attributionLines(variant: "page" | "email", opts: { bls: boolean; eeoc: boolean }): AttributionLine[] {
  const lines: AttributionLine[] = [
    { text: variant === "page" ? ONET_ATTRIBUTION_PAGE : ONET_ATTRIBUTION_EMAIL, href: ONET_LICENSE_URL },
    { text: ONET_MODIFICATION },
    { text: ONET_CHANGES_NOTE },
  ];
  if (opts.bls) lines.push({ text: BLS_CREDIT.text, href: BLS_CREDIT.url });
  if (opts.eeoc) lines.push({ text: EEOC_CREDIT.text, href: EEOC_CREDIT.url });
  return lines;
}

/** The one tiny line shown at the bottom of a kit page and email. O*NET's license asks for a credit and a mention that the text was changed. */
export const ONET_LINE = {
  text: "Job duties adapted from the O*NET Database by USDOL/ETA, used under CC BY 4.0. Not endorsed by USDOL/ETA.",
  url: ONET_LICENSE_URL,
};
