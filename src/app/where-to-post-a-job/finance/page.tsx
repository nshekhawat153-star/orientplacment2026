import { guideFor } from "@/data/hiring";
import { GuidePageView } from "@/components/hiring/HiringPages";
import { hiringMetadata } from "@/components/hiring/metadata";

export const metadata = hiringMetadata(guideFor("post", "finance").meta, "post", "finance");

export default function Page() {
  return <GuidePageView side="post" industry="finance" />;
}
