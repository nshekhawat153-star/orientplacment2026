// The plan, tips and outreach template used in the emailed guide and on the guide pages.
import type { Side, Timeline } from "./types";

export const TIMELINE_LABEL: Record<Timeline, string> = {
  asap: "As soon as possible",
  month: "Within a month",
  planning: "Just planning",
};

export type PlanStep = { when: "This week" | "Next two weeks" | "If it's still open"; text: string };

export const PLANS: Record<Side, Record<Timeline, PlanStep[]>> = {
  post: {
    asap: [
      { when: "This week", text: "Write the posting with the pay range. Put it on your top pick, and on LinkedIn and Indeed, the same day." },
      { when: "Next two weeks", text: "Check who is applying. If few people do, add a promotion budget or a second board from your list." },
      { when: "If it's still open", text: "Ask your team for referrals, then message people directly. Think about a recruiter for a hard-to-fill role." },
    ],
    month: [
      { when: "This week", text: "Write the posting with the pay range and post it on your top pick." },
      { when: "Next two weeks", text: "Add your second and third picks. Ask your team who they know." },
      { when: "If it's still open", text: "Promote the post on LinkedIn or Indeed, and reach out to people directly." },
    ],
    planning: [
      { when: "This week", text: "Write a short role description and decide the pay range. You will need both for any posting." },
      { when: "Next two weeks", text: "Join the association groups on your list and tell your team you are planning to hire." },
      { when: "If it's still open", text: "Post when you are ready. Start with your top pick, so the post lands in front of people who already know you." },
    ],
  },
  hire: {
    asap: [
      { when: "This week", text: "Message ten people you already know in the field. Ask for names, not a favor." },
      { when: "Next two weeks", text: "Contact your top picks and send the outreach message below to the people they suggest." },
      { when: "If it's still open", text: "Widen the search by city or experience level. Think about a recruiter for a hard-to-fill role." },
    ],
    month: [
      { when: "This week", text: "Ask your team and clients for introductions. Pick your top two sources from the list." },
      { when: "Next two weeks", text: "Contact each source and send the outreach message below to the people you find." },
      { when: "If it's still open", text: "Add your third pick and follow up with anyone who has not replied." },
    ],
    planning: [
      { when: "This week", text: "Choose one or two sources and learn how they work. Many have events and calendars." },
      { when: "Next two weeks", text: "Join a group, attend an event or introduce yourself to a career office." },
      { when: "If it's still open", text: "Keep in touch with the people you meet, so you have names ready when the opening is real." },
    ],
  },
};

export const POSTING_TIPS: string[] = [
  "Show the pay range. Some places require it, and people skip posts without one.",
  "Open with the work and the team, then the requirements. Keep the list of requirements short.",
  "Say where the role sits: on-site, hybrid or remote, and which state or city.",
];

export const OUTREACH_TEMPLATE = {
  subject: "A role I thought of you for",
  body: [
    "Hi [first name],",
    "I'm [your name] at [firm or company] in [city]. I came across your name through [where you found them], and I wanted to reach out.",
    "We're hiring a [role]. It's [on-site, hybrid or remote], and the pay range is [range]. I think your background in [their specialty] could fit.",
    "If you're open to a quick call, I'd be glad to tell you more. If the timing isn't right, no worries at all. Would you know someone who might be interested?",
    "Thank you,",
    "[your name]",
  ],
};
