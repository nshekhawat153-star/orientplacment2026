import type { Metadata } from "next";
import { UploadResumeClient } from "./UploadResumeClient";

export const metadata: Metadata = {
  title: "Submit Your Resume | Orion Placement",
  description:
    "Submit your resume and our team will match you to legal open positions with the pay shown. Free for candidates.",
  alternates: { canonical: "https://www.orionplacement.com/upload-resume" },
};

export default function UploadResumePage() {
  return <UploadResumeClient />;
}
