import { guideMetadata } from "@/components/guide/metadata";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { meta } from "./content";

// One short screen: the resource is emailed to the visitor (built in src/lib/resource-email.ts from the site data).
// The earlier long-form page content is no longer shown; its data and components are kept in the repo.
export const metadata = guideMetadata({
  ...meta,
  description: "Tell us your practice area and city and our team will email you a confidential list of law firms that fit, plus questions to ask. Free for candidates.",
});

export default function BestLawFirmsPage() {
  return <ResourcePage id="firms" />;
}
