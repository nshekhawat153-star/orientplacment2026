import type { Industry } from "@/data/hiring/types";
import type { Photo } from "./photos";

export type ToolId = "salary" | "kit";

/** Each guide has its own photo (credits: public/images/hiring/CREDITS.md). */

export const TOOL_GUIDE_PHOTO: Record<ToolId, Record<Industry, Photo>> = {
  salary: {
    legal: { src: "/images/hiring/salary-legal.jpg", alt: "A white stone courthouse with columns and a green copper dome under a blue sky", w: 1600, h: 2400 },
    finance: { src: "/images/hiring/salary-finance.jpg", alt: "A scientific calculator and a mechanical pencil resting on handwritten notes", w: 1600, h: 1067 },
    executive: { src: "/images/hiring/salary-executive.jpg", alt: "A city skyline at dusk seen across the water, with lit towers", w: 1600, h: 1200 },
  },
  kit: {
    legal: { src: "/images/hiring/kit-legal.jpg", alt: "A wooden gavel and a closed book on a dark surface", w: 1600, h: 1067 },
    finance: { src: "/images/hiring/kit-finance.jpg", alt: "A blank spiral notebook with a pen on a striped fabric surface", w: 1600, h: 1067 },
    executive: { src: "/images/hiring/kit-executive.jpg", alt: "An oval wooden conference table with chairs in an empty meeting room", w: 1600, h: 1067 },
  },
};
