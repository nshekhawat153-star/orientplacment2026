import { guideMetadata } from "@/components/guide/metadata";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { meta } from "./content";

// One short screen: the resource is emailed to the visitor (built in src/lib/resource-email.ts from the site data).
// The earlier long-form page content is no longer shown; its data and components are kept in the repo.
export const metadata = guideMetadata({
  ...meta,
  description: "Pick a role and we'll email you a free job description, interview questions, scorecard and offer outline for attorneys and paralegals.",
});

export default function HiringKitPage() {
  return <ResourcePage id="kit" />;
}
