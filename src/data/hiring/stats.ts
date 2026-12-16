// At most four statistics site-wide, each from the original publisher, re-read on 2026-12-15.
import type { Stat } from "./types";

export const STATS: Stat[] = [
  {
    id: "shrm-cost-per-hire",
    text: "In SHRM's 2025 benchmarking survey, the average cost per hire was $5,475 for non-executive roles and $35,879 for executive roles.",
    detail: "SHRM says executive hires are, on average, nearly 7x more expensive than non-executive hires. 2,371 SHRM members responded between Jan. 9 and March 3, 2025.",
    publisher: "SHRM",
    year: "2025",
    url: "https://www.shrm.org/about/press-room/shrm-releases-2025-benchmarking-reports--how-does-your-organizat",
    checked: "2026-12-15",
  },
  {
    id: "bls-accountants-pay",
    text: "The U.S. Bureau of Labor Statistics reports a median annual wage of $83,680 for accountants and auditors in May 2025.",
    detail: "BLS counts about 1.6 million accountant and auditor jobs in 2025 (1,595,200).",
    publisher: "U.S. Bureau of Labor Statistics, Occupational Outlook Handbook",
    year: "2025",
    url: "https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm",
    checked: "2026-12-15",
  },
];
