import type { Metadata } from "next";
import { SubmitJobClient } from "./SubmitJobClient";

export const metadata: Metadata = {
  title: "Custom Candidate Search for Hard-to-Fill Roles | Orion",
  description:
    "Can't find the right fit in our candidate search? Start a custom search: share your job description and we'll find candidates who match. No upfront fees.",
  alternates: { canonical: "https://www.orionplacement.com/submit-job" },
};

export default function SubmitJobPage() {
  return <SubmitJobClient />;
}
