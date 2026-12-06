// Content for /where-to-hire-from. Source of truth: .loop/12-where-hubs/CONTENT.md (research in ./research/).
// No prices, fee percentages or unconfirmed counts are printed; ABA counts are worded as the ABA's own report.
import type { Bullet, DataTableDef, Faq, GuideHeroData, GuideMeta, LinkItem } from "@/components/guide/types";
import { SITE } from "@/components/guide/types";

export const meta: GuideMeta = {
  title: "Where to Hire Attorneys & Paralegals | Orion Placement",
  description: "Where law firms find attorneys and paralegals: law schools, bar associations, ABA-approved paralegal programs, lateral sources and diverse bar groups.",
  path: "/where-to-hire-from",
  ogImage: {
    file: `${SITE}/images/resources/tool-where-to-hire.jpg`,
    width: 1000,
    height: 667,
    alt: "A long library hall with marble busts beside shelves of old books",
  },
};

export const hero: GuideHeroData = {
  h1: "Where to hire attorneys and paralegals: the sources worth your time",
  lead: "Good attorneys and paralegals rarely come from one place. This guide walks through the sources a small or mid-size firm can use, how to reach each one and when it works best. We checked each against the organization's own pages on 4 December 2026.",
  photo: {
    src: "/images/resources/tool-where-to-hire.jpg",
    alt: "A long library hall with marble busts beside shelves of old books, a nod to the law schools where many hires begin",
    width: 1000,
    height: 667,
  },
};

export const quickTable: DataTableDef = {
  caption: "Which source for which role",
  columns: ["You're hiring", "Start here", "Then try"],
  rows: [
    ["Law clerk or summer associate", "Law school career services offices", "Clinics and externship programs"],
    ["First-year associate", "Law school resume collections and on-campus interviewing", "Bar association young lawyer sections"],
    ["Experienced associate or of counsel", "Other firms, bar association boards, a legal recruiter", "Judicial clerks finishing their terms"],
    ["In-house style or corporate experience", "Association of Corporate Counsel (ACC) Jobline", "Recruiter"],
    ["Paralegal or legal assistant", "ABA-approved paralegal programs and local paralegal associations", "NALA and NFPA credential holders"],
    ["Litigator with trial experience", "Prosecutor, public defender and government offices", "Military judge advocates moving to private practice"],
  ],
};

export type HireSection = { id: string; title: string; items?: Bullet[]; text?: string; link?: LinkItem };

