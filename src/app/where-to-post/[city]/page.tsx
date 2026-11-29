import { Suspense } from "react";
import { WhereToPostClient } from "./WhereToPostClient";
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
    `Where to Post a Legal Job in ${name} | Job Boards`,
    `Post a Legal Job in ${name} | Job Boards`,
    `Post a Legal Job in ${name} | Orion`,
  ];
  return {
    title: titles.find((t) => t.length <= 60) || titles[titles.length - 1],
    description: `Post an open position in ${name}: bar career centers, law school boards, LinkedIn and Indeed, compared on cost, reach and time to first applicant.`,
  };
}

export default async function WhereToPostPage({
  params
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;

  return (
    <Suspense fallback={null}>
      <WhereToPostClient cityParam={city} />
    </Suspense>
  );
}
