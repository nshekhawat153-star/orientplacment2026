// The four guides of one industry (where to post, where to hire from, salary guide, hiring kit) as card data.
// One source for the /resources hub, the industry pages' guides segment and the "More guides" cards on a guide page.
// Kept free of the BLS and kit data so client components can import it.
import { GUIDE_CARD_TITLES, GUIDE_SLUGS } from "@/data/hiring/guides";
import type { Industry } from "@/data/hiring/types";
import { GUIDE_PHOTO, type Photo } from "./photos";
import { TOOL_GUIDE_PHOTO } from "./toolPhotos";

export type GuideTool = "post" | "hire" | "salary" | "kit";
export type GuideLink = { id: string; tool: GuideTool; industry: Industry; href: string; title: string; line: string; /** A fuller one-sentence description, used on the "More guides" cards. */ blurb: string; cta: string; sideLabel: string; photo: Photo };

const INDUSTRY_NAME: Record<Industry, string> = { legal: "Legal", finance: "Finance and accounting", executive: "Executive" };

const LINES: Record<GuideTool, Record<Industry, string>> = {
  post: { legal: "Attorney, paralegal and legal staff boards.", finance: "CPA societies, audit and finance boards.", executive: "Boards and networks for senior leaders." },
  hire: { legal: "Law schools, bars and paralegal programs.", finance: "Accounting programs, CPA societies and alumni.", executive: "Peer networks, boards and search." },
  salary: { legal: "Paralegal, attorney and general counsel pay, with the source of every figure.", finance: "Accountant, controller and CFO pay by level and metro.", executive: "CEO, COO, CFO and VP pay by role and company size." },
  kit: { legal: "Paralegal and attorney job descriptions, interview questions and a scorecard.", finance: "Controller and accountant job descriptions, interview questions and a scorecard.", executive: "CEO, COO and CFO job descriptions, interview questions and a scorecard." },
};

const BLURBS: Record<GuideTool, Record<Industry, string>> = {
  post: {
    legal: "Attorney, paralegal and legal staff boards, with the price each one publishes.",
    finance: "CPA societies, audit and finance boards, with the price each one publishes.",
    executive: "Executive boards, and the networks that often work better, with prices where they are published.",
  },
  hire: {
    legal: "Law schools, bar groups and paralegal programs, and how to reach each one.",
    finance: "Accounting programs, CPA societies and alumni, and how to reach each one.",
    executive: "Peer networks, boards and search firms, and how to approach senior leaders.",
  },
  salary: {
    legal: "Paralegal, attorney and general counsel pay by level and city, with the source of every figure.",
    finance: "Accountant, controller and CFO pay by level and city, with the source of every figure.",
    executive: "CEO, COO, CFO and VP pay by role and company size, with the source of every figure.",
  },
  kit: {
    legal: "Paralegal and attorney job descriptions, interview questions, a scorecard and what not to ask.",
    finance: "Controller and accountant job descriptions, interview questions, a scorecard and what not to ask.",
    executive: "CEO, COO and CFO job descriptions, interview questions, a scorecard and what not to ask.",
  },
};

const PREFIX: Record<GuideTool, string> = { post: "/where-to-post-a-job", hire: "/where-to-hire-from", salary: "/salaries", kit: "/hiring-kit" };
const CTA: Record<GuideTool, string> = { post: "See the guide", hire: "See the guide", salary: "See the salary guide", kit: "See the hiring kit" };
const SIDE: Record<GuideTool, string> = { post: "Where to post", hire: "Where to hire from", salary: "Salary guide", kit: "Hiring kit" };
export const TOOL_ORDER: GuideTool[] = ["post", "hire", "salary", "kit"];

export function guideLink(tool: GuideTool, industry: Industry): GuideLink {
  const title =
    tool === "post" || tool === "hire" ? GUIDE_CARD_TITLES[tool][industry] : `${INDUSTRY_NAME[industry]} ${tool === "salary" ? "salary guide" : "hiring kit"}`;
  const photo = tool === "post" || tool === "hire" ? GUIDE_PHOTO[tool][industry] : TOOL_GUIDE_PHOTO[tool][industry];
  return { id: `${tool}-${industry}`, tool, industry, href: `${PREFIX[tool]}/${GUIDE_SLUGS[industry]}`, title, line: LINES[tool][industry], blurb: BLURBS[tool][industry], cta: CTA[tool], sideLabel: SIDE[tool], photo };
}

/** The four guides for one industry, in page order. */
export const guideLinks = (industry: Industry): GuideLink[] => TOOL_ORDER.map((t) => guideLink(t, industry));
/** The other three guides of the SAME industry (never another industry). */
export const relatedGuides = (tool: GuideTool, industry: Industry): GuideLink[] => TOOL_ORDER.filter((t) => t !== tool).map((t) => guideLink(t, industry));
