import type { Metadata } from "next";
import { UploadResumeClient } from "./UploadResumeClient";

export const metadata: Metadata = {
  title: "Submit Your Resume in Confidence | Orion Placement",
  description:
    "Submit your resume in confidence. Firms see a redacted resume, never your name. See Texas legal open positions with the pay shown. Free for candidates.",
  alternates: { canonical: "https://www.orionplacement.com/upload-resume" },
};

export default function UploadResumePage() {
  return <UploadResumeClient />;
}
