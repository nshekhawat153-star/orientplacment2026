import { Suspense } from "react";
import { WhereToHireClient } from "./WhereToHireClient";
import { findCity } from "@/data";

export function generateStaticParams() {
  return [{ city: "houston-tx" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const c = findCity(city);
  const name = c ? c.name : "Houston";
  const titles = [
    `Where to Hire Attorneys in ${name} | Orion Placement`,
    `Where to Hire Attorneys in ${name} | Orion`,
    `Hire Attorneys in ${name} | Orion`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `Where to hire attorneys in ${name}: law schools, paralegal programmes and bar groups, who to contact and when. Plus lateral candidates open to a move.`,
  };
}

export default async function WhereToHirePage({
  params
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;

  return (
    <Suspense fallback={null}>
      <WhereToHireClient cityParam={city} />
    </Suspense>
  );
}
