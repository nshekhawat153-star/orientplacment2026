import type { Metadata } from "next";
import { jobs, bands, roles, cities, findRole, findCity } from "@/data";
import JobsClient from "./client";

export async function generateStaticParams() {
  const pairs = new Set<string>();
  for (const j of jobs) pairs.add(`${j.role}:::${j.city}`);
  for (const [c, rMap] of Object.entries(bands)) {
    for (const r of Object.keys(rMap)) {
      pairs.add(`${r}:::${c}`);
    }
  }
  for (const r of roles) pairs.add(`${r.slug}:::houston-tx`);
  for (const c of cities) pairs.add(`estate-planning-attorney:::${c.slug}`);

  return Array.from(pairs).map((p) => {
    const [role, city] = p.split(":::");
    return { role, city };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string; city: string }>;
}): Promise<Metadata> {
  const { role, city } = await params;
  const r = findRole(role);
  const c = findCity(city);
  if (!r && c) {
    const label = role
      .split("-")
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const labelName = label.charAt(0).toUpperCase() + label.slice(1);
    const unknownTitles = [
      `${labelName} jobs in ${c.name}, ${c.state} | Orion Placement`,
      `${labelName} jobs in ${c.name} | Orion Placement`,
      `${labelName} jobs in ${c.name} | Orion`,
    ];
    return {
      title:
        unknownTitles.find((t) => t.length <= 60) ||
        unknownTitles[unknownTitles.length - 1],
      description: `Browse ${label} open positions in ${c.name}, ${c.stateName}, with pay shown. Submit your resume.`,
    };
  }
  if (!r || !c) {
    return {
      title: "Attorney & Paralegal Jobs | Orion Placement",
      description:
        "Attorney and paralegal jobs at small and mid-size law firms, with pay shown. Submit your resume.",
    };
  }
  const titles = [
    `${r.name} jobs in ${c.name}, ${c.state} | Orion Placement`,
    `${r.name} jobs in ${c.name} | Orion Placement`,
    `${r.name} jobs in ${c.name} | Orion`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `Browse ${r.short} open positions in ${c.name}, ${c.stateName}, with pay shown. Submit your resume.`,
  };
}

export default async function JobsPage({
  params,
}: {
  params: Promise<{ role: string; city: string }>;
}) {
  const { role, city } = await params;
  return <JobsClient roleParam={role} cityParam={city} />;
}
