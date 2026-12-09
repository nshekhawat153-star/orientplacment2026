import { guideMetadata } from "@/components/guide/metadata";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { meta } from "./content";

// One short screen: the resource is emailed to the visitor (built in src/lib/resource-email.ts from the site data).
// The earlier long-form page content is no longer shown; its data and components are kept in the repo.
export const metadata = guideMetadata({
  ...meta,
  description: "Tell us the role, city and years of experience and we'll email you the attorney or paralegal pay band, from Orion placement data. Free.",
});

export default function SalariesPage() {
  return <ResourcePage id="salary" />;
}
