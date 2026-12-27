import { Metadata } from "next";
import { JobsSearchClient } from "./JobsSearchClient";

export const metadata: Metadata = {
  title: "Attorney & Paralegal Jobs Nationwide | Orion Placement",
  description:
    "Attorney and paralegal jobs across the country, with pay shown when the firm shares it. Browse open positions at law firms, or submit your resume.",
  alternates: {
    canonical: "https://www.orionplacement.com/jobs",
  },
};

export default function JobsPage() {
  return <JobsSearchClient />;
}
