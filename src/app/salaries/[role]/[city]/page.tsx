import type { Metadata } from "next";
import { bands, findRole, findCity } from "@/data";
import SalaryLeafClient from "./SalaryLeafClient";

export async function generateStaticParams() {
  const params: { role: string; city: string }[] = [];
  for (const [city, roleMap] of Object.entries(bands)) {
    for (const role of Object.keys(roleMap)) {
      params.push({ role, city });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string; city: string }>;
}): Promise<Metadata> {
  const { role, city } = await params;
  const r = findRole(role);
  const c = findCity(city);
  if (!r || !c) {
    return {
      title: "Attorney & Paralegal Salaries | Orion Placement",
      description:
        "See what attorneys and paralegals earn at small and mid-size law firms, based on verified pay bands.",
    };
  }
  const titles = [
    `${r.name} salary in ${c.name}, ${c.state} | Orion Placement`,
    `${r.name} salary in ${c.name} | Orion Placement`,
    `${r.name} salary in ${c.name} | Orion`,
  ];
  const article = /^[aeiou]/i.test(r.short) ? "an" : "a";
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `What ${article} ${r.short} earns in ${c.name}, ${c.stateName}, by years of experience. Verified base pay bands from small and mid-size firms.`,
    alternates: { canonical: `https://www.orionplacement.com/salaries/${role}/${city}` },
  };
}

export default async function SalaryLeafPage({
  params,
}: {
  params: Promise<{ role: string; city: string }>;
}) {
  const { role, city } = await params;
  return <SalaryLeafClient roleParam={role} cityParam={city} />;
}
