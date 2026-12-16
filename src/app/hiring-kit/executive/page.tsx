import { KIT_GUIDES } from "@/data/pay/pages";
import { KitGuideView } from "@/components/hiring/ToolPages";
import { toolMetadata } from "@/components/hiring/toolMetadata";

export const metadata = toolMetadata(KIT_GUIDES.executive.meta, "kit", "executive");

export default function Page() {
  return <KitGuideView industry="executive" />;
}
