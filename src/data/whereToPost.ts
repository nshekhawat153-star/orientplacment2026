// Content for /where-to-post-a-job. Source of truth: .loop/12-where-hubs/CONTENT.md (research in ./research/).
// Only prices confirmed on the organization's own page are printed (checked 4 December 2026); everything else says "pricing on request".
import type { Bullet, DataTableDef, Faq, GuideHeroData, GuideMeta, LinkItem, Venue } from "@/components/guide/types";
import { SITE } from "@/components/guide/types";

export const meta: GuideMeta = {
  title: "Legal Job Boards: Where to Post a Job | Orion Placement",
  description:
    "Legal job boards compared for attorney and paralegal openings: LinkedIn, Indeed, bar association boards and law schools, with real published prices.",
  path: "/where-to-post-a-job",
  ogImage: {
    file: `${SITE}/images/resources/tool-where-to-post.jpg`,
    width: 1000,
    height: 668,
    alt: "An empty office hallway lined with glass-panel walls and pendant lamps",
  },
};

export const hero: GuideHeroData = {
  h1: "Legal job boards compared: where to post your open position",
  lead: "Posting an attorney or paralegal job in the wrong place costs you weeks. We went through the legal job boards a small or mid-size firm can actually use, read their pricing pages and put what we found here. Prices were checked on 4 December 2026, so confirm them before you pay.",
  photo: {
    src: "/images/resources/tool-where-to-post.jpg",
    alt: "An empty office hallway lined with glass-panel walls and pendant lamps, the kind of quiet office a new hire walks into",
    width: 1000,
    height: 668,
  },
};

export const shortAnswer = {
  title: "If you only have five minutes",
  items: [
    "**Paralegal or legal assistant:** start with Indeed and LinkedIn (both have free options), add NALA's free job bank, then your local paralegal association.",
    "**Experienced attorney:** your state or local bar association board plus LinkedIn. Bar boards reach licensed lawyers in your state, which broad boards can't promise.",
    "**Law clerk or first-year associate:** post free with the law schools you want to hire from.",
    "**Hard-to-fill, confidential or niche open position:** a legal recruiter works it for you. See the last section.",
  ] as Bullet[],
};

export const general = {
  id: "general-boards",
  title: "General job boards",
  intro: "These reach the most people. They also bring the most unqualified applicants, so write the posting clearly.",
  venues: [
    {
      name: "LinkedIn Jobs",
      text: "Reaches attorneys and paralegals who are looking and many who aren't. You can post a job free, with limits: LinkedIn blocks re-posting the same title and company free within seven days. Promoted jobs run on a daily or total budget you set; LinkedIn's own example is a $10 daily budget over 30 days costing $300 or less.",
      bestFor: "associates, paralegals, and roles where your firm's network matters.",
      source: "Sources: [LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/74053) (the re-post rule) and [LinkedIn job pricing](https://business.linkedin.com/talent-solutions/jobs-101/pricing) (the $10 daily budget example).",
    },
    {
      name: "Indeed",
      text: "A large general job board. Many jobs can be posted free, within Indeed's terms and usage limits; sponsored plans (Standard, Premium) are paid and Indeed doesn't publish prices on its page. Indeed says sponsored jobs hire faster than non-sponsored ones (its own 2024 U.S. data, so treat it as Indeed's claim).",
      bestFor: "paralegals and legal assistants.",
      source:
        "Source: [indeed.com/hire](https://www.indeed.com/hire) (the \"hire faster\" claim is on [indeed.com/hire/how-to-hire/paralegal](https://www.indeed.com/hire/how-to-hire/paralegal)).",
    },
    {
      name: "ZipRecruiter",
      text: "Sends your posting out to many sites at once. Pricing isn't published. Ask for a quote before you commit, and compare it to what you get free elsewhere.",
      bestFor: "wide reach on staff roles.",
    },
  ] as Venue[],
};

export const legalBoards = {
  id: "legal-boards",
  title: "Legal-specific job boards",
  intro: "Smaller audiences, but the people there are lawyers and legal professionals.",
  venues: [
    {
      name: "ABA Legal Career Center",
      text: "The American Bar Association's board for lawyers and legal professionals, with paid posting packages for employers. Check the current rates on the Career Center before you buy.",
      bestFor: "experienced attorneys, nationwide reach.",
      source: "Source: [jobs.americanbar.org](https://jobs.americanbar.org).",
    },
    {
      name: "LawCrossing",
      text: "A legal job board for attorneys and legal staff. Pricing is by quote, so ask before you commit.",
      bestFor: "attorney and legal staff searches where you want an extra channel.",
    },
  ] as Venue[],
};

