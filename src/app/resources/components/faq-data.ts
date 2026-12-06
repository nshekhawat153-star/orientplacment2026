// Single source for the visible FAQ and the FAQPage JSON-LD (answers are plain text; `links` only marks link text in the visible version).
export type Faq = { q: string; a: string; links?: { text: string; href: string }[] };

export const FAQS: Faq[] = [
  {
    q: "How much does a legal recruiter cost?",
    a: "We work on a contingency basis with no upfront fees. You only pay if you hire our candidate and they start working for you. The fee is set out in our fee agreement, so you’ll know it before we release a candidate’s name and contact details. Details are on our fees page.",
    links: [{ text: "fees page", href: "/fees" }],
  },
  {
    q: "What is a redacted resume?",
    a: "A redacted resume (also called a blind resume) shows a candidate’s experience without their name or employer. We release their details with their approval, once the fee agreement is in place.",
  },
  {
    q: "Where can I see what attorneys and paralegals earn?",
    a: "Our salary guides show pay bands by role, city and years of experience. Candidates can also use Salary Check to compare their own base with the market.",
    links: [
      { text: "salary guides", href: "/salaries" },
      { text: "Salary Check", href: "/salary-check" },
    ],
  },
  {
    q: "Does it cost anything to apply?",
    a: "No. It’s always free for candidates, and your details stay confidential until you say yes.",
  },
];
