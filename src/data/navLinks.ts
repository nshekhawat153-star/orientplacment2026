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
  { label: "Salary guides", href: "/salaries", desc: "Pay bands by practice, city and years", icon: "chart" },
  { label: "Hiring kits", href: "/hiring-kit", desc: "Job description, questions, scorecard", icon: "doc" },
  { label: "Where to post a job", href: "/where-to-post-a-job", desc: "Legal job boards compared", icon: "megaphone" },
  { label: "Where to hire from", href: "/where-to-hire-from", desc: "Law schools, programs and bar groups", icon: "school" },
];

export const CAND_LINKS: NavLink[] = [
  { label: "Open jobs", href: "/jobs", desc: "Confidential roles, pay on every listing", icon: "briefcase" },
  { label: "Submit your resume", href: "/upload-resume", desc: "See matching roles, in confidence", icon: "doc" },
  { label: "Check your salary", href: "/salary-check", desc: "Your base against your city and level", icon: "chart" },
  { label: "Best firms to work for", href: "/best-law-firms", desc: "Firms that publish their pay", icon: "star" },
];
