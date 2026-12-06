import type { Faq, GuideMeta, LinkItem } from "@/components/guide/types";
import { SITE } from "@/components/guide/types";

export const meta: GuideMeta = {
  title: "Best Law Firms to Work For: Get Your List | Orion Placement",
  description: "Tell us your practice area and city and get a confidential list of law firms that fit, plus what to look for first. Free for candidates.",
  path: "/best-law-firms",
  ogImage: {
    file: `${SITE}/images/resources/job-seekers-courthouse.jpg`,
    width: 900,
    height: 1200,
    alt: "A tall stone courthouse-style building rising above a city street at dusk",
  },
};

export const hero = {
  h1: "Find the best law firms to work for",
  lead: "Every attorney's \"best firm\" is a little different. Tell us what you practice and where, and our team will send you a list of firms that fit, confidentially and free.",
};

export const questions = [
  "How do attorneys here get mentored, and who would I work with day to day?",
  "What are the billing or hours expectations, and how are they tracked?",
  "How is work assigned, and how do I get the kinds of matters I want?",
  "When do associates start working with clients directly?",
  "How are bonuses decided, and are the rules written down?",
  "What is the hybrid or remote policy, and has it changed recently?",
  "What does the path to partnership or advancement look like, and who has taken it recently?",
  "How many attorneys have left in the past couple of years, and why?",
];

export const goodPlace = [
  "A good law firm to work for has a culture that fits you, real mentoring, pay that's out in the open, a workload you can keep up with and a clear path forward.",
  "In our view, small and mid-size firms often give attorneys client contact earlier. That's our view, not a rule for every firm, and it's why our judging tests lean that way.",
];

export const faqs: Faq[] = [
  {
    q: "How do I find a good law firm to work for?",
    a: "Start with what matters to you: practice focus, pay, work arrangement and mentoring. Check public reviews, ask the questions on this page in your interviews, or tell us your practice area and city and our team will send you a list of firms that fit.",
  },
  {
    q: "What is a boutique law firm?",
    a: "A boutique law firm is a smaller firm that focuses on one practice area or a few related ones, such as estate planning or litigation.",
  },
  {
    q: "How does the list of firms work?",
    a: "You tell us your practice area and city; our team reviews the firms we work with that match and emails you. It's free and confidential.",
  },
  { q: "Do firms see my name?", a: "No firm sees your name until you say yes." },
  { q: "Is it free?", a: "Always free for candidates." },
];

export const moveLinks = [
  "**Ready to talk?** [Submit your resume](/upload-resume) in confidence. No firm sees your name until you say yes.",
  "**Want to see what's open?** Browse [open jobs](/jobs).",
  "**Curious about your pay?** Try [Salary Check](/salary-check), or see the [salary guide](/salaries).",
];

export const related: LinkItem[] = [
  { label: "Salary guide", href: "/salaries" },
  { label: "Salary check", href: "/salary-check" },
  { label: "Open jobs", href: "/jobs" },
  { label: "Submit your resume", href: "/upload-resume" },
];

export const sourcesLine = "The judging tests are Orion Placement's own view of what makes a firm a good place to work. We don't name firms on this page.";
