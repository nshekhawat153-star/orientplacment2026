import type { Metadata } from "next";
import { SubmitJobClient } from "./SubmitJobClient";

export const metadata: Metadata = {
  title: "Submit an Open Position | Orion Placement",
  description:
    "Submit an open position for an attorney or paralegal. Free to post, non-exclusive, on a contingency basis with no upfront fees. You only pay if you hire.",
  alternates: { canonical: "https://www.orionplacement.com/submit-job" },
};

export default function SubmitJobPage() {
  return <SubmitJobClient />;
}
