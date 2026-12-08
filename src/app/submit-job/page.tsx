import type { Metadata } from "next";
import { SubmitJobClient } from "./SubmitJobClient";

export const metadata: Metadata = {
  title: "Get Candidates for Your Exact Needs | Orion Placement",
  description:
    "Can't find the right fit in our candidate search? Share your job description and we'll find candidates for your exact needs. No upfront fees.",
  alternates: { canonical: "https://www.orionplacement.com/submit-job" },
};

export default function SubmitJobPage() {
  return <SubmitJobClient />;
}