export const barBoards = {
  id: "bar-boards",
  title: "State and local bar association boards",
  intro:
    "A bar association board reaches licensed lawyers in that bar's territory, so it's often the best place for an experienced attorney. Most charge less to members and many let non-members post at a higher price. Prices below are the 30-day single-job rates exactly as the bars publish them, checked 4 December 2026.",
  table: {
    caption: "Bar association job boards: 30-day single-job prices (member / non-member), checked 4 December 2026",
    columns: ["Board", "What you get", "30-day price (member / non-member)"],
    rows: [
      ["[Federal Bar Association](https://careers.fedbar.org/rates/)", "Lawyers in federal practice", "$300 / $400; internships and clerkships (180 days) free"],
      ["[Iowa State Bar Association](https://careers.iowabar.org/rates/)", "Iowa lawyers (30-day attorney posting)", "$220 / $275"],
      ["[National Bar Association](https://jobs.nationalbar.org/rates/)", "African American attorneys and judges (also see diverse bars)", "$605 / $725"],
      ["[State Bar of Texas Career Center](https://www.texasbar.com/)", "Texas lawyers", "Check current rates on the Career Center"],
      ["[The Florida Bar](https://www.floridabar.org)", "Florida lawyers; Bar News classifieds", "Pricing on request"],
      ["[Houston Bar Association](https://www.hba.org/?pg=CareerCenter)", "Houston-area lawyers", "Pricing on request: hba.org Career Center → Post a Job"],
      ["[New York State Bar Association](https://jobs.nysba.org)", "New York lawyers", "Pricing on request"],
      ["[DC Bar](https://dcbar.org)", "DC-area lawyers", "Pricing on request"],
    ],
    note: "Every state has its own board. Search for \"[your state] bar association job board\" to find yours. We found the Federal Bar's and Iowa's pricing pages easiest to compare; many bars list prices only after you create an employer account.",
  } as DataTableDef,
};

export const paralegalBoards = {
  id: "paralegal-boards",
  title: "Paralegal boards",
  venues: [
    {
      name: "NALA Career Center",
      text: "The National Association of Legal Assistants/Paralegals lets you list a paralegal job at no fee. NALA reviews and approves each posting before it goes live.",
      bestFor: "reaching paralegals who take their profession seriously.",
      source: "Source: [NALA](https://nala.org/careers/).",
    },
    {
      name: "Your local paralegal association",
      text: "Local associations run job banks too and many charge a small fee. As one example, the NYC Paralegal Association charges $150 for 30 days, $250 for 60 and $300 for 90 (checked 4 December 2026). Search \"[your city] paralegal association job bank\".",
      source: "Source: [NYC Paralegal Association](https://nyc-pa.wildapricot.org/career-center).",
    },
    {
      name: "NFPA (National Federation of Paralegal Associations)",
      text: "The national federation behind the PACE paralegal exam. Ask its member associations in your state about job posting. (Not the National Fire Protection Association, which shares the abbreviation.)",
      source: "Source: [paralegals.org](https://paralegals.org/).",
    },
  ] as Venue[],
};

export const lawSchools = {
  id: "law-schools",
  title: "Law school job boards",
  intro: "The right place for law clerks, summer associates and first-year associates, and often for alumni.",
  items: [
    "Most law schools let employers post for free through the career services office, usually on a system called Symplicity, or on Handshake at schools that use it. Posting is by school: there's no single national place, so post with the schools you actually want to hire from.",
    "Example: the University of Miami School of Law says its Symplicity job posting database is a free service to employers. Check each school's own policy.",
    "Many schools review postings before students see them.",
    "If you hire students, follow NALP's Principles for a Fair and Ethical Recruitment Process, which ask for reasonable response deadlines on offers. Schools also set their own limits on how long offers stay open.",
  ] as Bullet[],
  sources: "Sources: [University of Miami School of Law careers](https://law.miami.edu/careers), [NALP fair and ethical recruitment](https://www.nalp.org/fair_ethical_recruitment).",
};

