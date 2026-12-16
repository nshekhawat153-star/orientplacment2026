// Industry landing pages: approved copy (.loop/16-industry-pages/CONTENT.md, owner approved 8 Dec 2026).
// Verified facts only. No fee percentage, no phone numbers, no timing promise other than "We reply quickly".
export type IndustrySlug = "legal" | "finance" | "executives";

export interface Industry {
  slug: IndustrySlug;
  /** Name used in the breadcrumb and JSON-LD */
  name: string;
  /** Page <title> (<= 60 chars) */
  title: string;
  /** Meta description (<= 160 chars) */
  description: string;
  /** JSON-LD Service serviceType */
  serviceType: string;
  eyebrow: string;
  h1: string;
  h1Accent: string;
  lead: string;
  /** Phrases inside the lead that get the marker underline */
  leadMarks: string[];
  underButton: string[];
  /** legal = the four verified facts; rating = Google rating only */
  proof: "legal" | "rating";
  problem: {
    kicker: string;
    title: string;
    accent: string;
    lead?: string;
    cards: Array<{ title: string; text: string }>;
  };
  who: {
    kicker: string;
    title: string;
    accent: string;
    lead?: string;
    cards: Array<{ title: string; text: string; /** icon id, see ICONS in IndustryParts.tsx */ icon?: string }>;
    /** Legal only */
    areas?: { title: string; items: string[] };
  };
  /** Executives only */
  confidential?: {
    kicker: string;
    title: string;
    accent: string;
    lead: string;
    bullets: Array<{ title: string; text: string }>;
  };
  /** Executives only */
  compare?: {
    kicker: string;
    title: string;
    accent: string;
    lead: string;
    columns: [string, string, string];
    rows: Array<[string, string, string]>;
  };
  /** Executives only */
  leader?: {
    title: string;
    accent: string;
    text: string;
    photo: string;
    name: string;
    role: string;
  };
  /** Finance only */
  directHire?: { title: string; accent: string; text: string };
  how: {
    kicker: string;
    title: string;
    accent: string;
    steps: Array<{ t: string; d: string }>;
  };
  terms: {
    kicker: string;
    title: string;
    accent: string;
    lead: string;
    tiles: Array<{ title: string; text: string }>;
  };
  /** Legal only: review ids from src/data/index.ts (text is read from the data, never retyped) */
  reviews?: {
    title: string;
    accent: string;
    sub: string;
    items: Array<{ id: string; byline: string; initials: string; highlights: string[] }>;
  };
  /** Photo beside the "Who we place" role index (credits: .loop/21-industry-visuals/IMAGE-CREDITS.md) */
  whoPhoto: { src: string; alt: string };
  /** Static example candidate card shown under "How it works" (format proof, not a real person) */
  exampleCard: {
    location: string;
    title: string;
    /** Small line under the title, e.g. the bar admission or CPA */
    credential?: { label: string; value: string };
    years: number;
    pay: string;
    skills: [string, string, string];
  };
  faq: Array<{ q: string; a: string }>;
  closing: { title: string; accent: string; line: string; next: string[] };
}

const TERMS_KICKER = "Our terms";
const TERMS_TITLE = "Clear terms,";
const TERMS_ACCENT = "before you meet anyone.";
const TERMS_LEAD = "No surprises. Here’s how working with us is set up.";

// Same five tiles for every industry. CONTENT.md only swaps "firm" for "company" where the word appears;
// none of these tiles uses it, so the wording is identical.
function terms(): Industry["terms"]["tiles"] {
  return [
    {
      title: "Contingency basis",
      text: "No upfront fees or retainer. You only pay if you hire our candidate and they start working for you.",
    },
    {
      title: "Invoiced on the first day",
      text: "One placement fee, invoiced on your hire’s first day of employment and due within 15 days.",
    },
    {
      title: "90-day replacement guarantee",
      text: "If your hire leaves within 90 days, we search again at no extra fee. Conditions are in the fee agreement.",
    },
    {
      title: "Non-exclusive",
      text: "Keep your own job posts or other recruiters going alongside us. You don’t have to choose.",
    },
    {
      title: "Direct hire only",
      text: "Permanent positions on your own team. We don’t place temporary or contract staff at all.",
    },
  ];
}

