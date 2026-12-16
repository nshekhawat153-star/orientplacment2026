import { KIT_GUIDES } from "@/data/pay/pages";
import { KitGuideView } from "@/components/hiring/ToolPages";
import { toolMetadata } from "@/components/hiring/toolMetadata";

export const metadata = toolMetadata(KIT_GUIDES.legal.meta, "kit", "legal");

export default function Page() {
  return <KitGuideView industry="legal" />;
}
