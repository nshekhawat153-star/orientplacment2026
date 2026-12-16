// Shared navigation link data. Used by Header.tsx (client) and the hub pages (server).
export type NavLink = { label: string; href: string; desc?: string; icon?: string };

export const FIRM_HIRE: NavLink[] = [
  { label: "Find candidates", href: "/find-candidates", desc: "Describe your open position, see candidates", icon: "search" },
  { label: "Start a custom search", href: "/submit-job", desc: "Specific needs? Send your job description to our team", icon: "post" },
  { label: "Fees and guarantee", href: "/fees", desc: "No upfront fees, 90-day replacement guarantee", icon: "shield" },
];

export const INDUSTRY_LINKS: NavLink[] = [
  { label: "Legal", href: "/industries/legal", desc: "Attorneys and paralegals for law firms", icon: "briefcase" },
  { label: "Finance", href: "/industries/finance", desc: "Finance and accounting professionals", icon: "chart" },
  { label: "Executives", href: "/industries/executives", desc: "Senior leadership searches", icon: "users" },
];

export const FIRM_TOOLS: NavLink[] = [
  { label: "Legal hiring guides", href: "/resources#legal", desc: "Pay, job boards, sources and a hiring kit for law firms", icon: "briefcase" },
  { label: "Finance and accounting guides", href: "/resources#finance", desc: "Pay, job boards, sources and a hiring kit for finance teams", icon: "chart" },
  { label: "Executive guides", href: "/resources#executive", desc: "Pay, job boards, sources and a hiring kit for senior hires", icon: "users" },
  { label: "All resources", href: "/resources", desc: "Every guide in one place", icon: "doc" },
];

export const CAND_LINKS: NavLink[] = [
  { label: "Open jobs", href: "/jobs", desc: "Open roles, pay on every listing", icon: "briefcase" },
  { label: "Salary check", href: "/salary-check", desc: "Compare your pay for your role and state", icon: "chart" },
];
