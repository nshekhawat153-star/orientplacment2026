import { guideFor } from "@/data/hiring";
import { GuidePageView } from "@/components/hiring/HiringPages";
import { hiringMetadata } from "@/components/hiring/metadata";

export const metadata = hiringMetadata(guideFor("post", "legal").meta, "post", "legal");

export default function Page() {
  return <GuidePageView side="post" industry="legal" />;
}
