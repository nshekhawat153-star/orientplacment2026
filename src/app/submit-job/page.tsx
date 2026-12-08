import type { Metadata } from "next";
import { SubmitJobClient } from "./SubmitJobClient";

export const metadata: Metadata = {
  title: "Post a Free Job | Legal, Finance & Executive Hiring | Orion",
  description:
    "Post a job for free. Tell us about your legal, finance or leadership position and we'll send candidates who fit. No upfront fees: you only pay if you hire.",
  alternates: { canonical: "https://www.orionplacement.com/submit-job" },
};

export default function SubmitJobPage() {
  return <SubmitJobClient />;
}