const HOW_KICKER = "How it works";
const HOW_TITLE = "Four steps, and";
const HOW_ACCENT = "nothing upfront.";

export const industries: Industry[] = [
  {
    slug: "legal",
    name: "Legal",
    title: "Legal Recruiters for Law Firms | Attorneys & Paralegals",
    description:
      "Legal recruiters for law firms hiring attorneys, paralegals and legal staff. No upfront fees: you only pay if you hire. 90-day replacement guarantee.",
    serviceType: "Legal recruiting",
    eyebrow: "Legal recruiting",
    h1: "Law firm recruiters for your next",
    h1Accent: "attorney or paralegal.",
    lead: "When a position stays open, your attorneys end up covering the files. As legal recruiters for firms across the US, we find associates, paralegals and legal staff on a contingency basis, with no upfront fees.",
    leadMarks: ["no upfront fees"],
    underButton: ["No upfront fees", "You only pay if you hire", "Non-exclusive"],
    proof: "legal",
    problem: {
      kicker: "Sound familiar?",
      title: "Hiring is hard to fit around",
      accent: "billable work.",
      lead: "Most firms we work with have 10 to 100 people. Here’s what we hear when a position opens.",
      cards: [
        {
          title: "The job post isn’t bringing the right people.",
          text: "Plenty of applicants, few with the practice-area experience or bar admission you need.",
        },
        {
          title: "The good attorneys already have jobs.",
          text: "The associate you want is doing well somewhere else and isn’t applying to job posts.",
        },
        {
          title: "Interviews eat into your week.",
          text: "Every hour spent screening is an hour not spent on clients.",
        },
      ],
    },
    who: {
      kicker: "Who we place",
      title: "Attorneys, paralegals and",
      accent: "legal staff.",
      lead: "Tell us the practice area and level, and we’ll look for people who match.",
      cards: [
        {
          title: "Associate attorneys",
          text: "Junior to senior associates, including lateral moves. Most firms ask for 2 to 5 years of experience.",
          icon: "briefcase",
        },
        {
          title: "Senior attorneys and partners",
          text: "Of counsel, trial attorneys, managing attorneys and lateral partners, including those with a book of business.",
          icon: "scale",
        },
        {
          title: "Paralegals and legal assistants",
          text: "Litigation paralegals, legal assistants and legal secretaries who keep cases and files moving.",
          icon: "document",
        },
        {
          title: "In-house and operations",
          text: "In-house and general counsel, compliance and contracts professionals, and intake, billing and firm administrators.",
          icon: "building",
        },
      ],
      areas: {
        title: "Practice areas we recruit for",
        items: [
          "Litigation",
          "Estate planning and probate",
          "Personal injury",
          "Family law",
          "Real estate",
          "Insurance defense",
          "Corporate and transactional",
          "Employment",
          "Immigration",
          "Workers’ compensation",
          "Intellectual property",
        ],
      },
    },
    how: {
      kicker: HOW_KICKER,
      title: HOW_TITLE,
      accent: HOW_ACCENT,
      steps: [
        {
          t: "Tell us about the position.",
          d: "The practice area, years of experience, bar admission, office setup and pay range. A few details is enough to start.",
        },
        {
          t: "We find and talk with candidates.",
          d: "We search our network and reach out to people who fit. Everyone we send is someone our team has spoken with.",
        },
        {
          t: "See who fits before you commit.",
          d: "We send a redacted resume, so you can judge the experience first. Seeing one commits you to nothing.",
        },
        {
          t: "Sign, meet and hire.",
          d: "When you’d like to meet someone, you sign our fee agreement and we share their details with the candidate’s approval.",
        },
      ],
    },
    terms: { kicker: TERMS_KICKER, title: TERMS_TITLE, accent: TERMS_ACCENT, lead: TERMS_LEAD, tiles: terms() },
    reviews: {
      title: "What law firms",
      accent: "say about us.",
      sub: "Kind words from law firms that hired through Orion.",
      items: [
        { id: "travis-bowen", byline: "Bowen Law Group", initials: "TB", highlights: ["successfully placed 2 new team members", "excellent at follow-up"] },
        { id: "brett-zimmerman", byline: "Zimmerman Law Firm", initials: "BZ", highlights: ["finding me a perfect candidate", "above and beyond with his follow up"] },
        { id: "daffner-law", byline: "Google review", initials: "DL", highlights: ["highly recommended"] },
      ],
    },
    whoPhoto: {
      src: "/images/industries/who-legal.jpg",
      alt: "A woman lawyer in a law office reading through a legal document",
    },
    exampleCard: {
      location: "Miami, FL",
      title: "Litigation Associate",
      credential: { label: "Bar", value: "Florida" },
      years: 6,
      pay: "$135k",
      skills: ["Motion practice and briefing", "Depositions and discovery", "Case management"],
    },
    faq: [
      {
        q: "How much does a legal recruiter cost?",
        a: "Nothing upfront. We work on a contingency basis, so you only pay a placement fee if you hire our candidate and they start. The fee is set out in our fee agreement before you meet anyone.",
      },
      {
        q: "What does a law firm recruiter do?",
        a: "We take the details of your open position, find attorneys or paralegals who fit and talk with each of them. You see their experience first, then choose who to interview and who to hire.",
      },
      {
        q: "Can you help us hire a paralegal?",
        a: "Yes. We place litigation paralegals, legal assistants and legal secretaries on the same terms as attorneys: no upfront fees, and you only pay if you hire.",
      },
      {
        q: "What happens if the hire doesn’t work out?",
        a: "Our 90-day replacement guarantee covers it. If they resign or are let go within 90 days of starting, we search again at no extra fee. It applies when the invoice was paid on time, and not if the position is eliminated, the firm reorganizes or the role changes in a material way.",
      },
      {
        q: "Do we have to work with you exclusively?",
        a: "No. Our fee agreement is non-exclusive, so you can keep posting the job or work with other recruiters at the same time.",
      },
      {
        q: "What is a redacted resume?",
        a: "It’s a candidate’s resume with their name and current firm removed (also called a blind resume). It lets you judge the experience while protecting the candidate’s confidentiality.",
      },
      {
        q: "Do you recruit for firms outside Florida?",
        a: "Yes. We’re based in Fort Lauderdale and place attorneys and paralegals with firms across the US.",
      },
      {
        q: "Is this legal staffing or direct hire?",
        a: "Direct hire only. The people we place join your firm permanently; we don’t supply temporary or contract staff.",
      },
    ],
    closing: {
      title: "Let’s find the right person for",
      accent: "your firm.",
      line: "Tell us about the open position. We reply quickly, and you only pay if you hire.",
      next: [
        "We talk through the position with you: practice area, experience and pay.",
        "We send candidates our team has spoken with.",
        "You decide who to meet, and when.",
      ],
    },
  },
  {
    slug: "finance",
    name: "Finance and accounting",
    title: "Accounting & Finance Recruiters | Direct Hire | Orion",
    description:
      "Accounting and finance recruiters for accountants, controllers, tax, FP&A and CFO roles. Direct hire, no upfront fees: you only pay if you hire.",
    serviceType: "Finance and accounting recruiting",
    eyebrow: "Finance and accounting recruiting",
    h1: "Accounting and finance recruiters, from staff accountant",
    h1Accent: "to CFO.",
    lead: "When the person who knows your books leaves, everyone feels it at close. We find accountants, controllers and finance leaders for companies and CPA firms across the US, with no upfront fees.",
    leadMarks: ["no upfront fees"],
    underButton: ["No upfront fees", "Direct hire", "Non-exclusive"],
    proof: "rating",
    problem: {
      kicker: "Sound familiar?",
      title: "A finance opening",
      accent: "touches everything.",
      cards: [
        {
          title: "The posting brings volume, not fit.",
          text: "Lots of resumes, very few who have owned a close or know your system.",
        },
        {
          title: "Your team is covering the gap.",
          text: "Reconciliations and reports still need doing, and busy season doesn’t move.",
        },
        {
          title: "The people you want aren’t looking.",
          text: "Strong senior accountants and controllers usually have jobs they like and aren’t applying.",
        },
      ],
    },
    who: {
      kicker: "Who we place",
      title: "Roles we fill for",
      accent: "finance teams.",
      lead: "Permanent hires for in-house finance teams and for CPA firms.",
      cards: [
        { title: "Accountants", text: "Staff accountants, senior accountants and accounting managers who keep the books current.", icon: "calculator" },
        { title: "Controllers", text: "Assistant controllers and controllers who own the close and reporting.", icon: "checklist" },
        {
          title: "Tax and audit (CPA firms)",
          text: "Tax seniors, tax managers, audit seniors and audit managers, CPA or CPA-eligible.",
          icon: "receipt",
        },
        {
          title: "Analysts and FP&A",
          text: "Financial analysts and FP&A managers who build budgets and forecasts.",
          icon: "chart",
        },
        {
          title: "Operations and billing",
          text: "AP and AR, bookkeepers, payroll specialists and managers, billing coordinators and legal billing staff.",
          icon: "card",
        },
        {
          title: "Finance leadership",
          text: "Finance directors, VPs of finance and CFOs, on the same terms.",
          icon: "trending",
        },
      ],
    },
    how: {
      kicker: HOW_KICKER,
      title: HOW_TITLE,
      accent: HOW_ACCENT,
      steps: [
        {
          t: "Tell us about the position.",
          d: "The role, the systems you use (QuickBooks, NetSuite, Sage Intacct or others), whether a CPA is required, and the pay range.",
        },
        {
          t: "We find and talk with candidates.",
          d: "We reach out to people who match and speak with each before you see anyone, looking at teamwork, not only technical skills.",
        },
        {
          t: "See who fits before you commit.",
          d: "We send a redacted resume first, so you can judge the experience. Reading it commits you to nothing.",
        },
        {
          t: "Sign, meet and hire.",
          d: "Sign our fee agreement when you’d like to meet someone, and we share their details with the candidate’s approval.",
        },
      ],
    },
    directHire: {
      title: "Permanent hires,",
      accent: "not temp cover.",
      text: "We only place direct-hire, permanent positions. If you need short-term help to get through an audit or busy season, a temp agency is the better fit, and we’ll happily tell you so. If you need someone who’ll stay and own the work, that’s what we do.",
    },
    terms: { kicker: TERMS_KICKER, title: TERMS_TITLE, accent: TERMS_ACCENT, lead: TERMS_LEAD, tiles: terms() },
    whoPhoto: {
      src: "/images/industries/who-finance.jpg",
      alt: "A finance professional reading printed budget spreadsheets at a table",
    },
    exampleCard: {
      location: "Austin, TX",
      title: "Controller",
      credential: { label: "", value: "CPA" },
      years: 9,
      pay: "$150k",
      skills: ["Month-end close and reporting", "NetSuite", "Audit preparation"],
    },
    faq: [
      {
        q: "How much does an accounting recruiter cost?",
        a: "Nothing upfront. You only pay a placement fee if you hire our candidate and they start, and the fee is in our fee agreement before you meet anyone. It’s invoiced on their first day and due in 15 days.",
      },
      {
        q: "Do you recruit controllers and CFOs?",
        a: "Yes. We fill finance leadership positions from assistant controller to CFO, on the same contingency terms as every other hire.",
      },
      {
        q: "Do you work with CPA firms?",
        a: "Yes. We place tax and audit seniors and managers, along with the accounting staff who support them.",
      },
      {
        q: "Do you offer temp or contract accounting staff?",
        a: "No, we’re direct hire only. The people we place join your team permanently.",
      },
      {
        q: "What happens if the hire doesn’t work out?",
        a: "If they resign or are let go within 90 days of starting, we search again at no extra fee. Full conditions are in the fee agreement.",
      },
      {
        q: "Can we keep the search confidential?",
        a: "Yes. Tell us who mustn’t know, and we’ll describe the position without naming your company until you’re ready.",
      },
      {
        q: "Do we have to work with you exclusively?",
        a: "No. The fee agreement is non-exclusive, so you can keep your own job posting running.",
      },
      {
        q: "Where do you recruit?",
        a: "We’re based in Fort Lauderdale and place finance and accounting professionals with companies and firms across the US.",
      },
    ],
    closing: {
      title: "Tell us about",
      accent: "your finance team.",
      line: "Share the role and what you need. We reply quickly, and you only pay if you hire.",
      next: [
        "We talk through the role, your systems and the pay range.",
        "We send candidates our team has spoken with.",
        "You decide who to meet, and when.",
      ],
    },
  },
  {
    slug: "executives",
    name: "Executive search",
    title: "Executive Recruiters | Confidential Contingency Search",
    description:
      "Executive recruiters for CEO, COO, VP and director hires. Contingency executive search: no retainer, you only pay if you hire. Based in Fort Lauderdale.",
    serviceType: "Executive search",
    eyebrow: "Executive search",
    h1: "Executive recruiters for your next",
    h1Accent: "senior leader.",
    lead: "Choosing a leader is a big decision, and often a quiet one. We search for senior hires on contingency, so there’s no retainer and you only pay if you hire our candidate and they start.",
    leadMarks: ["no retainer"],
    underButton: ["No retainer", "Confidential", "90-day replacement guarantee"],
    proof: "rating",
    problem: {
      kicker: "When to call us",
      title: "The moments a leadership",
      accent: "search starts.",
      cards: [
        {
          title: "Replacing someone who’s still in the role.",
          text: "You need to plan the change before anyone hears about it.",
        },
        {
          title: "A new leadership position as you grow.",
          text: "The business has outgrown the current team and needs someone to run a function.",
        },
        {
          title: "A search that has stalled.",
          text: "You’ve posted or asked around, and the right person hasn’t appeared.",
        },
      ],
    },
    who: {
      kicker: "Who we place",
      title: "Senior hires across",
      accent: "the business.",
      cards: [
        { title: "C-suite", text: "CEOs, COOs, CFOs and other chief officers who lead the whole business.", icon: "star" },
        {
          title: "Vice presidents and heads of function",
          text: "Vice presidents and heads of operations, sales, finance, HR and other functions.",
          icon: "users",
        },
        { title: "Directors", text: "Director-level leaders who run a team, a department or a key function.", icon: "layers" },
        {
          title: "Partners, counsel and practice leaders",
          text: "General counsel, practice leaders and lateral law firm partners, including those with a book of business.",
          icon: "scale",
        },
      ],
    },
    confidential: {
      kicker: "Confidential search",
      title: "A quiet search,",
      accent: "on your terms.",
      lead: "You decide who knows about the search and when.",
      bullets: [
        {
          title: "Candidates are protected too.",
          text: "You see a redacted resume first; names are shared only with the candidate’s approval.",
        },
        {
          title: "Your company isn’t named at first.",
          text: "We describe the position to candidates without naming you until you’re ready.",
        },
        {
          title: "No public job post.",
          text: "We approach people directly instead of advertising the role anywhere.",
        },
        { title: "Your current team stays out of it.", text: "We never contact the person you’re replacing or their team." },
      ],
    },
    compare: {
      kicker: "How we work",
      title: "Contingency or retained:",
      accent: "which fits you?",
      lead: "Both are sound ways to hire a leader. The difference is mostly when you pay.",
      columns: ["", "Retained search", "Our contingency search"],
      rows: [
        ["When you pay", "In stages while the search runs", "Only if you hire our candidate and they start"],
        ["If no one is hired", "Fees paid so far are usually kept", "You owe nothing"],
        ["Working with other firms", "Usually one firm, exclusively", "Non-exclusive: work with others if you like"],
        ["Good fit when", "You want one firm on a long search", "You’d like to see candidates before you spend anything"],
      ],
    },
    leader: {
      title: "Led by",
      accent: "someone who’s done it.",
      text: "Our co-founder Jon Missirlian has spent about 20 years in recruiting and focuses on senior leadership hires. You talk with him directly about the position and who’s right for it.",
      photo: "/images/founders/jon-missirlian.jpg",
      name: "Jon Missirlian",
      role: "Co-Founder",
    },
    how: {
      kicker: HOW_KICKER,
      title: HOW_TITLE,
      accent: HOW_ACCENT,
      steps: [
        {
          t: "Tell us about the position.",
          d: "What the role needs to achieve, the pay range, and who mustn’t know about the search.",
        },
        {
          t: "We search and talk with candidates.",
          d: "We approach people who fit and speak with each of them before you see anyone.",
        },
        {
          t: "See who fits before you commit.",
          d: "We send a redacted resume first, so you can judge the experience. Reading it commits you to nothing.",
        },
        {
          t: "Sign, meet and hire.",
          d: "Sign the fee agreement when you’d like to meet someone, and we share their details with the candidate’s approval.",
        },
      ],
    },
    terms: { kicker: TERMS_KICKER, title: TERMS_TITLE, accent: TERMS_ACCENT, lead: TERMS_LEAD, tiles: terms() },
    whoPhoto: {
      src: "/images/industries/who-executives.jpg",
      alt: "Two senior professionals talking quietly in armchairs, one listening and taking notes",
    },
    exampleCard: {
      location: "Chicago, IL",
      title: "VP of Operations",
      years: 15,
      pay: "$240k",
      skills: ["Multi-site operations", "P&L ownership", "Team leadership"],
    },
    faq: [
      {
        q: "Is contingency executive search right for senior roles?",
        a: "Yes, for many companies. The fee model changes when you pay, not how carefully the search is run. Retained search suits some long, exclusive searches; contingency suits you if you’d rather see candidates before paying anything.",
      },
      {
        q: "How much do executive recruiters charge?",
        a: "Nothing upfront with us. You only pay a placement fee if you hire our candidate and they start, and the fee is set in our fee agreement before you meet anyone.",
      },
      {
        q: "What’s the difference between retained and contingency search?",
        a: "On a retained search you pay in stages while the firm works, whether or not you hire. On a contingency search you pay only when your new leader starts.",
      },
      {
        q: "How do you keep an executive search confidential?",
        a: "You see a redacted resume first, and names are shared only with the candidate’s approval. We don’t name your company to candidates until you’re ready, and we never contact the person you’re replacing.",
      },
      {
        q: "How long does an executive search take?",
        a: "It depends on the role and the market, and senior searches usually take longer than other hires. We reply quickly, and we’ll talk honestly about timing at the start.",
      },
      {
        q: "Can we use you alongside a retained firm?",
        a: "Yes. Our fee agreement is non-exclusive, so you’re free to work with other firms at the same time.",
      },
      {
        q: "What happens if the hire doesn’t work out?",
        a: "If they resign or are let go within 90 days of starting, we search again at no extra fee. Full conditions are in the fee agreement.",
      },
    ],
    closing: {
      title: "Start a confidential search for",
      accent: "your next leader.",
      line: "Tell us about the position and who needs to know. We reply quickly, and you only pay if you hire.",
      next: [
        "We talk through the position and who needs to know about the search.",
        "We send candidates our team has spoken with.",
        "You decide who to meet, and when.",
      ],
    },
  },
];

export function findIndustry(slug: string): Industry | undefined {
  return industries.find((i) => i.slug === slug);
}
