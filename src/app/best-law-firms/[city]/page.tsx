import { Suspense } from "react";
import { BestFirmsClient } from "./BestFirmsClient";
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
    `Best Small Law Firms to Work For in ${name} | Orion`,
    `Best Small Law Firms in ${name} | Orion`,
    `Best Small Law Firms in ${name}`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `Small and mid-size ${name} law firms by practice area, judged on focus, published pay, on-site or hybrid and public reviews. Criteria stated up front.`,
  };
}

export default async function BestLawFirmsPage({
  params
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;

  return (
    <Suspense fallback={null}>
      <BestFirmsClient cityParam={city} />
    </Suspense>
  );
}
