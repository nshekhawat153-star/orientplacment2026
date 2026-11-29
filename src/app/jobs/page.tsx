import { Metadata } from "next";
import React, { Suspense } from "react";
import { JobsSearchClient } from "./JobsSearchClient";

export const metadata: Metadata = {
  title: "Attorney & Paralegal Jobs in Texas | Orion Placement",
  description:
    "Attorney and paralegal jobs across Texas, with pay shown. Browse open positions at small and mid-size law firms, or submit your resume in confidence.",
  alternates: {
    canonical: "https://www.orionplacement.com/jobs",
  },
};

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "80px 20px", textAlign: "center", color: "#666" }}>
          Loading open positions...
        </div>
      }
    >
      <JobsSearchClient />
    </Suspense>
  );
}

