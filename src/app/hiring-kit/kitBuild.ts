import { ROLE_KITS, attorneyDuties, paralegalDuties, assistantDuties, attorneyCore, supportCore, attorneyCompetencies, supportCompetencies, OFFER_SECTIONS } from "@/data/hiringKitContent";
import type { ToolData } from "@/components/leadtool/toolData";
import { range } from "@/components/leadtool/format";

export type KitInput = { role: string; seniority: string; arrangement: "on-site" | "hybrid" | "remote"; city: string; firm: string };
export type ScoreRow = { k: string; hint: string; w: number };

export const PAY_NOTICE = "Several states and cities require a pay range in postings; check the rules where you hire.";
export const PAY_RULES_NOTE = "Salary-range posting rules differ by state and city and change often. Orion Placement does not provide legal advice; confirm requirements with the relevant state labor department or counsel before publishing a job.";

const an = (s: string) => (/^[aeiou]/i.test(s) ? "an" : "a");

export function buildKit(input: KitInput, data: ToolData) {
  const role = data.roles.find((r) => r.slug === input.role)!;
  const exp = data.expBands.find((b) => b.key === input.seniority)!;
  const city = data.cities.find((c) => c.slug === input.city);
  const kit = ROLE_KITS[role.slug];
  const kind = role.kind;
  const base = kind === "attorney" ? attorneyDuties : kind === "paralegal" ? paralegalDuties : assistantDuties;
  const duties = [...base, ...kit.duties];
  const firmName = input.firm.trim() || "[Your firm]";
  const title = `${role.name} (${exp.label})`;

  const band = city ? data.bands[city.slug]?.[role.slug] : undefined;
  const pay = band ? `Base salary range: ${range(band[input.seniority as "b1"] as [number, number])}` : "Base salary range: [add your range]";

  const requirements =
    kind === "attorney"
      ? [`Admission to the bar in good standing in ${city ? city.state + " (or the state where the role is based)" : "[state]"}.`, `${exp.label} of experience as ${an(role.short)} ${role.short}.`]
      : kind === "paralegal"
        ? ["[State your education requirement, for example an associate's degree or a paralegal certificate.]", `${exp.label} of experience as ${an(role.short)} ${role.short}.`]
        : ["[State your education requirement.]", `${exp.label} of experience as ${an(role.short)} ${role.short}.`];
  requirements.push(`Skills: ${kit.skills.join(", ")}.`);

  const arrangement =
    input.arrangement === "on-site"
      ? `This is an on-site position${city ? ` in our ${city.name} office` : " at [office address]"}.`
      : input.arrangement === "hybrid"
        ? `This is a hybrid position: [number] days a week in our ${city ? city.name : "[city]"} office.`
        : "This position is remote. [List the states where you can hire.]";

  const jd = [
    title,
    "",
    "About the role",
    `${firmName} is hiring ${an(role.short)} ${role.short}${city ? ` in ${city.name}` : ""}. ${kit.summary}`,
    "",
    "Responsibilities",
    ...duties.map((d) => `- ${d}`),
    "",
    "Requirements",
    ...requirements.map((d) => `- ${d}`),
    "",
    "Compensation",
    pay,
    PAY_NOTICE,
    "",
    "Work arrangement",
    arrangement,
    "",
    "Equal opportunity",
    "[Your firm's equal opportunity statement]",
  ].join("\n");

  const core = kind === "attorney" ? attorneyCore : supportCore;
  const groups: string[] = [];
  for (const c of core) if (!groups.includes(c.g)) groups.push(c.g);
  let n = 0;
  const lines: string[] = ["Ask every candidate for this role the same questions, in the same order.", ""];
  for (const g of groups) {
    lines.push(g);
    for (const c of core.filter((x) => x.g === g)) lines.push(`${++n}. ${c.q}`);
    lines.push("");
  }
  lines.push(`About this role (${role.name.toLowerCase()})`);
  for (const q of kit.flavor) lines.push(`${++n}. ${q}`);
  const questions = lines.join("\n");

  const rows: ScoreRow[] = [...(kind === "attorney" ? attorneyCompetencies : supportCompetencies), ...kit.competencies];

  const offer = [
    `Offer outline: ${title}`,
    "This is an outline, not legal advice. Have your counsel review your offer letter.",
    "",
    ...OFFER_SECTIONS.map(([h, t], i) => `${i + 1}. ${h}\n   ${t}${h === "Compensation" ? ` ${pay}.` : ""}`),
  ].join("\n");

  return { title, jd, questions, rows, offer, hasBand: !!band };
}

const csv = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export function scorecardCsv(rows: ScoreRow[], scores: string[], notes: string[]): string {
  const head = ["Competency", "What to look for", "Weight", "Score (1-5)", "Notes"].map(csv).join(",");
  const body = rows.map((r, i) => [r.k, r.hint, r.w, scores[i] || "", notes[i] || ""].map(csv).join(","));
  const total = weighted(rows, scores);
  return [head, ...body, ["Weighted score (out of 5)", "", rows.reduce((a, r) => a + r.w, 0), total === null ? "" : total.toFixed(1), ""].map(csv).join(",")].join("\n");
}

export function weighted(rows: ScoreRow[], scores: string[]): number | null {
  let sum = 0;
  let w = 0;
  rows.forEach((r, i) => {
    const s = Number(scores[i]);
    if (s >= 1 && s <= 5 && r.w > 0) {
      sum += s * r.w;
      w += r.w;
    }
  });
  return w > 0 ? sum / w : null;
}
