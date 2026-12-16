import { guideFor } from "@/data/hiring";
import { GuidePageView } from "@/components/hiring/HiringPages";
import { hiringMetadata } from "@/components/hiring/metadata";

export const metadata = hiringMetadata(guideFor("hire", "finance").meta, "hire", "finance");

export default function Page() {
  return <GuidePageView side="hire" industry="finance" />;
}
