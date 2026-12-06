/* ------------------------------------------------------------------
   Homepage review content (kept out of the component). Public Google reviews only, taken from
   src/data (reviews) and the client-approved hire-attorneys page
   (bylines, plus the Duncan Bernardo and Josh reviews). Quotes are verbatim
   apart from obvious typos; "…" marks a cut, later sentences may be dropped.
   Left out on purpose: the "hire a great engineer" review (IT roles
   are no longer promoted), and one quote whose reviewer name differs
   between the two sources.
   ------------------------------------------------------------------ */

export interface HomeReview {
  id: string;
  name: string;
  byline: string;
  quote: string;
  /** Phrases drawn out in white */
  marks: string[];
}

export const FEATURED_REVIEW: HomeReview = {
  id: "travis-bowen",
  name: "Travis Bowen",
  byline: "Managing Partner · Bowen Law Group",
  quote:
    "Justin Sofman and Jon Missirlian have been relentless in helping us with the staffing needs of our Firm. They have successfully placed 2 new team members with us and we will use them for all of our future staffing needs.",
  marks: ["relentless", "successfully placed 2 new team members", "all of our future staffing needs"],
};

export const EMPLOYER_REVIEWS: HomeReview[] = [
  {
    id: "brett-zimmerman",
    name: "Brett Zimmerman",
    byline: "Managing Attorney · Zimmerman Law Firm",
    quote:
      "Jon did an amazing job finding me a perfect candidate for my company. He’s above and beyond with his follow up with candidates. I will be using Orion Placement and Jon for all my future hires!",
    marks: ["finding me a perfect candidate", "all my future hires"],
  },
  {
    id: "lainie-james",
    name: "Lainie James",
    byline: "Employer client",
    quote:
      "Jon Missirlian has been a trusted recruiter for MS&A for quite some time, consistently delivering high-quality candidates. … I know I can always rely on him to find top-tier talent.",
    marks: ["consistently delivering high-quality candidates"],
  },
  {
    id: "duncan-bernardo",
    name: "Duncan Bernardo",
    byline: "Employer client",
    quote:
      "Working with Justin and the Orion team was a fantastic experience. They were consistent, responsive, and did what they said they would.",
    marks: ["did what they said they would"],
  },
  {
    id: "josh",
    name: "Josh",
    byline: "Employer client",
    quote:
      "Their team is professional, attentive, and truly understands how to match the right talent with the right opportunities.",
    marks: ["match the right talent with the right opportunities"],
  },
  {
    id: "daffner-law",
    name: "Daffner Law",
    byline: "Employer client",
    quote: "Very attentive and does an excellent job - highly recommended!",
    marks: ["highly recommended!"],
  },
];

export const CANDIDATE_REVIEWS: HomeReview[] = [
  {
    id: "n-brown",
    name: "N Brown",
    byline: "Placed by Orion",
    quote:
      "They set great expectations and delivered for me within less than a week. This is perhaps the best result I have ever had while working through a placement agency. Their process is simple and effective; I felt like I had someone on the inside working for me.",
    marks: ["delivered for me within less than a week", "someone on the inside working for me"],
  },
  {
    id: "rafael-jimenez",
    name: "Rafael Jimenez",
    byline: "Paralegal · Placed by Orion",
    quote:
      "Justin at Orion was able to find me a perfect paralegal position within two weeks of us getting in touch. I am forever grateful to Justin as the position and employer are exactly what I was looking for.",
    marks: ["within two weeks"],
  },
  {
    id: "derek-letellier",
    name: "Derek Letellier",
    byline: "Placed by Orion",
    quote:
      "Jon did a phenomenal job connecting me to a fantastic opportunity. From the beginning, he was incredibly responsive, kept the process flowing, answered all the questions I had, and helped me secure my next role.",
    marks: ["incredibly responsive"],
  },
  {
    id: "vera-massey",
    name: "Vera Massey",
    byline: "Placed by Orion",
    quote:
      "Jon was incredibly professional, responsive, and genuinely cared about helping me. He guided me through every step of the process and made the transition smooth and stress-free.",
    marks: ["genuinely cared about helping me"],
  },
];


/** Wording around the reviews on the homepage */
export const REVIEWS_COPY = {
  eyebrow: "Google reviews",
  headingStart: "What employers and candidates",
  headingAccent: "say.",
  tabEmployers: "Employers",
  tabCandidates: "Candidates",
  tabsLabel: "Show reviews from",
};
