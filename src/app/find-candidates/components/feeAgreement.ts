// Text of the fee agreement Orion actually sends (knowledge-base/fee agreement.pdf).
// The placement fee percentage is a placeholder set by the owner ("30% for now").
// The signed PDF currently states 23%. Change FEE_PERCENT here when the owner confirms the final number.
export const FEE_PERCENT = 30;

export interface AgreementSection {
  title: string;
  paragraphs: Array<Array<{ t: string; b?: boolean }>>;
}

export const AGREEMENT_TITLE = "Orion Placement Fee Agreement";

export const AGREEMENT_SECTIONS: AgreementSection[] = [
  {
    title: "1. Recruiting Services",
    paragraphs: [
      [
        {
          t: "Orion will source, screen, and introduce candidates aligned with Client’s hiring needs and provide resumes and candidate summaries. Assessments, reference checks, and background checks are available upon request. This engagement is non-exclusive; Client may use other recruiters or recruit directly.",
        },
      ],
    ],
  },
  {
    title: "2. Fee Structure",
    paragraphs: [
      [
        { t: "Fee. ", b: true },
        { t: "No fee is owed unless Client hires an Orion-referred candidate. The placement " },
        { t: `fee equals ${FEE_PERCENT}%`, b: true },
        {
          t: " of the candidate's first-year base salary, plus any guaranteed first-year cash bonuses or commissions. Discretionary, performance-based, and non-guaranteed compensation are excluded. For hourly employees, base pay is annualized using 2,080 hours.",
        },
      ],
      [
        { t: "Payment Terms. ", b: true },
        {
          t: "The placement fee is fully earned on the candidate’s first day of employment, regardless of length of service. Orion may invoice on or after the start date, with ",
        },
        { t: "payment due within fifteen (15) calendar days of the start date", b: true },
        {
          t: ". Client may not withhold, delay, offset, or condition payment based on the candidate’s performance, continued employment, resignation, termination, or any introductory, probationary, or evaluation period. The guarantee below is Client’s sole and exclusive remedy if the candidate leaves or is terminated after starting and requires timely payment of the invoice.",
        },
      ],
    ],
  },
  {
    title: "3. 90-Day Replacement Guarantee",
    paragraphs: [
      [
        {
          t: "If the placed candidate leaves or is terminated within ninety (90) calendar days of the start date and Client paid the invoice on time, Orion will, upon request, promptly reopen the search and recruit and present qualified replacement candidates for the original position at no additional cost. Replacement candidates will meet the core qualifications of the original role. This guarantee does not apply to position elimination, reorganization, takeover, or material changes to the role.",
        },
      ],
    ],
  },
  {
    title: "4. Referral Scope & Candidate Ownership",
    paragraphs: [
      [
        {
          t: "The fee applies if Client, its affiliates, or related entities hire an Orion-referred candidate as an employee, contractor, or consultant within twelve (12) months of referral, for the original or any other role, even if Client previously declined the candidate. Orion must be the first source to refer or submit the candidate; later applications, referrals, or submissions by another source do not override Orion’s prior referral. No fee is owed if Client had direct contact with the candidate within thirty (30) days before Orion’s referral or another recruiting firm submitted the candidate first.",
        },
      ],
    ],
  },
  {
    title: "5. Termination",
    paragraphs: [
      [
        {
          t: "Either Party may terminate this Agreement at any time by email. Termination does not affect fees for Orion-referred candidates hired within twelve (12) months of referral.",
        },
      ],
    ],
  },
  {
    title: "6. Disputes & Governing Law",
    paragraphs: [
      [
        {
          t: "Any dispute arising from this Agreement, including non-payment, may be brought in a state or federal court of competent jurisdiction in the state where Client maintains its principal place of business. Client consents to jurisdiction and venue in such courts. Arbitration requires mutual agreement and will take place in that state. The prevailing party may recover reasonable attorneys’ fees, court costs, collection costs, and expenses. Orion retains all lawful collection remedies. This Agreement is governed by the laws of the state where Client maintains its principal place of business.",
        },
      ],
    ],
  },
  {
    title: "7. Assignment & Successors",
    paragraphs: [
      [
        {
          t: "This Agreement binds the Parties and their successors, assigns, and legal representatives. If Orion is sold, merged, acquired, or undergoes a transfer of ownership, its rights and obligations under this Agreement automatically transfer to the successor without Client consent.",
        },
      ],
    ],
  },
];
