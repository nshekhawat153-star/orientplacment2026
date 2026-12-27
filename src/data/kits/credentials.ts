// Credentials named in kits. Each was re-read on the credentialing body's own page on 2026-12-16.
// Any other credential in a kit is written as "relevant certification" without a name.
import type { Credential } from "./types";

const D = "2026-12-16";
export const CREDENTIALS: Credential[] = [
  { id: "bar", name: "State bar admission", body: "Each state or territory (NCBE writes the exams)", line: "Confirm admission with the state where the role sits.", url: "https://www.ncbex.org/exams/mbe", checked: "2026-12-16" },
  { id: "nala-cp", name: "NALA Certified Paralegal (CP)", body: "NALA", line: "Offered by NALA. People qualify through a program, a degree or work experience.", url: "https://nala.org/certification/eligibility-requirements/", checked: D },
  { id: "clm", name: "Certified Legal Manager (CLM)", body: "Association of Legal Administrators", line: "Offered by the Association of Legal Administrators.", url: "https://www.alanet.org/clm", checked: D },
  { id: "shrm", name: "SHRM-CP and SHRM-SCP", body: "SHRM", line: "Offered by SHRM: the CP for day-to-day HR work, the SCP for senior HR leaders.", url: "https://www.shrm.org/credentials/certification", checked: D },
  { id: "frm", name: "Financial Risk Manager (FRM)", body: "GARP", line: "Offered by GARP.", url: "https://www.garp.org/frm", checked: D },
];
export const CREDENTIAL_BY_ID: Record<string, Credential> = Object.fromEntries(CREDENTIALS.map((c) => [c.id, c]));