export const sections: HireSection[] = [
  {
    id: "law-schools",
    title: "Law schools",
    items: [
      "There are nearly 200 ABA-approved law schools (the ABA lists them on its [J.D. programs page](https://www.americanbar.org/groups/legal_education/resources/aba_approved_law_schools/jd-programs/); the exact count changes as schools are approved).",
      "**Career services offices** run each school's employer relations: job postings, on-campus interviewing, resume collections. Register on the school's job system (many use Symplicity), post, and the office reviews it before students see it. Many schools post for free.",
      "**On-campus interviewing** is how many larger employers hire summer associates, mostly 2L students. For a small firm, a **resume collection** is often easier: you send the job description and the school collects applications for you. Ask each school's career office for its recruiting calendar, and see NALP's recruiting reports for the national picture.",
      "**Offer deadlines:** NALP's [Principles for a Fair and Ethical Recruitment Process](https://www.nalp.org/fair_ethical_recruitment) ask for reasonable response deadlines. Schools add their own rules. For example, [Boston University Law](https://www.bu.edu/law/employers/recruiting-policies-and-guidelines/) asks that student offers stay open at least 14 days and [Berkeley Law's published policy](https://www.law.berkeley.edu/careers/resources/accepting-and-declining-employment-offers) refers to 28 days. Check the policy at each school.",
      "**Clinics and externships:** law schools run clinics and field placements. A firm can ask a school's externship office about becoming a placement site, which is a low-risk way to meet a future hire.",
    ],
  },
  {
    id: "bar-associations",
    title: "Bar associations",
    items: [
      "**State bars:** job boards and classifieds, email job blasts, directories, events and CLE sponsorship. The State Bar of Texas Career Center lets employers post jobs and search anonymous resumes; [The Florida Bar](https://www.floridabar.org/classified-ad-category/paralegal/) publishes Bar News classifieds for attorney and paralegal jobs.",
      "**Local and county bars:** the Broward County Bar Association runs its own job board at [jobs.browardbar.org](https://jobs.browardbar.org). Young lawyer sections are a good source of newer attorneys.",
      "**National and specialty bars:** the Federal Bar Association's Legal Career Center reaches lawyers in federal practice (prices on our [Where to post a job](/where-to-post-a-job) page).",
      "Tip: showing up at bar events and sponsoring a section meeting often gets you more than a posting alone.",
    ],
    link: { label: "Where to post a job", href: "/where-to-post-a-job" },
  },
  {
    id: "paralegals",
    title: "Paralegal programs, credentials and associations",
    items: [
      "**ABA-approved paralegal programs:** The ABA reports more than 500 paralegal programs in the U.S., and more than 200 of them are ABA-approved (the ABA's [directory](https://www.americanbar.org/groups/paralegals/approved-programs/) lists over 230, in 43 states). Approval means the program met the ABA's guidelines. It isn't a license. Ask a program's director or career office to post your job or connect you with graduates.",
      "**AAfPE (American Association for Paralegal Education):** the [association for paralegal educators](https://sites.google.com/aafpe.org/aafpe/home), and a good contact when you want to reach programs.",
      "**NALA Certified Paralegal (CP):** a [credential](https://nala.org/certification/) from the National Association of Legal Assistants/Paralegals. Candidates qualify through paralegal studies, a bachelor's degree or paralegal experience, then pass a two-part exam (knowledge, then skills). It tells you someone has proved their knowledge and skills beyond schooling.",
      "**NFPA PACE / Registered Paralegal (RP):** the [National Federation of Paralegal Associations'](https://paralegals.org/) advanced exam. It's an advanced-level credential, so ask NFPA about its current eligibility rules.",
      "**Florida Registered Paralegal:** in Florida, paralegals can register with The Florida Bar through education and experience, a certification such as NALA CP or NFPA PACE, or an attorney attestation. Check the current Chapter 20 rules before relying on it.",
      "**Paralegal associations:** local and state associations run job banks, networking events and continuing education. They're one of the best places to find experienced paralegals.",
      "There's no national paralegal license, so credentials and programs help you judge, not replace, an interview and a skills check.",
    ],
    link: { label: "Paralegal boards on Where to post a job", href: "/where-to-post-a-job#paralegal-boards" },
  },
  {
    id: "laterals",
    title: "Lateral attorneys",
    items: [
      "**Other firms:** experienced associates and partners are often not looking publicly. Introductions through bar events, referrals and a legal recruiter reach them. Lateral hiring raises conflict-check and client-confidentiality duties; check your state's rules before you approach anyone.",
      "**In-house counsel:** the Association of Corporate Counsel runs the [ACC Jobline](https://www.acc.com/jobline) for in-house roles and local chapters list jobs. Useful if you need corporate or commercial experience or want to build relationships with outside-counsel buyers.",
      "**Government and public sector:** prosecutors, public defenders, attorney general offices and agency lawyers gain courtroom experience early and many move into private practice.",
      "**Military lawyers:** the [Judge Advocates Association](https://jaa.org) has run a \"Jobs for JAGs\" seminar and keeps a job board for judge advocates moving into private, corporate, nonprofit or government practice.",
      "**Judicial clerks:** clerks finishing one- to two-year state or federal clerkships are hired as their terms end. Federal clerk hiring follows a plan published on [OSCAR](https://oscar.uscourts.gov/federal_law_clerk_hiring_pilot); ask the law school's clerkship office or the judge's chambers about timing.",
    ],
  },
  {
    id: "diverse-bars",
    title: "Diverse and affinity bar associations",
    items: [
      "**National Bar Association:** a career fair at its annual convention plus a [Career Center](https://jobs.nationalbar.org/rates/).",
      "**Hispanic National Bar Association (HNBA):** [Career Center](https://careercenter.hnba.com), law student opportunities board and corporate counsel conferences.",
      "**NAPABA:** [Career Center](https://careers.napaba.org); you can submit vacancies even if you're not a member.",
      "**Lavender Law (National LGBTQ+ Bar):** Career Fair; recruiting requires a sponsorship and a nondiscrimination policy covering sexual orientation and gender identity. The next conference is in Philadelphia, July 19-21, 2027.",
      "There are many more (Native American, women's, Black women lawyers' and other bar groups). Ask local law schools which ones their students use.",
    ],
  },
  {
    id: "referrals",
    title: "Referrals and your own network",
    text: "Your own attorneys and staff know people. A referral bonus and a warm thank-you can bring in introductions you won't find on a job board. Keep a short list of people who've interviewed well in the past and stay in touch.",
  },
];

