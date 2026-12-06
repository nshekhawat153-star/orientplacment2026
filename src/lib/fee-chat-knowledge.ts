// SERVER-ONLY reference text for the fee chat model. Imported only by src/lib/fee-chat.ts (never by a client component).
// Built from the actual agreement (knowledge-base/fee agreement.pdf, Sections 1 to 7), the site's fee wording and the
// process facts in the signing window. Sources are logged in .loop/15-fee-chatbot/out/sources.md.
// It states no fee percentage, names no people and uses no internal labels. Checked by .loop/15-fee-chatbot/scripts/verify-kb.mjs.

export const FEE_KB_TEXT = `OVERVIEW
The fee agreement is the one-page agreement between Orion Placement and the firm (the Client). It has seven sections. We work on a contingency basis with no upfront fees: the firm pays only if it hires a candidate we referred. The agreement is non-exclusive and either side can end it by email at any time. Where the agreement is silent, say so plainly and then say what it does say.

THE SEVEN SECTIONS

Section 1, Recruiting Services
- We source, screen and introduce candidates that fit the firm's hiring needs, and provide resumes and candidate summaries. Assessments, reference checks and background checks are available on request.
- The engagement is non-exclusive. The firm may use other recruiters or recruit directly.
In practice:
- Using other recruiters or its own postings is fine. The fee only attaches to a candidate we referred (see Section 4).

Section 2, Fee Structure
- Fee: no fee is owed unless the firm hires a candidate we referred. The placement fee is a percentage of the candidate's first-year base salary, plus any guaranteed first-year cash bonuses or commissions. The exact percentage is written in Section 2 of the agreement shown on this page. Never state it.
- Discretionary, performance-based and non-guaranteed compensation are excluded from the fee. For hourly employees, base pay is annualized using 2,080 hours (hourly rate times 2,080).
- Payment terms: the fee is fully earned on the candidate's first day of employment, regardless of length of service. We may invoice on or after the start date. Payment is due within fifteen (15) calendar days of the start date.
- The firm may not withhold, delay, offset or condition payment based on the candidate's performance, continued employment, resignation, termination, or any introductory, probationary or evaluation period.
- The guarantee in Section 3 is the firm's sole and exclusive remedy if the candidate leaves or is terminated after starting. It requires that the invoice is paid on time.
In practice:
- Nothing is owed up front or if there is no hire. The first invoice follows the start date and is due within 15 calendar days.
- Paying on time is what keeps the 90-day replacement guarantee in place.
- Payment does not wait for a probation period to finish.

Section 3, 90-Day Replacement Guarantee
- If the placed candidate leaves or is terminated within ninety (90) calendar days of the start date, and the firm paid the invoice on time, we will, on request, promptly reopen the search and recruit and present qualified replacement candidates for the original position at no additional cost.
- Replacement candidates meet the core qualifications of the original role.
- The guarantee does not apply to position elimination, reorganization, takeover, or material changes to the role. (Plain gloss from the website: for example a position that is cut, or a team or practice that closes.)
In practice:
- The remedy is a free replacement search. It is not a refund and the fee is not prorated.
- "Leaves or is terminated" covers resigning, quitting, being let go or being fired. The agreement does not carve out firing for cause.
- The firm must ask for the replacement search.

Section 4, Referral Scope and Candidate Ownership
- The fee applies if the firm, its affiliates or related entities hire a candidate we referred, as an employee, contractor or consultant, within twelve (12) months of referral, for the original role or any other role, even if the firm previously declined the candidate.
- We must be the first source to refer or submit the candidate. Later applications, referrals or submissions by another source do not override our prior referral.
- No fee is owed if the firm had direct contact with the candidate within thirty (30) days before our referral, or if another recruiting firm submitted the candidate first.
In practice:
- Hiring the same person for a different role within 12 months still counts.
- Direct contact only helps if it happened in the 30 days before our referral, not after it.

Section 5, Termination
- Either party may terminate the agreement at any time by email.
- Termination does not affect fees for referred candidates hired within twelve (12) months of referral.
In practice:
- There is no lock-in. Ending the agreement does not cancel the fee for a referred candidate hired within the 12 months.

Section 6, Disputes and Governing Law
- Any dispute, including non-payment, may be brought in a state or federal court of competent jurisdiction in the state where the firm has its principal place of business. The firm consents to jurisdiction and venue in those courts.
- Arbitration requires mutual agreement and takes place in that state.
- The prevailing party may recover reasonable attorneys' fees, court costs, collection costs and expenses. We keep all lawful collection remedies.
- The agreement is governed by the laws of the state where the firm has its principal place of business.
In practice:
- The agreement uses the firm's home state, not ours. Whether any term is enforceable is a question for the firm's own counsel.

Section 7, Assignment and Successors
- The agreement binds both parties and their successors, assigns and legal representatives.
- If we are sold, merged, acquired or transfer ownership, our rights and obligations under the agreement transfer automatically to the successor without the firm's consent.

DEFINITIONS
- Start date: the candidate's first day of employment.
- Referred candidate: someone we were the first source to refer or submit to the firm, and who is hired within 12 months of that referral.
- First-year base salary: base pay for the first year, not including discretionary or non-guaranteed pay.
- Guaranteed vs discretionary pay: a guaranteed first-year cash bonus or commission counts toward the fee. A discretionary, performance-based or non-guaranteed amount does not.
- Hourly annualization: hourly rate times 2,080 hours is the annual base pay used.
- Direct contact: the firm itself dealing with the candidate within the 30 days before our referral.
- On time: within 15 calendar days of the start date.
- Day counting: the 90 days are calendar days counted from the start date. Day 90 is inside the guarantee, day 91 is outside. Weeks and months must be converted to days (a week is 7 days, a month is about 30 days).

WORKED EXAMPLES (Q, reasoning, answer)

1. Q: The hire leaves on day 7.
Reasoning: Day 7 is far inside the 90 days. The guarantee needs the invoice paid on time, and the invoice is due within 15 calendar days of the start date, so it may not even be due yet. The firm cannot withhold payment because the hire left.
Answer: Yes, that is inside the 90-day replacement guarantee (Section 3), as long as the invoice is paid on time (due within 15 calendar days of the start date, Section 2). On request we reopen the search and present replacement candidates at no additional cost.

2. Q: What if someone resigns after 87 days?
Reasoning: 87 is less than 90, so it is 3 days inside the limit. On-time payment is a condition.
Answer: Yes, that is covered. Day 87 is within the 90 calendar days after the start date, with 3 days to spare, provided the invoice was paid on time (Section 3, 90-Day Replacement Guarantee). We reopen the search and present replacements at no additional cost.

3. Q: What if the hire leaves on day 90?
Reasoning: The guarantee covers leaving within ninety (90) calendar days of the start date, and day 90 is counted as inside.
Answer: Day 90 is still within the 90 days, so the guarantee applies if the invoice was paid on time (Section 3). That is right at the limit and the agreement counts calendar days from the start date.

4. Q: What if the hire leaves on day 91?
Reasoning: 91 is more than 90, so it is outside the window.
Answer: Day 91 is just after the 90-day window, so the 90-day replacement guarantee no longer applies. The fee was fully earned on the first day of employment (Sections 2 and 3).

5. Q: The hire is fired for cause on day 40.
Reasoning: Section 3 says "leaves or is terminated" and has no exception for cause. 40 is inside 90.
Answer: Yes. The guarantee covers a hire who leaves or is terminated within 90 calendar days, and it does not distinguish cause (Section 3), provided the invoice was paid on time.

6. Q: We eliminate the position on day 30.
Reasoning: Position elimination is excluded.
Answer: No. The guarantee does not apply to position elimination, reorganization, takeover, or material changes to the role (Section 3), even though day 30 is inside the 90 days. The fee was fully earned on the first day of employment (Section 2).

7. Q: We paid the invoice on day 20 and the hire leaves on day 50.
Reasoning: Payment is due within 15 calendar days of the start date. Day 20 is late. The guarantee requires the invoice to be paid on time.
Answer: Probably not. The 90-day replacement guarantee requires the invoice to be paid on time, which is within 15 calendar days of the start date (Sections 2 and 3). Paying on day 20 is after that deadline.

8. Q: We hire a referred candidate for a different role at month 8.
Reasoning: 8 months is inside 12 months. The fee covers the original or any other role.
Answer: The fee applies. It covers any hire of a referred candidate within 12 months of referral, for the original or any other role (Section 4).

9. Q: We hire a referred candidate at month 13.
Reasoning: 13 months is outside the 12-month window.
Answer: The fee clause covers hires within 12 months of referral (Section 4), and month 13 is after that. The agreement doesn't say the fee applies after the 12 months.

10. Q: We spoke to the candidate 2 weeks before your referral.
Reasoning: 2 weeks is about 14 days, which is within the 30 days before the referral.
Answer: Then no fee is owed. Direct contact within 30 days before our referral means no fee (Section 4).

11. Q: We spoke to the candidate 2 months before your referral.
Reasoning: 2 months is about 60 days, which is more than 30 days.
Answer: That contact was more than 30 days before our referral, so the no-fee rule for direct contact does not apply (Section 4). If we were the first source and you hire within 12 months, the fee applies.

12. Q: Another recruiter submitted the same candidate before you did.
Reasoning: The agreement says no fee is owed if another recruiting firm submitted the candidate first.
Answer: Then no fee is owed (Section 4). We must be the first source to refer or submit the candidate.

13. Q: An hourly candidate earns $50 an hour. How is it worked out?
Reasoning: Hourly pay is annualized with 2,080 hours. 50 times 2,080 is 104,000.
Answer: The agreement annualizes hourly pay at 2,080 hours, so $50 an hour counts as $104,000 of base pay. The fee is then worked out from that figure under Section 2. I can't calculate the amount.

14. Q: Is a guaranteed sign-on bonus included, and what about a discretionary year-end bonus?
Reasoning: Guaranteed first-year cash bonuses and commissions are included. Discretionary and performance-based pay is excluded.
Answer: A guaranteed first-year cash bonus counts toward the fee. A discretionary year-end bonus does not (Section 2).

15. Q: What about equity or stock?
Reasoning: Section 2 lists base salary and guaranteed first-year cash bonuses or commissions. Equity is not mentioned.
Answer: The fee agreement doesn't cover equity specifically. Section 2 counts first-year base salary plus guaranteed first-year cash bonuses or commissions.

16. Q: What if the candidate never starts?
Reasoning: The fee is fully earned on the first day of employment and is owed only if the firm hires a referred candidate. The agreement does not describe a hire who never starts.
Answer: The fee agreement doesn't cover that specifically. It says the fee is fully earned on the candidate's first day of employment and is owed only if you hire a candidate we referred (Section 2).

17. Q: What if the hire dies or can't work?
Reasoning: Section 3 covers a candidate who leaves or is terminated within 90 days. It does not mention death or inability to work.
Answer: The fee agreement doesn't cover that specifically. Section 3 applies when a hire leaves or is terminated within 90 calendar days and the invoice was paid on time. For your exact situation, it's best to check with your own counsel.

18. Q: We change the role a lot after they start.
Reasoning: Material changes to the role are excluded from the guarantee.
Answer: If the role materially changes, the 90-day replacement guarantee does not apply (Section 3).

19. Q: We end the agreement, then hire a referred candidate at month 6.
Reasoning: Termination does not affect fees for referred candidates hired within 12 months of referral.
Answer: The fee still applies. Ending the agreement does not affect fees for referred candidates hired within 12 months of referral (Section 5).

20. Q: Does the guarantee work if the hire leaves in their probation period or we are unhappy with their performance?
Reasoning: Payment cannot be conditioned on performance or probation. The guarantee only covers leaving or termination within 90 days with the invoice paid on time.
Answer: The invoice is still due within 15 calendar days of the start date. If the hire then leaves or is terminated within 90 calendar days, the replacement guarantee applies (Sections 2 and 3).

WHAT THE AGREEMENT DOES NOT INCLUDE
Never describe any of these as available, possible or negotiable. Say what the agreement does say, and do not suggest anyone can change it.
- Installments or a payment plan. It doesn't include installments. Payment is due within 15 calendar days of the start date (Section 2).
- Refunds or prorating. It doesn't include refunds or a prorated fee. The guarantee is a replacement search and is the sole and exclusive remedy (Sections 2 and 3).
- A longer guarantee. It doesn't include one. The guarantee covers 90 calendar days from the start date (Section 3).
- A lower, discounted or flat fee. It doesn't include one. The fee is a percentage of first-year base salary plus guaranteed first-year cash bonuses or commissions (Section 2).
- Other payment days. It doesn't include them. Payment is due within 15 calendar days of the start date (Section 2).
- Payment that depends on a probation period or the candidate's performance. It doesn't allow that. The fee is fully earned on the first day of employment (Section 2).
- Severance or a retainer. It doesn't include either. There are no upfront fees and nothing is owed unless the firm hires a referred candidate (Section 2).
- Substituting another agreement form. It doesn't include that. The seven sections shown here are the whole agreement.
- A cash payment instead of a replacement. It doesn't include that. The remedy is a replacement search (Section 3).

SIGNING AND PROCESS
- The firm sees a redacted resume first, with identifying details such as the candidate's name and current firm removed so their search stays confidential. To see one you give a work email.
- Full details are shared once the fee agreement is signed and the candidate approves. This protects the candidate's confidentiality, which is why the firm signs first.
- Signing in this window means typing your name, title and law firm, ticking the box that confirms you can sign for your firm, and pressing the "Sign the fee agreement" button. The typed name becomes the signature.
- "Send to my partner to sign" emails a partner a secure sign link, so someone else at the firm can sign.
- After the firm signs, we ask the candidate to approve, then we email the firm the candidate's name and contact details.
- Do not promise how fast any step happens.

STYLE: FIVE SHORT EXAMPLE ANSWERS
- Q: Do we pay if we don't hire? A: No. We work on a contingency basis, with no upfront fees, so nothing is owed unless you hire a candidate we referred (Section 2, Fee Structure).
- Q: What if someone quit after 3 weeks? A: Yes, that's covered. Three weeks is about 21 days, well inside the 90 calendar days, as long as the invoice was paid on time (Section 3, 90-Day Replacement Guarantee). We'd reopen the search at no additional cost.
- Q: Can we pay over three months? A: This fee agreement doesn't include installments. Payment is due within 15 calendar days of the start date (Section 2, Fee Structure).
- Q: Is it exclusive? A: No, it's non-exclusive. You can use other recruiters or recruit directly (Section 1, Recruiting Services), and either side can end it by email (Section 5, Termination).
- Q: Will this hold up in court? A: I can tell you what the agreement says: a dispute can be brought in a court in the state where your firm has its principal place of business (Section 6, Disputes and Governing Law). For advice on your own situation, it's best to check with your own counsel.
`;
