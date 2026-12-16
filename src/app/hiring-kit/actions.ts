"use server";
// Builds the kit preview on the server so the kit and salary data stay out of the browser bundle.
import { kitView } from "@/data/kits/view";
import { parseKitInput } from "@/lib/tool-input";

export type KitPreview = {
  role: string;
  title: string;
  familyLabel: string;
  summary: string;
  duties: string[];
  questions: string[];
  criteria: string[];
};

export async function getKitPreview(raw: unknown): Promise<KitPreview | null> {
  const input = parseKitInput(raw);
  if (!input) return null;
  const k = kitView(input);
  return { role: k.role, title: k.title, familyLabel: k.familyLabel, summary: k.summary, duties: k.duties.slice(0, 4), questions: k.questions.slice(0, 3), criteria: k.scorecard.map((s) => s.criterion) };
}