export const recruiter = {
  id: "recruiter",
  title: "Where a legal recruiter fits",
  text: "Recruiters reach the lawyers and paralegals who aren't searching: lateral attorneys who are happy where they are but would listen. At Orion Placement we work on a contingency basis with no upfront fees. You only pay if you hire our candidate and they start working for you, and our fee agreement is non-exclusive, so you can keep using your own sources too. We send a redacted resume first (also called a blind resume).",
};

export const faqs: Faq[] = [
  {
    q: "What is an ABA-approved paralegal program?",
    a: "It's a paralegal program that has met the American Bar Association's approval guidelines. The ABA says there are more than 500 paralegal programs in the U.S. and more than 200 are approved. Approval isn't a license, but it tells you the program meets a recognized standard.",
  },
  {
    q: "Do paralegals need a certification?",
    a: "There's no national paralegal license. Credentials such as the NALA Certified Paralegal (CP) and the NFPA PACE Registered Paralegal (RP) are optional signals of skill. Florida also has a Registered Paralegal program run by The Florida Bar.",
  },
  {
    q: "When do law firms hire from law schools?",
    a: "Schools take postings year round, and many also run on-campus interviewing and resume collections. Ask each school's career office for its calendar, and see NALP's recruiting reports for the national picture. Schools set their own rules on how long offers must stay open.",
  },
  {
    q: "Where do I find experienced attorneys who aren't job hunting?",
    a: "Through referrals, bar association events, and a legal recruiter. Experienced lateral attorneys are often reached by introduction rather than a job post.",
  },
];

export const sourcesLine =
  "Details were checked on 4 December 2026 from each organization's own pages and can change. Sources (linked where we could open the page; where an organization blocked automated reading we relied on its published summaries, so confirm details with them): [American Bar Association](https://www.americanbar.org/groups/paralegals/approved-programs/); [NALP](https://www.nalp.org/fair_ethical_recruitment); [NALA](https://nala.org/certification/); [NFPA](https://paralegals.org/); [AAfPE](https://sites.google.com/aafpe.org/aafpe/home); [The Florida Bar](https://www.floridabar.org); [State Bar of Texas](https://www.texasbar.com/); [Broward County Bar Association](https://www.browardbar.org/); [Federal Bar Association](https://careers.fedbar.org/rates/); [Judge Advocates Association](https://jaa.org); [National Bar Association](https://jobs.nationalbar.org/rates/); [HNBA](https://careercenter.hnba.com); [NAPABA](https://careers.napaba.org); [National LGBTQ+ Bar Association](https://lgbtqbar.org); [Boston University School of Law](https://www.bu.edu/law/employers/recruiting-policies-and-guidelines/); [UC Berkeley School of Law](https://www.law.berkeley.edu/careers/resources/accepting-and-declining-employment-offers).";

export const related: LinkItem[] = [
  { label: "Where to post a job", href: "/where-to-post-a-job" },
  { label: "Hiring kit", href: "/hiring-kit" },
  { label: "Salary guides", href: "/salaries" },
  { label: "How our fees work", href: "/fees" },
];
