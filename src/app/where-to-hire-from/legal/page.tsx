import { guideFor } from "@/data/hiring";
import { GuidePageView } from "@/components/hiring/HiringPages";
import { hiringMetadata } from "@/components/hiring/metadata";

export const metadata = hiringMetadata(guideFor("hire", "legal").meta, "hire", "legal");

export default function Page() {
  return <GuidePageView side="hire" industry="legal" />;
}
