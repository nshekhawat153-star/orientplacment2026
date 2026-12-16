// Input checks shared by the salary and kit server actions and the lead API. Same rules as the lead specs in lead.ts.
import { US_CITY_OPTIONS } from "@/data/usCities";
import type { Arrangement, Industry, Seniority } from "@/data/hiring/types";

const CITY_VALUES = new Set(US_CITY_OPTIONS.map((o) => o.value));
const INDUSTRIES = ["legal", "finance", "executive"];
const SENIORITIES = ["entry", "mid", "senior"];
const ARRANGEMENTS = ["on-site", "hybrid", "remote"];

const oneLine = (v: string) => v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();

export function cleanRole(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = oneLine(v);
  return t && t.length <= 120 ? t : null;
}

export function parseSalaryInput(raw: unknown): { audience: "hiring" | "self"; industry: Industry; role: string; seniority: Seniority; city: string; currentBase?: number } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const role = cleanRole(r.role);
  if (!role || !INDUSTRIES.includes(String(r.industry)) || !SENIORITIES.includes(String(r.seniority))) return null;
  if (typeof r.city !== "string" || !CITY_VALUES.has(r.city)) return null;
  const audience = r.audience === "self" ? "self" : r.audience === "hiring" ? "hiring" : null;
  if (!audience) return null;
  let currentBase: number | undefined;
  if (r.currentBase !== undefined && r.currentBase !== null && r.currentBase !== "") {
    if (audience !== "self" || typeof r.currentBase !== "number" || !Number.isFinite(r.currentBase) || r.currentBase <= 0 || r.currentBase > 5_000_000) return null;
    currentBase = r.currentBase;
  }
  return { audience, industry: r.industry as Industry, role, seniority: r.seniority as Seniority, city: r.city, ...(currentBase ? { currentBase } : {}) };
}

export function parseKitInput(raw: unknown): { industry: Industry; role: string; seniority: Seniority; arrangement: Arrangement; city?: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const role = cleanRole(r.role);
  if (!role || !INDUSTRIES.includes(String(r.industry)) || !SENIORITIES.includes(String(r.seniority)) || !ARRANGEMENTS.includes(String(r.arrangement))) return null;
  let city: string | undefined;
  if (r.city !== undefined && r.city !== null && r.city !== "") {
    if (typeof r.city !== "string" || !CITY_VALUES.has(r.city)) return null;
    city = r.city;
  }
  return { industry: r.industry as Industry, role, seniority: r.seniority as Seniority, arrangement: r.arrangement as Arrangement, ...(city ? { city } : {}) };
}