export const affinity = {
  id: "diverse-bars",
  title: "Diverse and affinity bar boards",
  intro: "If you want to broaden who sees your open position, these boards reach lawyers through communities they trust.",
  items: [
    "**National Bar Association:** post on the [Career Center](https://jobs.nationalbar.org/rates/) (price in the table above) or ask about its career fair at the annual convention.",
    "**Hispanic National Bar Association (HNBA):** Career Center at [careercenter.hnba.com](https://careercenter.hnba.com); pricing on request.",
    "**NAPABA:** anyone may submit a legal vacancy to the [NAPABA Career Center](https://careers.napaba.org). Check the Career Center for pricing and who can view postings.",
    "**Lavender Law (National LGBTQ+ Bar):** recruiting at its Career Fair requires sponsorship and a nondiscrimination policy covering sexual orientation and gender identity. The 2027 conference is in Philadelphia, July 19-21.",
  ] as Bullet[],
};

export const tips = {
  id: "write-a-posting",
  title: "Write a posting that works",
  items: [
    "Put the pay range in the posting. Some states and cities require it, and the rules keep changing, so check where you hire. It's also what candidates look for first.",
    "Say whether the role is on-site, hybrid or remote, the practice area, the bar admission you need and the years of experience.",
    "Keep it to one page. Lead with the work, not the firm history.",
    "Don't repost the same free job over and over; LinkedIn, for one, blocks re-posting the same title and company free within seven days.",
    "Reply to applicants, even with a no. Lawyers talk.",
  ] as Bullet[],
  link: { label: "Job description template in our hiring kit", href: "/hiring-kit" } as LinkItem,
};

export const recruiter = {
  id: "recruiter",
  title: "When a legal recruiter can help",
  text: "Boards work when you have time to sort through applications. If your open position is confidential or in a niche practice area, a legal recruiter does the posting, screening and calling for you. At Orion Placement we work on a contingency basis with no upfront fees, and you only pay if you hire our candidate and they start working for you. Our fee agreement sets out the terms. You see a redacted resume first (also called a blind resume).",
};

export const faqs: Faq[] = [
  {
    q: "Where should a small law firm post an attorney job?",
    a: "Start with the state or local bar association board for your area, plus LinkedIn. Add the law schools you recruit from if you're open to newer attorneys.",
  },
  {
    q: "Is it free to post a legal job?",
    a: "Sometimes. LinkedIn and Indeed both have free options with limits, NALA lists paralegal jobs at no fee, and many law schools post jobs free. Bar association boards and legal-specific boards usually charge.",
  },
  {
    q: "Can non-members post on a bar association job board?",
    a: "Often yes, at a higher price. The Federal Bar Association, the Iowa State Bar Association and the National Bar Association all publish separate member and non-member rates. Check each bar's policy.",
  },
  {
    q: "Where do I post a paralegal job?",
    a: "Indeed and LinkedIn for reach, NALA's free job bank for paralegals specifically, and your local paralegal association's job bank.",
  },
];

export const sourcesLine =
  "Prices and details were checked on 4 December 2026 from each organization's own pages and can change. Confirm before you pay. Sources (linked where we could open the page): [LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/74053); [Indeed](https://www.indeed.com/hire); [Federal Bar Association](https://careers.fedbar.org/rates/); [Iowa State Bar Association](https://careers.iowabar.org/rates/); [National Bar Association](https://jobs.nationalbar.org/rates/); [NALA](https://nala.org/careers/); [NYC Paralegal Association](https://nyc-pa.wildapricot.org/career-center); [University of Miami School of Law](https://law.miami.edu/careers); [NALP](https://www.nalp.org/fair_ethical_recruitment).";

export const related: LinkItem[] = [
  { label: "Where to hire from", href: "/where-to-hire-from" },
  { label: "Hiring kit", href: "/hiring-kit" },
  { label: "Salary guides", href: "/salaries" },
  { label: "How our fees work", href: "/fees" },
];

export const orionPromo = {
  id: "orion",
  title: "Prefer to skip the job ad? Orion Placement",
  text: "We send you redacted resumes (also called blind resumes) for candidates who are open to a move, so there's no job ad to write and no listing fee to pay. We work on a contingency basis with no upfront fees, and you only pay if you hire our candidate and they start working for you. Our fee agreement is non-exclusive, so you can keep posting on the boards above too.",
};
