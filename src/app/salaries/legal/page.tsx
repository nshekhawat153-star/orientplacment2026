import { SALARY_GUIDES } from "@/data/pay/pages";
import { SalaryGuideView } from "@/components/hiring/ToolPages";
import { toolMetadata } from "@/components/hiring/toolMetadata";

export const metadata = toolMetadata(SALARY_GUIDES.legal.meta, "salary", "legal");

export default function Page() {
  return <SalaryGuideView industry="legal" />;
}
