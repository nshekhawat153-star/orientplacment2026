import { guideMetadata } from "@/components/guide/metadata";
import { ResourcePage } from "@/components/resources/ResourcePage";
import { meta } from "@/data/whereToPost";

// One short screen: the resource is emailed to the visitor (built in src/lib/resource-email.ts from the site data).
// The earlier long-form page content is no longer shown; its data and components are kept in the repo.
export const metadata = guideMetadata({
  ...meta,
  description: "Tell us who you're hiring and we'll email you the legal job boards that fit, from LinkedIn and Indeed to bar association boards, with published prices.",
});

export default function WhereToPostAJobPage() {
  return <ResourcePage id="post" />;
}
