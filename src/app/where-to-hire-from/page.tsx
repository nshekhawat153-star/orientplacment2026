import { guideMetadata } from "@/components/guide/metadata";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { meta } from "@/data/whereToHire";

// One short screen: the resource is emailed to the visitor (built in src/lib/resource-email.ts from the site data).
// The earlier long-form page content is no longer shown; its data and components are kept in the repo.
export const metadata = guideMetadata({
  ...meta,
  description: "Tell us who you're hiring and we'll email you where to find them: law schools, bar associations, paralegal programs and lateral sources.",
});

export default function WhereToHireFromPage() {
  return <ResourcePage id="hire" />;
}
