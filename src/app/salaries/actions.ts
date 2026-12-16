"use server";
// Computes the salary boxes on the server so the BLS data never ships to the browser.
import { computeSalaryResult, type SalaryResult } from "@/data/pay/result";
import { parseSalaryInput } from "@/lib/tool-input";

export async function getSalaryResult(raw: unknown): Promise<SalaryResult | null> {
  const input = parseSalaryInput(raw);
  return input ? computeSalaryResult(input) : null;
}
