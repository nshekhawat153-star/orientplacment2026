import { Suspense } from "react";
import { HiringKitClient } from "./HiringKitClient";
import { findRole } from "@/data";

export function generateStaticParams() {
  return [{ role: "estate-planning-attorney" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  const r = findRole(role);
  const name = r ? r.name : "Estate planning attorney";
  const lower = name.toLowerCase();
  const article = /^[aeiou]/i.test(name) ? "an" : "a";
  const display = name.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
  const titles = [
    `How to Hire ${article} ${display} | Hiring Kit`,
    `Hire ${article} ${display} | Hiring Kit`,
    `Hire ${article} ${display}`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `How to hire ${article} ${lower}: an editable job description, interview questions, a scorecard, an offer-letter outline and pay models.`,
  };
}

export default async function HiringKitPage({
  params
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;

  return (
    <Suspense fallback={null}>
      <HiringKitClient roleParam={role} />
    </Suspense>
  );
}
