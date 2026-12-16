// All visible page copy for the six where-to-post and where-to-hire industry guides. Pages import copy from here only.
// Voice: docs/voice-and-terms-guide.md and .claude/skills/orion-website-content/SKILL.md. No "free", no fee numbers, no phone numbers.
import type { Industry, Side } from "./types";

export const SITE_URL = "https://www.orionplacement.com";
export const PRICES_CHECKED_DISPLAY = "December 15, 2026";
export const PRICE_LINE = `Prices checked ${PRICES_CHECKED_DISPLAY} on each organization's own page; confirm before you pay.`;

export type Faq = { q: string; a: string };
export type PickLine = { id: string; line: string };
export type Meta = { title: string; description: string; path: string };

export type Closing = {
  heading: string;
  body: string;
  checklist: string[];
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

export const CLOSING: Closing = {
  heading: "Rather we find the candidates for you?",
  body: "Tell us about your open position and we'll take it from there.",
  checklist: ["No upfront fees", "90-day replacement guarantee", "Non-exclusive", "Direct hire only"],
  primary: { label: "Find candidates", href: "/find-candidates" },
  secondary: { label: "Start a custom search", href: "/submit-job" },
};

export const FORM_COPY = {
  post: { kicker: "Your top 3", heading: "Where should your opening go?", sub: "Tell us the role and we'll show your top 3 places." },
  hire: { kicker: "Your top 3", heading: "Who are you looking for?", sub: "Tell us who you need and we'll show where to look." },
};

// ---------------------------------------------------------------------------
// Industry guides (the four hub pages were removed, feature 29; /resources is the only hub)
// ---------------------------------------------------------------------------
export const PAY_LAWS_COPY = {
  heading: "Show the pay *where the law asks*",
  intro: "Some states ask for a pay range in every posting. These are the ones we confirmed on official pages.",
};

export type GuideSection = { family: string; heading: string; intro: string };

export type GuidePage = {
  side: Side;
  industry: Industry;
  slug: string;
  meta: Meta;
  hero: { h1: string; lead: string; photoBrief: string };
  shortAnswer: { heading: string; intro: string; picks: PickLine[] };
  sections: GuideSection[];
  /** Post guides: price comparison note. */
  priceNote?: { heading: string; body: string[] };
  /** Hire guides: reaching people who aren't applying. */
  passive?: { heading: string; body: string[]; tips: string[] };
  stat?: string;
  /** Post guides: the pay-in-postings table (src/data/hiring/payLaws.ts) with its heading and intro. */
  payLaws?: { heading: string; intro: string };
  faq: Faq[];
  closing: Closing;
};

export const GUIDE_SLUGS: Record<Industry, string> = { legal: "legal", finance: "accounting-finance", executive: "executive" };
export const guidePath = (side: Side, industry: Industry) =>
  `/${side === "post" ? "where-to-post-a-job" : "where-to-hire-from"}/${GUIDE_SLUGS[industry]}`;

export const GUIDE_CARD_TITLES: Record<Side, Record<Industry, string>> = {
  post: { legal: "Legal job boards", finance: "Accounting and finance job boards", executive: "Executive job boards" },
  hire: { legal: "Hiring attorneys and paralegals", finance: "Hiring accountants and finance leaders", executive: "Finding executives" },
};

const POST_PRICE_BODY = [
  "Some boards publish a price. For the rest, the row says to see current rates.",
];

export const POST_LEGAL: GuidePage = {
  side: "post",
  industry: "legal",
  slug: "legal",
  meta: {
    title: "Legal Job Boards: Attorney and Paralegal Prices | Orion",
    description:
      "Compare legal job boards for attorneys, paralegals and legal staff. See where each one reaches and the price it publishes, checked on its own page.",
    path: "/where-to-post-a-job/legal",
  },
  hero: {
    h1: "Legal job boards: where attorneys and paralegals actually look",
    lead: "An empty seat at a law firm weighs on everyone. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right board matters. Here is where each kind of legal hire reads job posts, and what each board charges.",
    photoBrief: "Law library shelves or courthouse columns, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Start with a bar or practice-area board, add LinkedIn and Indeed, and use NALA for paralegals.",
    picks: [
      { id: "state-bar-board", line: "Reaches lawyers licensed in your state." },
      { id: "nala-career-center", line: "Reaches paralegals. No cost to post." },
      { id: "linkedin-indeed", line: "Broad reach, with a budget if you need it." },
    ],
  },
  sections: [
    { family: "associate", heading: "Attorney *job boards*", intro: "Practice-area boards reach lawyers who do your kind of work. State bar boards reach lawyers who can practice where you are." },
    { family: "senior-attorney", heading: "Senior attorneys and *partners*", intro: "Experienced lawyers are mostly employed. A board adds visibility, but a recruiter or an introduction usually does the work." },
    { family: "in-house", heading: "In-house and *corporate counsel*", intro: "In-house lawyers have their own communities. Pick the one that matches the role." },
    { family: "paralegal", heading: "Paralegal *job boards*", intro: "Paralegal groups read their own boards, and some cost nothing to post on." },
    { family: "legal-staff", heading: "Legal secretaries and *firm staff*", intro: "Support roles draw many applicants, so a local or general board works well." },
    { family: "clerk", heading: "Law clerks and *new graduates*", intro: "Law schools and campus platforms reach students and new graduates. Each school is a separate post." },
    { family: "legal-ops", heading: "Legal operations and *litigation support*", intro: "These roles are often remote, so national boards fit." },
  ],
  priceNote: {
    heading: "How the *prices work*",
    body: [
      "Many bar and practice-area boards charge members less. Non-members pay a higher rate, and some boards charge everyone the same.",
      ...POST_PRICE_BODY,
    ],
  },
  payLaws: PAY_LAWS_COPY,
  faq: [
    { q: "Where do I post an attorney job?", a: "Start with the board for your practice area, such as DRI for defense or AILA for immigration. Add your state bar's board, LinkedIn and Indeed. The table above shows prices where boards publish them." },
    { q: "Which job boards should I use for paralegals?", a: "NALA's job bank has no cost to post and reviews every post. Local paralegal associations and Indeed add reach. Training programs are another source, covered in our guide to hiring attorneys and paralegals." },
    { q: "Does every state bar board take private firm posts?", a: "Not always. A few list only court and government jobs. Read who may post before you pay." },
    { q: "Do I have to show a pay range?", a: "In some states, yes. The table above lists the places we confirmed on official pages. Rules change, so check the official page before you post." },
    { q: "When is a board not enough?", a: "For partners and senior lawyers, a board adds visibility but rarely brings the right person. Introductions and a recruiter who knows your market work better." },
  ],
  closing: CLOSING,
};

export const POST_FINANCE: GuidePage = {
  side: "post",
  industry: "finance",
  slug: "accounting-finance",
  meta: {
    title: "Accounting and Finance Job Boards, With Prices | Orion",
    description:
      "Compare accounting, CPA and finance job boards. See who each one reaches, from bookkeepers to controllers, and the price each publishes.",
    path: "/where-to-post-a-job/accounting-finance",
  },
  hero: {
    h1: "Accounting and finance job boards, from CPA societies to FP&A",
    lead: "Month-end is hard enough without an empty seat. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right board matters. Here is where accountants and finance people read job posts, and what each board charges.",
    photoBrief: "Calculator and ledger on a desk, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "A state CPA society reaches licensed accountants. Add a niche board for your role, and LinkedIn and Indeed for reach.",
    picks: [
      { id: "state-cpa-society-board", line: "Reaches CPAs and accountants in your state." },
      { id: "iia-career-center", line: "Internal audit, SOX and risk roles." },
      { id: "linkedin-indeed", line: "Controllers, managers and finance leaders." },
    ],
  },
  sections: [
    { family: "accounting-support", heading: "AP, AR, payroll and *bookkeeping*", intro: "These roles draw many applicants. A general board and a campus board are usually enough." },
    { family: "accountant", heading: "Accounting *job boards* for staff and senior accountants", intro: "State CPA societies reach people with the license you want. IMA reaches management accountants." },
    { family: "controller", heading: "Controllers and *accounting managers*", intro: "Most are employed. Reach them where they read, and consider a recruiter." },
    { family: "tax", heading: "*Tax* hires", intro: "Tax people cluster in CPA societies. Posting well before busy season helps." },
    { family: "audit", heading: "Audit and *internal audit*", intro: "The IIA reaches internal auditors. Campus boards reach new public accounting staff." },
    { family: "fpa", heading: "FP&A, treasury and *analysis*", intro: "Finance boards reach people in banking and treasury. AFP chapters are local." },
    { family: "compliance-risk", heading: "Compliance and *risk*", intro: "Internal audit and financial services boards fit best." },
    { family: "finance-leader", heading: "Finance managers and *directors*", intro: "At this level, search and referrals usually matter more than a posting." },
  ],
  priceNote: {
    heading: "How the *prices work*",
    body: [
      "State CPA societies and the IIA charge members less. Some boards sell single posts, others sell packages with a resume search.",
      ...POST_PRICE_BODY,
    ],
  },
  payLaws: PAY_LAWS_COPY,
  faq: [
    { q: "Where do I post an accounting job?", a: "Use your state CPA society's board for licensed accountants, then add a niche board for the role. LinkedIn and Indeed add reach for managers and leaders." },
    { q: "Which job boards fit finance and FP&A roles?", a: "LinkedIn and Indeed are the usual start. eFinancialCareers fits banking and investment roles, and AFP chapter boards fit treasury. Prices are in the table." },
    { q: "Is there a CPA job board?", a: "Yes. Most state CPA societies run one, and the AICPA & CIMA career hub is national. Prices differ by society." },
    { q: "How much does it cost to post an accounting job?", a: "It depends on the board. TXCPA charges $275 for members and $330 for non-members for 30 days. The Illinois CPA Society charges $305 and $415 for its Economy post. LinkedIn and Indeed have no cost to post, within their limits. Many societies do not publish a price." },
    { q: "Do I have to show a pay range?", a: "In some states, yes. The table above lists the places we confirmed on official pages. Rules change, so check the official page before you post." },
  ],
  closing: CLOSING,
};

export const POST_EXECUTIVE: GuidePage = {
  side: "post",
  industry: "executive",
  slug: "executive",
  meta: {
    title: "Executive Job Boards and Where Leaders Are Found | Orion",
    description:
      "Where to post for executives: executive job boards, function-specific boards and networks, and when a posting is not the right tool for senior roles.",
    path: "/where-to-post-a-job/executive",
  },
  hero: {
    h1: "Executive job boards, and what works better for senior hires",
    lead: "A leadership hire is a big decision, and you may want it kept quiet. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right approach matters. Here are the boards that exist, and where networks and search do more.",
    photoBrief: "Empty boardroom table with a city view, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "For C-suite roles, networks and search usually work better than boards. For directors and vice presidents, add LinkedIn, Indeed and a function board.",
    picks: [
      { id: "executive-recruiter", line: "For C-suite and confidential searches." },
      { id: "board-investor-networks", line: "Named introductions from people you trust." },
      { id: "linkedin-indeed", line: "Directors and vice presidents." },
    ],
  },
  sections: [
    { family: "ceo-coo", heading: "CEO, president and *COO*", intro: "These roles are rarely filled from a posting. Networks and search lead." },
    { family: "cfo", heading: "CFO and *finance executives*", intro: "Boards and auditors know who is ready. An interim CFO can cover the gap." },
    { family: "general-counsel", heading: "General counsel and *compliance leaders*", intro: "The ACC board reaches in-house lawyers. A confidential replacement is better handled by search." },
    { family: "hr-leader", heading: "HR and *people leaders*", intro: "SHRM's job board reaches HR professionals across the country." },
    { family: "revenue-leader", heading: "Sales and *marketing leaders*", intro: "Function boards are the best start. LinkedIn and Indeed are there too." },
    { family: "tech-leader", heading: "*Technology* leaders", intro: "We did not find a technology-specific board we could confirm. Networks and search lead." },
    { family: "law-firm-leader", heading: "Law firm *leadership*", intro: "Managing partners come from partner networks. For firm administrators, start with referrals. LinkedIn and Indeed are options too." },
    { family: "nonprofit-ed", heading: "*Nonprofit* leaders", intro: "Idealist reaches people who want mission-driven work." },
    { family: "director-vp", heading: "Directors and *vice presidents*", intro: "Directors and VPs do read job posts. Use LinkedIn and Indeed plus one board that fits the function." },
  ],
  priceNote: {
    heading: "What a *senior hire* costs",
    body: [
      "SHRM's 2025 survey found an average cost per hire of $35,879 for executives and $5,475 for non-executives. A posting is only one part of that.",
      "Most executive boards don't show a price. Those rows say to see current rates.",
    ],
  },
  stat: "shrm-cost-per-hire",
  payLaws: PAY_LAWS_COPY,
  faq: [
    { q: "Where do I post an executive job?", a: "Executive boards include ExecuNet, The Ladders and function boards such as SHRM for HR. Many leaders are approached directly, so add networks and search." },
    { q: "Do executives apply to job ads?", a: "Some directors and vice presidents do. C-suite leaders are more often approached. A board adds visibility but rarely replaces outreach." },
    { q: "Can I keep a search confidential?", a: "A public post tells staff, clients and competitors that a seat is open. A recruiter or search firm can approach people privately instead." },
    { q: "What is retained executive search?", a: "Retained search means you hire a firm to run the whole search, usually with an upfront retainer. Contingency recruiters are paid only if you hire. Both can approach people privately. Ask how fees work and what the guarantee covers before you choose." },
  ],
  closing: CLOSING,
};

const HIRE_PASSIVE_TIPS = [
  "Lead with the work and the team, not a list of requirements.",
  "Say who you are and how you found their name.",
  "Make the next step small: a short call, with no pressure.",
];

export const HIRE_LEGAL: GuidePage = {
  side: "hire",
  industry: "legal",
  slug: "legal",
  meta: {
    title: "Where to Hire Attorneys and Paralegals From | Orion",
    description:
      "Where law firms find attorneys and paralegals: law schools, paralegal programs, bar groups and lateral sources, with how to reach each one.",
    path: "/where-to-hire-from/legal",
  },
  hero: {
    h1: "How to hire attorneys and paralegals: where good ones come from",
    lead: "Good lawyers and paralegals rarely come from one place. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right place to look matters. Here is how to reach each kind of hire, school by school and group by group.",
    photoBrief: "Law school building or library, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "New graduates come from law schools. Paralegals come from ABA-approved programs. Experienced lawyers come through bar groups and people you know.",
    picks: [
      { id: "aba-paralegal-programs", line: "Trained paralegals." },
      { id: "bar-associations-events", line: "Licensed lawyers near you." },
      { id: "law-school-career-offices", line: "New graduates and clerks." },
    ],
  },
  sections: [
    { family: "associate", heading: "How to *recruit attorneys*", intro: "Law schools supply first-year lawyers. Bars, practice groups and public-sector offices supply experienced ones." },
    { family: "senior-attorney", heading: "Senior attorneys and *partners*", intro: "Senior lawyers move through people they trust. Start with your own partners and clients." },
    { family: "in-house", heading: "In-house and *corporate counsel*", intro: "Most in-house lawyers are employed and meet peers in ACC chapters." },
    { family: "paralegal", heading: "How to *hire a paralegal*", intro: "ABA-approved paralegal programs train new paralegals. NALA's Certified Paralegal credential shows proven skills." },
    { family: "legal-staff", heading: "Legal secretaries and *firm staff*", intro: "Support staff often know each other. Local groups share jobs." },
    { family: "clerk", heading: "Law clerks and *new graduates*", intro: "Schools, clerkship offices and externship programs let you meet people before you hire them." },
    { family: "legal-ops", heading: "Legal operations and *litigation support*", intro: "These communities are small and well connected." },
  ],
  passive: {
    heading: "Reaching people who *aren't applying*",
    body: ["Experienced lawyers rarely watch job boards. A short, personal message works better, and a warm introduction works best."],
    tips: HIRE_PASSIVE_TIPS,
  },
  faq: [
    { q: "How do I hire a paralegal?", a: "Look at ABA-approved paralegal programs for new paralegals and at NALA-certified or experienced paralegals through associations. Share the pay range and the practice area up front." },
    { q: "What are ABA-approved paralegal programs?", a: "They are programs the American Bar Association has approved against its guidelines. The ABA publishes a list. Approval is a program credential, not a license." },
    { q: "How do I recruit attorneys?", a: "New graduates come through law school career offices. Experienced lawyers come through bar groups, practice-area groups, introductions and recruiters." },
    { q: "Can I hire a judicial clerk?", a: "Judges hire clerks through the federal OSCAR system, and firms don't post there. You can reach clerks as their terms end through school clerkship offices." },
    { q: "How do I hire lateral partners?", a: "Partners move through people they trust, and often a book of business. Introductions from your own partners and clients come first. Some firms also use a recruiter." },
  ],
  closing: CLOSING,
};

export const HIRE_FINANCE: GuidePage = {
  side: "hire",
  industry: "finance",
  slug: "accounting-finance",
  meta: {
    title: "How to Hire an Accountant, Controller or CFO | Orion",
    description:
      "Where accountants and finance leaders come from: accounting programs, CPA societies, public accounting alumni and networks, and how to reach each.",
    path: "/where-to-hire-from/accounting-finance",
  },
  hero: {
    h1: "How to hire accountants and finance leaders: where to find them",
    lead: "An empty seat before close or audit is stressful. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right place to look matters. Here is where accounting and finance people come from, and how to reach them.",
    photoBrief: "University hall or finance office, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Entry-level people come from accounting programs. Experienced people come from CPA societies and public accounting firms.",
    picks: [
      { id: "state-cpa-societies", line: "Licensed CPAs in your state." },
      { id: "accounting-programs", line: "Entry-level accountants and auditors." },
      { id: "public-accounting-alumni", line: "People ready to move in-house." },
    ],
  },
  sections: [
    { family: "accounting-support", heading: "AP, AR, payroll and *bookkeeping*", intro: "Local colleges and diverse finance groups train and connect these hires." },
    { family: "accountant", heading: "How to *hire an accountant*", intro: "Programs and honors chapters supply new accountants. Societies and firm alumni supply experienced ones." },
    { family: "controller", heading: "How to *find a controller*", intro: "Controllers usually come from public accounting or another company. Reach them through people." },
    { family: "tax", heading: "*Tax* hires", intro: "Tax people sit in CPA societies and firm alumni groups." },
    { family: "audit", heading: "Audit and *internal audit*", intro: "Campus chapters feed public audit. The IIA feeds internal audit." },
    { family: "fpa", heading: "FP&A, treasury and *analysis*", intro: "Credentials and chapters help you find treasury and planning people." },
    { family: "compliance-risk", heading: "Compliance and *risk*", intro: "Association chapters and credentials narrow the search." },
    { family: "finance-leader", heading: "Finance managers and *directors*", intro: "Leaders are found through people, not postings." },
  ],
  passive: {
    heading: "Reaching people who *aren't applying*",
    body: ["Experienced accountants are often busy before and after a deadline. A short, personal message at a quieter time gets a better reply."],
    tips: HIRE_PASSIVE_TIPS,
  },
  stat: "bls-accountants-pay",
  faq: [
    { q: "How do I hire an accountant?", a: "Use university accounting programs for new graduates, and state CPA societies and firm alumni for experienced people. Say which credentials the role needs." },
    { q: "How do I find a controller?", a: "Reach people who already hold the role at other companies, and former public accounting seniors and managers. Ask advisors and auditors for names." },
    { q: "How do I hire a CFO?", a: "Most CFOs are found through boards, investors, auditors and search firms. If the need is urgent, an interim or fractional CFO can cover the gap." },
    { q: "What does a CPA credential tell me?", a: "It tells you the person met their state's education, exam and experience rules. State boards of accountancy handle licensing, and rules differ by state." },
    { q: "What do accountants earn?", a: "The Bureau of Labor Statistics reports a median annual wage of $83,680 for accountants and auditors in May 2025. Pay varies by city and role." },
  ],
  closing: CLOSING,
};

export const HIRE_EXECUTIVE: GuidePage = {
  side: "hire",
  industry: "executive",
  slug: "executive",
  meta: {
    title: "How to Find Executives: Sources and Networks | Orion",
    description:
      "How companies find executives: board and investor networks, association communities, peer mapping, interim leaders and retained search.",
    path: "/where-to-hire-from/executive",
  },
  hero: {
    h1: "How to find executives: start with people, not postings",
    lead: "A leadership hire is a big decision, and most leaders are found through people. At Orion Placement we make 30+ hires a month across legal, finance and executive roles, so we know how much the right introduction matters. Here are the networks, associations and search firms to start with.",
    photoBrief: "City skyline from a high floor, no faces",
  },
  shortAnswer: {
    heading: "The *short answer*",
    intro: "Start with people you trust, then a function's association, then a search firm if the role is confidential.",
    picks: [
      { id: "board-investor-networks", line: "Named introductions from trusted people." },
      { id: "association-leadership-groups", line: "Leaders in one function." },
      { id: "executive-recruiter", line: "C-suite and confidential searches." },
    ],
  },
  sections: [
    { family: "ceo-coo", heading: "CEO, president and *COO*", intro: "Boards and investors know who is ready. Search firms map the market." },
    { family: "cfo", heading: "CFO and *finance executives*", intro: "Auditors, boards and peers know the finance leaders in your market." },
    { family: "general-counsel", heading: "General counsel and *compliance leaders*", intro: "ACC chapters connect in-house leaders. Outside counsel can introduce you." },
    { family: "hr-leader", heading: "HR and *people leaders*", intro: "SHRM and its chapters connect HR leaders." },
    { family: "revenue-leader", heading: "Sales and *marketing leaders*", intro: "Peers at competitors and marketing associations lead you to them." },
    { family: "tech-leader", heading: "*Technology* leaders", intro: "We did not find a technology-specific source we could confirm. Networks and search lead." },
    { family: "law-firm-leader", heading: "Law firm *leadership*", intro: "Managing partners and administrators come from partner and administrator networks." },
    { family: "nonprofit-ed", heading: "*Nonprofit* leaders", intro: "State nonprofit associations connect local leaders." },
    { family: "director-vp", heading: "Directors and *vice presidents*", intro: "Look inside first, then map peers and use alumni groups." },
  ],
  passive: {
    heading: "Reaching leaders who *aren't looking*",
    body: [
      "Executives are usually approached, not advertised to. A public post also tells staff and competitors that a seat is open.",
      "If you are replacing someone in the role, a recruiter or search firm can approach people privately.",
    ],
    tips: HIRE_PASSIVE_TIPS,
  },
  stat: "shrm-cost-per-hire",
  faq: [
    { q: "How do I find executives?", a: "Use board and investor introductions, association communities and peer mapping. For confidential roles, a search firm can approach people privately." },
    { q: "What is retained executive search?", a: "Retained search means you hire a firm to run the whole search, usually with an upfront retainer. Contingency recruiters are paid only if you hire. Both can approach people privately. Ask how fees work and what the guarantee covers before you choose." },
    { q: "What is an interim or fractional executive?", a: "A part-time or temporary leader who covers the gap while you search for a permanent hire. Toptal is one marketplace that lists interim and fractional finance leaders." },
    { q: "How much does an executive hire cost?", a: "SHRM's 2025 survey found an average cost per hire of $35,879 for executives and $5,475 for non-executives." },
  ],
  closing: CLOSING,
};

export const GUIDES: GuidePage[] = [POST_LEGAL, POST_FINANCE, POST_EXECUTIVE, HIRE_LEGAL, HIRE_FINANCE, HIRE_EXECUTIVE];
export const guideFor = (side: Side, industry: Industry) => GUIDES.find((g) => g.side === side && g.industry === industry)!;
