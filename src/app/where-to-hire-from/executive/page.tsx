import { guideFor } from "@/data/hiring";
import { GuidePageView } from "@/components/hiring/HiringPages";
import { hiringMetadata } from "@/components/hiring/metadata";

export const metadata = hiringMetadata(guideFor("hire", "executive").meta, "hire", "executive");

export default function Page() {
  return <GuidePageView side="hire" industry="executive" />;
}
