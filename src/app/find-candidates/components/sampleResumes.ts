import { findCity } from "@/data";
import type { EnrichedCandidate } from "../candidateData";
import type { ResumeDoc, ResumeEntry } from "./resumeTypes";

/*
  Sample resumes for the sample candidates, written in the same section format the Orion
  Resume API returns (docs/website-api.md, section 6), so the page can switch to real API
  resumes later without a redesign. All people, schools-as-attended and dates are fictional.
  Dates: "today" is November 2026; the current role always ends "Present". Employers are
  always "[Confidential Company]" in the data (ResumeDocument blurs or reveals them).
*/

const CONF = "[Confidential Company]";

interface Role {
  title: string;
  from: string;
  to: string;
  bullets: string[];
}

interface Degree {
  title: string;
  school: string;
  month: string;
}

interface Spec {
  summary: string;
  skills: string[];
  roles: Role[];
  /** J.D. (or certificate) entry. When `school` is omitted the candidate's sample school is used. */
  primary: { title: string; school?: string; month: string };
  other: Degree[];
  certs: string[];
}

const SPECS: Record<string, Spec> = {
  "ep-tx-0412": {
    summary:
      "Texas-licensed Associate Attorney with five years of estate planning and trust administration practice at small and mid-sized Houston firms. Meets with clients directly, drafts revocable trusts, wills, and powers of attorney, and carries trust administrations from first notice to final distribution. Comfortable in the Harris County probate courts and used to working without a partner in the room. Looking to build a practice with a firm that supports attorneys who bring in and grow their own clients.",
    skills: [
      "Wills & Revocable Trusts",
      "Trust Administration",
      "Probate Filings",
      "Guardianship Proceedings",
      "Client Intake & Counseling",
      "Fiduciary Reports",
    ],
    roles: [
      {
        title: "Estate Planning Associate",
        from: "March 2023",
        to: "Present",
        bullets: [
          "Lead initial client meetings and draft revocable trusts, pour-over wills, powers of attorney, and medical directives for individuals and families.",
          "Manage more than twenty trust and estate administrations a year, including creditor notices, asset inventories, and final distributions.",
          "Prepare and file probate applications and supporting affidavits in Harris County courts.",
          "Supervise a paralegal on signing ceremonies and trust funding checklists.",
          "Coordinate with financial advisors and CPAs on beneficiary designations and basis questions.",
        ],
      },
      {
        title: "Associate Attorney",
        from: "November 2021",
        to: "February 2023",
        bullets: [
          "Handled probate filings, muniment of title applications, and heirship matters under partner review.",
          "Prepared guardianship applications and attended hearings with supervising counsel.",
          "Drafted estate planning documents for a general practice client base.",
          "Built a drafting checklist library the estate group still uses for new files.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2021" },
    other: [{ title: "Bachelor of Arts in Political Science", school: "University of Texas at Austin", month: "May 2018" }],
    certs: ["State Bar of Texas | Admitted November 2021"],
  },

  "ep-tx-0388": {
    summary:
      "Bilingual Texas-licensed Associate Attorney with three years of probate and estate planning experience at a Houston general practice firm. Handles independent and dependent administrations, guardianship matters, and wills and trust drafting, with Spanish-speaking client intake as a regular part of the day. Appears in probate court on her own and keeps families informed at each step. Interested in a dedicated probate and trust litigation group with more courtroom exposure.",
    skills: [
      "Independent & Dependent Administration",
      "Probate Court Practice",
      "Wills & Trusts",
      "Guardianship",
      "Spanish-Language Client Counseling",
      "Heirship Determinations",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2023",
        to: "Present",
        bullets: [
          "Handle independent and dependent administrations from application for probate through closing, appearing at probate hearings without a supervising attorney.",
          "Conduct client intake and estate planning meetings in Spanish and English, then draft wills, trusts, and powers of attorney.",
          "Prepare guardianship applications, annual reports, and the supporting medical and financial documentation.",
          "Draft heirship affidavits and track down documents when family records are incomplete.",
          "Translate and explain court notices and estate documents so family members can follow each step.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2023" },
    other: [{ title: "Bachelor of Arts in Spanish", school: "University of Houston", month: "May 2020" }],
    certs: ["State Bar of Texas | Admitted November 2023"],
  },

  "ep-tx-0451": {
    summary:
      "Texas-licensed Senior Associate Attorney with nine years of estate planning, estate tax, and business succession experience, and an LL.M. in Taxation. Prepares federal estate and gift tax returns in-house and designs succession plans for closely held businesses and their owners. Works comfortably with CPAs, trustees, and family offices, and brings a small book of existing clients. Skilled at turning technical tax advice into plans clients can follow.",
    skills: [
      "Estate & Gift Tax Returns",
      "Business Succession Planning",
      "Irrevocable Trust Drafting",
      "Closely Held Entities",
      "Trust Funding",
      "Client Relationship Management",
    ],
    roles: [
      {
        title: "Senior Associate Attorney",
        from: "September 2019",
        to: "Present",
        bullets: [
          "Prepare and review Forms 706 and 709, working with appraisers and CPAs on valuation support.",
          "Design succession plans for closely held businesses, including buy-sell arrangements, entity restructuring, and trust-owned interests.",
          "Draft irrevocable life insurance trusts, grantor trusts, and spousal lifetime access trusts for high-net-worth families.",
          "Lead client meetings with business owners and their advisors, and manage the long-term relationship.",
          "Mentor junior associates on drafting and tax return review.",
        ],
      },
      {
        title: "Associate Attorney",
        from: "November 2017",
        to: "August 2019",
        bullets: [
          "Drafted wills, revocable trusts, and funding documents for a four-attorney estate planning boutique.",
          "Funded trusts by retitling accounts and real property and tracking completion with clients.",
          "Assisted with basic estate and gift tax filings under partner supervision.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2016" },
    other: [
      { title: "Master of Laws (LL.M.) in Taxation", school: "Southern Methodist University Dedman School of Law", month: "May 2017" },
      { title: "Bachelor of Business Administration in Finance", school: "Texas A&M University", month: "May 2013" },
    ],
    certs: ["State Bar of Texas | Admitted November 2017"],
  },

  "ep-tx-0467": {
    summary:
      "Texas-licensed Associate Attorney with two years of estate planning and probate experience at a Sugar Land boutique, with a drafting-heavy practice. Prepares complete wills, trusts, and powers of attorney packages, runs signing ceremonies, and files probate applications. Careful, organized, and quick to learn new matter types. Available to start a new role right away.",
    skills: [
      "Will & Trust Drafting",
      "Estate Planning Packages",
      "Probate Applications",
      "Signing Ceremonies",
      "Document Review",
      "Client Communication",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2024",
        to: "Present",
        bullets: [
          "Draft estate planning packages, including wills, revocable trusts, powers of attorney, and medical directives, for a steady flow of new clients.",
          "Run signing ceremonies and confirm execution, witnessing, and notarization requirements are met.",
          "Prepare and file probate applications, affidavits, and inventories for uncontested estates.",
          "Keep clients updated on open matters and answer routine document questions.",
          "Maintain form libraries and update templates after changes to Texas law.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2024" },
    other: [{ title: "Bachelor of Business Administration in Management", school: "Baylor University", month: "May 2021" }],
    certs: ["State Bar of Texas | Admitted November 2024"],
  },

  "ep-tx-0476": {
    summary:
      "Texas-licensed Associate Attorney with four years of client-facing estate planning practice at a Katy family and estates firm. Leads her own client meetings and prepares a high volume of wills, trusts, and related documents each month. Also files probate applications and supports guardianship matters. Organized, personable, and used to keeping a full drafting calendar moving.",
    skills: [
      "High-Volume Estate Drafting",
      "Client Meetings & Intake",
      "Revocable Trusts & Wills",
      "Probate Applications",
      "Guardianship Support",
      "Matter Management",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2022",
        to: "Present",
        bullets: [
          "Meet with new and returning clients and prepare fifteen to twenty estate plans a month, from simple wills to funded revocable trusts.",
          "File probate applications and prepare supporting affidavits in Fort Bend and Harris County courts.",
          "Assist with guardianship applications and annual reporting for family clients.",
          "Review and update older estate plans for clients after life changes such as marriage, divorce, or a move.",
          "Standardized the firm's intake questionnaire so drafts begin with complete family and asset information.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2022" },
    other: [{ title: "Bachelor of Arts in Psychology", school: "University of Houston", month: "May 2019" }],
    certs: ["State Bar of Texas | Admitted November 2022"],
  },

  "ep-tx-0503": {
    summary:
      "Texas-licensed Associate Attorney with six years of trust administration and probate experience in Austin, relocating to Houston. Manages trust administrations from the first beneficiary notice through final distribution and appears at contested probate hearings. Also drafts wills and trusts for a smaller share of the caseload. Steady with fiduciary clients and used to working through disputes.",
    skills: [
      "Trust Administration",
      "Contested Probate Hearings",
      "Fiduciary Reports",
      "Beneficiary Communications",
      "Will & Trust Drafting",
      "Estate Dispute Resolution",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "July 2022",
        to: "Present",
        bullets: [
          "Manage a docket of trust administrations, including notices, inventories, fiduciary reports, and distributions.",
          "Appear at contested probate hearings in Travis County, preparing witnesses and exhibits.",
          "Advise trustees and executors on fiduciary duties and beneficiary questions.",
          "Draft trust amendments, petitions for instructions, and settlement agreements among family members.",
          "Work with a paralegal team to keep administration deadlines on a shared calendar.",
        ],
      },
      {
        title: "Associate Attorney",
        from: "November 2020",
        to: "June 2022",
        bullets: [
          "Prepared wills, revocable trusts, and powers of attorney for individuals and couples at a seven-attorney firm.",
          "Filed probate applications and handled uncontested estates from opening to closing.",
          "Assisted with guardianship matters and sat in on client conferences.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2020" },
    other: [{ title: "Bachelor of Arts in Economics", school: "Texas Tech University", month: "May 2017" }],
    certs: ["State Bar of Texas | Admitted November 2020"],
  },

  "ep-tx-0519": {
    summary:
      "Texas and Oklahoma-licensed Senior Associate Attorney with eleven years of estate planning experience at a mid-size Dallas firm. Manages her own client base, supervises two paralegals, and handles wills, trusts, estate tax planning, and trust administrations. Experienced in multi-state planning for families with property in both states. Brings an established book of clients and strong referral relationships with advisors.",
    skills: [
      "Wills & Trusts",
      "Estate Tax Planning",
      "Trust Administration",
      "Multi-State Estate Planning",
      "Paralegal Supervision",
      "Business Development",
    ],
    roles: [
      {
        title: "Senior Associate Attorney",
        from: "February 2018",
        to: "Present",
        bullets: [
          "Manage a client base of individuals, families, and business owners from first meeting through ongoing plan updates.",
          "Design and draft revocable trusts, irrevocable trusts, and estate tax planning documents.",
          "Supervise two paralegals on drafting, funding, and administration deadlines.",
          "Guide trustees and executors through administrations in Texas and Oklahoma.",
          "Maintain referral relationships with CPAs, financial advisors, and wealth managers.",
        ],
      },
      {
        title: "Associate Attorney",
        from: "November 2015",
        to: "January 2018",
        bullets: [
          "Drafted wills, trusts, and powers of attorney and prepared probate filings at a small firm.",
          "Assisted with estate tax returns and valuation work under partner supervision.",
          "Handled client intake and followed matters through signing and funding.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2015" },
    other: [{ title: "Bachelor of Business Administration in Finance", school: "Texas Tech University", month: "May 2012" }],
    certs: ["State Bar of Texas | Admitted November 2015", "Oklahoma Bar Association | Admitted April 2017"],
  },

  "ep-ny-0207": {
    summary:
      "New York-licensed Associate Attorney with four years of trusts and estates experience at a Manhattan boutique. Drafts wills and trusts, prepares Surrogate's Court filings, and supports estate tax work for individuals and families. Careful with detail and comfortable with the New York court forms and procedures. Looking to keep growing in a trusts and estates practice.",
    skills: [
      "Wills & Trusts",
      "Surrogate's Court Filings",
      "Estate Tax Support",
      "Probate & Administration",
      "Client Counseling",
      "Estate Document Review",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "December 2022",
        to: "Present",
        bullets: [
          "Draft wills, revocable trusts, and powers of attorney for individuals and families in a trusts and estates boutique.",
          "Prepare probate petitions, citations, and fiduciary reports for filing in New York Surrogate's Courts.",
          "Assist with federal and New York estate tax returns, gathering asset and valuation information.",
          "Work with partners and clients on estate administrations from first meeting to closing.",
          "Review existing estate plans and prepare amendments after changes in family circumstances.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", school: "Brooklyn Law School", month: "May 2022" },
    other: [{ title: "Bachelor of Arts in History", school: "Binghamton University", month: "May 2019" }],
    certs: ["New York State Bar | Admitted December 2022"],
  },

  "ep-co-0133": {
    summary:
      "Colorado-licensed Associate Attorney with five years of estate planning and elder law experience at a Denver firm. Prepares wills and trusts, handles probate matters, and helps older clients and their families plan for long-term care and Medicaid eligibility. Patient with clients and families going through hard decisions. Looking for a practice that values careful, personal work.",
    skills: [
      "Wills & Trusts",
      "Medicaid & Long-Term Care Planning",
      "Probate Administration",
      "Elder Law Counseling",
      "Powers of Attorney",
      "Family Meetings",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2021",
        to: "Present",
        bullets: [
          "Plan for Medicaid eligibility and long-term care with older clients and their families, including asset review and application support.",
          "Draft wills, revocable trusts, and powers of attorney tailored to each client's family and health situation.",
          "Handle probate administrations in Denver area courts from filing through closing.",
          "Lead family meetings so everyone understands the plan and the next steps.",
          "Coordinate with care managers, financial planners, and social workers on client needs.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", school: "University of Denver Sturm College of Law", month: "May 2021" },
    other: [{ title: "Bachelor of Science in Human Development and Family Studies", school: "Colorado State University", month: "May 2018" }],
    certs: ["Colorado Supreme Court Bar | Admitted November 2021"],
  },

  "lit-tx-0390": {
    summary:
      "Texas-licensed Associate Attorney with four years of civil litigation experience in insurance defense at a Houston firm. Carries a full caseload of active files and takes depositions on her own. Skilled at evaluating claims, preparing written discovery, and keeping carrier clients informed. Looking for a broader civil litigation practice.",
    skills: [
      "Insurance Defense Litigation",
      "Depositions",
      "Written Discovery",
      "Motion Practice",
      "Case Evaluation & Reporting",
      "General Civil Litigation",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2022",
        to: "Present",
        bullets: [
          "Manage a caseload of about sixty active insurance defense and general civil files from pleadings through resolution.",
          "Take and defend depositions as first chair, including plaintiffs, treating providers, and fact witnesses.",
          "Draft written discovery, responses, motions for summary judgment, and mediation statements.",
          "Prepare case evaluations and status reports for carrier clients.",
          "Appear at hearings in Harris County state courts.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2022" },
    other: [{ title: "Bachelor of Arts in Criminology", school: "Sam Houston State University", month: "May 2019" }],
    certs: ["State Bar of Texas | Admitted November 2022"],
  },

  "lit-tx-0422": {
    summary:
      "Texas-licensed Senior Associate Attorney with seven years of commercial litigation experience at a Houston business litigation firm. Handles contract disputes, business tort claims, and appeals for companies and their owners. Has served as second chair at two trials and runs discovery from start to finish. Writes clearly and works well with both clients and trial teams.",
    skills: [
      "Contract Disputes",
      "Business Torts",
      "Discovery Management",
      "Appellate Briefing",
      "Trial Support",
      "Client Counseling",
    ],
    roles: [
      {
        title: "Senior Associate Attorney",
        from: "November 2019",
        to: "Present",
        bullets: [
          "Handle contract and business tort disputes for company clients, from demand letters through trial or settlement.",
          "Run discovery, including document productions, depositions, and expert coordination.",
          "Serve as second chair at two trials, preparing witnesses and exhibits.",
          "Draft appellate briefs and responses for matters appealed to Texas courts of appeals.",
          "Draft dispositive motions and advise clients on case strategy and risk.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2019" },
    other: [{ title: "Bachelor of Arts in English", school: "Trinity University", month: "May 2016" }],
    certs: ["State Bar of Texas | Admitted November 2019"],
  },

  "re-tx-0274": {
    summary:
      "Texas-licensed Associate Attorney with five years of commercial real estate experience at a Houston firm. Closes commercial purchases and leases, reviews title commitments and surveys, and works through closing checklists with minimal supervision. Experienced with lenders, title companies, and brokers. Reliable on tight closing schedules and careful with the documents.",
    skills: [
      "Commercial Closings",
      "Title Review",
      "Commercial Leasing",
      "Purchase & Sale Agreements",
      "Survey Review",
      "Closing Coordination",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "November 2021",
        to: "Present",
        bullets: [
          "Close commercial real estate purchases and sales, from contract review through funding and recording.",
          "Review title commitments, exceptions, and surveys and resolve issues with title companies.",
          "Draft and negotiate commercial leases, amendments, and estoppel certificates.",
          "Coordinate closing checklists with lenders, brokers, and opposing counsel.",
          "Prepare deeds, closing statements, and entity authority documents.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "May 2021" },
    other: [{ title: "Bachelor of Business Administration in Finance", school: "Texas A&M University", month: "May 2018" }],
    certs: ["State Bar of Texas | Admitted November 2021"],
  },

  "pl-tx-0611": {
    summary:
      "NALA Certified Paralegal with six years of estate planning experience at a Houston boutique. Prepares first drafts of wills and trusts, funds trusts, and runs signing ceremonies. Also handles probate filings and works with clients in both English and Spanish. Organized and detail-minded, and keeps attorneys' drafting calendars on track.",
    skills: [
      "Will & Trust Drafting",
      "Trust Funding",
      "Probate Filings",
      "Signing Ceremonies",
      "Bilingual Client Support (Spanish)",
      "Estate Document Management",
    ],
    roles: [
      {
        title: "Paralegal",
        from: "November 2020",
        to: "Present",
        bullets: [
          "Prepare first drafts of wills, revocable trusts, and powers of attorney for attorney review.",
          "Fund trusts by preparing assignments, deed drafts, and funding letters, and tracking completion with clients.",
          "Run signing ceremonies and confirm execution and notarization requirements are met.",
          "Prepare probate applications and supporting filings for attorney signature.",
          "Communicate with Spanish-speaking clients about documents, signing steps, and deadlines.",
        ],
      },
    ],
    primary: { title: "Paralegal Certificate", month: "May 2020" },
    other: [{ title: "Bachelor of Arts in Communication Studies", school: "University of Houston", month: "May 2018" }],
    certs: ["NALA Certified Paralegal (CP) | Earned August 2021"],
  },

  "pl-tx-0640": {
    summary:
      "Litigation Paralegal with four years of experience at an eleven-attorney Houston firm. Runs discovery for three attorneys, prepares responses and productions, and files in both state and federal courts. Supports trial preparation with exhibit lists, binders, and witness materials. Organized and dependable on deadlines.",
    skills: [
      "Discovery Responses & Productions",
      "State & Federal E-Filing",
      "Trial Preparation",
      "Document Review",
      "Deadline Calendaring",
      "Case File Management",
    ],
    roles: [
      {
        title: "Litigation Paralegal",
        from: "November 2022",
        to: "Present",
        bullets: [
          "Manage discovery for three attorneys, including tracking requests, drafting responses, and assembling document productions.",
          "File pleadings and motions through the state and federal e-filing systems and keep service records current.",
          "Prepare exhibit lists, trial binders, and witness materials for hearings and trial.",
          "Maintain court deadlines and scheduling orders on the firm calendar.",
          "Summarize deposition transcripts and organize case files for attorney review.",
        ],
      },
    ],
    primary: { title: "Paralegal Certificate", school: "San Jacinto College", month: "May 2022" },
    other: [{ title: "Bachelor of Arts in Criminal Justice", school: "University of Houston-Downtown", month: "May 2020" }],
    certs: ["Notary Public, State of Texas | Commissioned February 2023"],
  },

  "pi-tx-0158": {
    summary:
      "Bilingual Texas-licensed Associate Attorney with three years of personal injury experience at a Houston plaintiff firm. Works files from the first client call through demand, litigation, and depositions. Handles Spanish-language intake and keeps injured clients updated through treatment. Looking for more trial experience and second-chair opportunities.",
    skills: [
      "Pre-Litigation Demands",
      "Depositions",
      "Client Intake (English & Spanish)",
      "Medical Records Review",
      "Written Discovery",
      "Court Appearances",
    ],
    roles: [
      {
        title: "Associate Attorney",
        from: "June 2023",
        to: "Present",
        bullets: [
          "Handle personal injury files from intake through demand, suit, and resolution.",
          "Prepare demand letters with medical records, bills, and liability evidence for insurance carriers.",
          "Take and defend depositions and draft written discovery in filed cases.",
          "Conduct intake and client updates in Spanish and English throughout treatment.",
          "Appear at hearings and mediations in Harris County courts.",
        ],
      },
    ],
    primary: { title: "Juris Doctor (J.D.)", month: "December 2022" },
    other: [{ title: "Bachelor of Arts in Political Science", school: "Texas State University", month: "May 2019" }],
    certs: ["State Bar of Texas | Admitted May 2023"],
  },
};

function toEntry(role: Role): ResumeEntry {
  return { title: role.title, subtitle: `${CONF} | ${role.from} - ${role.to}`, bullets: role.bullets };
}

/** Generic fallback so a new sample candidate never renders empty (built only from the candidate's own data). */
function fallbackSpec(c: EnrichedCandidate): Spec {
  const isParalegal = c.role.includes("paralegal");
  return {
    summary: `${c.headline}. ${c.years} years of experience in ${c.mix.map((m) => m[0].toLowerCase()).join(", ")}.`,
    skills: c.tags.filter((t) => !/bar$/i.test(t)).slice(0, 6),
    roles: c.timeline.map((t) => ({
      title: isParalegal ? "Paralegal" : "Associate Attorney",
      from: t[0].split("–")[0],
      to: t[0].includes("now") ? "Present" : t[0].split("–")[1] || "",
      bullets: [t[2]],
    })),
    primary: { title: isParalegal ? "Paralegal Certificate" : "Juris Doctor (J.D.)", month: "May" },
    other: [],
    certs: c.bars.map((b) => `${b} bar | Admitted`),
  };
}

export function buildSampleResume(c: EnrichedCandidate): ResumeDoc {
  const spec = SPECS[c.id.toLowerCase()] || fallbackSpec(c);
  const city = findCity(c.city);
  const location = city ? `${city.name}, ${city.stateName}` : c.area;

  return {
    title: "Confidential candidate profile",
    location,
    sections: [
      { heading: "Professional Summary", type: "text", content: spec.summary },
      { heading: "Core Skills", type: "bullet_list", items: spec.skills },
      { heading: "Work Experience", type: "detailed_list", entries: spec.roles.map(toEntry) },
      {
        heading: "Education",
        type: "detailed_list",
        entries: [
          {
            title: spec.primary.title,
            subtitle: `${spec.primary.school || c.schoolNameSample} | ${spec.primary.month}`,
            bullets: [],
          },
          ...spec.other.map((d) => ({ title: d.title, subtitle: `${d.school} | ${d.month}`, bullets: [] as string[] })),
        ],
      },
      { heading: "Certifications & Licenses", type: "bullet_list", items: spec.certs },
    ],
  };
}
