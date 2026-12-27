---
name: orion-website-content
description: How to write and style content for the Orion Placement website (this repo). Verified facts, voice, key terms, CTA system, per-page rules (homepage, hire-attorneys, find-candidates, fee agreement and its chatbot, emails), reviews, founder copy, typography and layout conventions, and the decisions the owner has made so far. Load before writing, editing or reviewing any copy or styling in this repo, together with the global website-content-writing skill.
---

# Orion Placement: website content and styling

Orion Placement is a contingency recruiting firm in Fort Lauderdale (since 2022). It places **legal** (attorneys, paralegals, legal staff), **finance** (including CFO and other C-suite finance roles) and **executive** (senior leadership) hires, direct hire only. The industries are legal, finance and C-suite/executive. **Accounting is never used** (owner, 26 Dec 2026): no accountant, accounting, bookkeeping or CPA wording and no accountant, tax, audit, AP/AR or payroll roles. Say "finance", and "CFO" or "C-suite" where it reads naturally. The finance guides live at `/finance` (see voice guide section 27). Legal is the largest share of placements. The site is Next.js (App Router, TypeScript, Tailwind plus component CSS). The global `website-content-writing` skill has the general rules; this file has what is specific to Orion. **When they differ, this file wins. When the owner (the user) gives a newer instruction, that wins, and `docs/voice-and-terms-guide.md` section 10 should be updated.**

Read first when relevant: `docs/voice-and-terms-guide.md` (voice and terms, section 10 holds the newest decisions), `docs/orion-placement-design-system.md` (colours, type), `docs/orion-placement-client-questionnaire.md` (client's own words), `.loop/` (feature plans and QA history).

## 1. Verified facts (use only these; never add, round or combine)
- 30+ hires a month. 200+ hires in the last 12 months. 100,000+ active candidates. 28 repeat clients. 5.0 rating from 60 Google reviews. Since 2022. Fort Lauderdale, FL.
- Justin Sofman (Co-Founder and Owner): 11 years in recruiting. Jon Missirlian (Co-Founder): about 20 years. "More than 30 years" combined is used on the homepage.
- Contract facts: contingency basis, no upfront fees; you pay only if you hire a candidate and they start; invoiced on the first day of employment (the 15-day due date appears only on /fees, the fee agreement and the chatbot, never in marketing copy; voice guide section 25); 90-day replacement guarantee (conditions in the agreement); non-exclusive; direct hire only (no temp or contract).
- About 30 days average time to fill a position (Jon, 25 Dec 2026; owner-approved; validate against placement data when available). Always "about" or "~" plus "average"; no ranges, no "guaranteed".
- Address: 510 Southeast 5th Avenue, Unit 1513, Fort Lauderdale, FL 33301. No public phone number (the client does not want one).
- **Unverified, ask before relying on them:** founder card stats "1,000+ signed clients" (Justin) and "700+ placements made" (Jon); "3 to 5 candidates sent per open role" on the hire-attorneys page.
- **Never state a fee percentage anywhere on the site or in the chatbot.** (The agreement text currently shows a placeholder percentage; the signed PDF says a different number. Open decision, section 9.)

## 2. Voice
- Plain, direct, friendly-professional, about 12 words a sentence, short paragraphs, "you", "we", contractions. Write like the founders' emails, a little warmer.
- **Warm, relatable and sympathetic to the employer.** Name the situation first in one short line ("An open position weighs on your whole team"), reassure before you ask, take the work off their plate, end with one low-pressure next step. One warm touch per section, not per sentence. No fake urgency, no pity, no hype.
- Candid about terms; never pushy. "No worries if not."
- Never write: relentless, premier, elite, world-class, white-glove, bespoke, unparalleled, cutting-edge, boardroom, luxury (as a descriptor), dominate, unlock, supercharge, top-notch, exceptional, trusted partner, strategic partner, transformational, rockstar, "#1" without a source, pivot point, next chapter, war for talent, "discreet" as filler. (Customer review quotes are verbatim and never edited.)
- No emoji, no exclamation marks beyond a rare friendly one.

## 3. Key terms
| Use | Instead of |
|---|---|
| contingency basis, no upfront fees; you only pay if you hire | retainer language, "success-only billing" |
| 90-day replacement guarantee | warranty |
| fee agreement | contract, terms sheet, engagement letter |
| redacted resume (also called a blind resume, once) | anonymised profile, dossier |
| candidates, candidate submissions | shortlist, slate |
| open position (public copy); open role is fine in conversational lines | seat, mandate, requisition |
| non-exclusive | "not exclusive" |
| direct hire, permanent placement | staffing, temp |
| legal recruiter, attorney recruiter, law firm recruiter (SEO head terms; homepage title and meta still use them) | |
- **"Redacted resume" stays where it explains the process** (How it works, the FAQ, the confidentiality notes, the fee agreement chat). **Do not use it in CTAs and headings**: say "candidates", "see who fits", "get resumes" (the owner asked for this on 8 Dec 2026).

## 4. CTA system (current decisions)
- **Employers, primary:** "Find candidates" (to `/find-candidates`; renamed from "Request candidates" on 9 Dec 2026). Header button, mobile sticky bar, closing sections. Hire-attorneys page uses "Find Candidates for Your Firm".
- **Employers, secondary:** "Start a custom search" (to `/submit-job`, the custom candidate search page for needs our search can't capture), used everywhere since 9 Dec 2026; "Post a free job", "Submit an open position" and "Share a job description" are retired. See voice guide section 13.
- **Hire-attorneys page (paid-ad landing page):** primary "Request Candidates for Your Firm"; phone hero button "Request Candidates"; form step 2 button "Get Resumes" and "Back"; bottom bar heading "Get candidates for your open position."; the old label "Submit an Open Position" is retired.
- **Candidates:** "See open jobs", "Submit your resume", "Apply now". **Never promise candidates confidentiality** ("in confidence", "apply confidentially", "no firm sees your name until you say yes", "your current firm never finds out", privacy sections): their details go to the firm once the fee agreement is signed (owner, 14 Dec 2026). Describe what we do instead: our team reads every resume, matches you, shows the pay, free for candidates. Employer-side confidentiality (confidential executive searches, "Confidential employer" on job listings, the employer's job description staying private) is fine.
- **Fee agreement window:** "Sign the fee agreement". It opens an external signing page (`NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL`, new tab). No signing fields live on the site.
- Never: "Book a call with Justin" CTAs on the homepage; "Submit", "Contact us", "Get in touch" as a main button; phone numbers.
- Reply wording: "ASAP" ("Get a response ASAP", "We'll get back to you ASAP"). No 24-hour promise, no 24/7 or round-the-clock claim until a backup responder exists (owner, 25 Dec 2026; voice guide section 25).

## 5. Page rules
**Homepage (three industries: Legal, Executives, Finance; never legal-only wording).**
- Section order: hero search, who we are (founders), industries, reviews, mission, how it works (with the faint 60px grid background, no corner glow), resources, FAQ, closing section, footer.
- Hero: the typing phrase "attorney hire / legal hire / paralegal hire / finance hire / C-suite hire / executive hire" (owner, 26 Dec 2026: accounting is never used anywhere on the site, see voice guide section 27; earlier list decided 17 Dec 2026; each phrase array sits at the top of its component); the "100,000+ legal professionals" line was deliberately left as it was.
- Industries section: a selector on the left (name plus one short line) and the chosen industry's photo, one warm industry-specific paragraph and three tags on the right; auto-rotates every 6 seconds, pauses on hover, no left-side shift on hover. Card lines: Legal "Attorneys, of counsel and paralegals" / Executives "Confidential senior leadership searches" / Finance "Finance professionals and CFOs". Keep finance and executive copy free of statistics, client names and results claims.
- Closing section: employers "Find the right candidate for your opening." (primary Find candidates, secondary Start a custom search); candidates "Find your next role, on your terms."
- Resources heading: "Hiring on your own? We've got you." Warm, no "free" in the heading.
- FAQ: "How much does a recruiter cost?", "What does a recruiter do?", "How do I choose a recruiter?", "Which industries do you recruit for?" and the rest. No founder names in answers.
- Footer line: "Orion Placement is a recruiting firm in Fort Lauderdale that has placed attorneys, paralegals, finance professionals, C-suite and other senior leaders with employers across the US since 2022."
- How it works steps do not name Justin or Jon ("We take the details...", "we send a redacted resume...").
- Mission section: "Good hires, without the guesswork." Three principles: we know hiring is a lot, we do what we say, we build relationships not just lists.
- Page title: "Legal, Finance & Executive Recruiters | Orion Placement" (decided 8 Dec 2026).

**Industry pages (`/industries/legal|finance|executives`).** Approved copy and owner decisions: `.loop/16-industry-pages/CONTENT.md` and voice guide section 12. Legal firm size is "10 to 100 people" (owner, 8 Dec 2026). Finance and executive pages carry no statistics except the Google rating, and no reviews section. Executive copy stays modest; Jon named once.

**Hire-attorneys page (ICP: someone about to hire an attorney who clicked an ad).** Lead with their need, plain terms, proof, one action. Legal wording is right here ("across the USA", not a state). Justin's section ("Hi, I'm Justin Sofman") is first person, professional, no personal details, no earlier-employer history, Jon named once at most, key phrases in the review highlight style. Stats bar: $0 upfront fees, 90 days replacement guarantee, 30+ hires a month. Quote: "Finding the right attorney matters to your firm, so it matters to us. Every candidate we send is someone our team has spoken with and believes is worth your time." (The old "I only get paid when..." quote was dropped: it sounded money-first.) Confirmation message after the form: thank, restate practice area, firm, location and email in plain dark text, "shortly"; no call booking, no "submit another".

**Find-candidates cards and resume header.** Order: location, practice-area title, `BAR: <full state name>` in small uppercase mono right under the title, a two-cell panel (EXPERIENCE in years, blue, then EXPECTED BASE as the **average** of the range, never the range), up to **three** bullet skills, then the action. **No education line.** Results heading: "N candidates match, showing the top 50". Locations keep the short state form ("Houston, TX"); bar admissions use the full name.

**Fee agreement window and its chat.** Left: the agreement as a document (minimal letterhead, three letter-size pages, page footers, serif body). Right: chat plus the sign button. The split is 50/50 (the owner changed it several times; keep 50/50 unless told). The opening message and every answer type out letter by letter; suggested questions appear after the opening message and disappear after the first question. Chat rules: section 7.

**Emails.** One wrapper (`src/lib/email-template.ts`): navy header with the logo, warm greeting, code block, "Didn't ask for this? No worries", footer with the address. `SITE_URL` sets the logo host; the logo only loads once the new site is live on that host.

## 6. People and proof
- Founder cards: professional approach only. No personal details (family, hobbies, investing). Third person. Key phrases highlighted. No LinkedIn icon (removed on request). Justin's card is general; Jon's focuses on senior leadership hires. Do not invent a specialty for either.
- Reviews: verbatim public Google reviews only, role-matched (law-firm reviews on legal pages), with name, role and source. The engineer review was removed on purpose (IT roles are not promoted). A reviewer's name must match across sources; where it differs, leave the review out.
- The live About page on the old site has a wrong "Who We Are" section (another company's text) and zero counters; never copy from it.

## 7. Fee agreement chatbot (content rules)
- Every agreement answer is written by the AI from the knowledge base (`src/lib/fee-chat-knowledge.ts`, server-only). Fixed texts are only the opening message, the off-topic line, the retry line and "can't answer right now". No hard-coded Q and A, no canned fallback.
- Scope is fee-agreement only. Off-topic means the model returns the sentinel, the server shows the off-topic line. Never answer about the company, people, resumes, other clients, or legal advice (explain what the agreement says and suggest their own counsel).
- Never state a fee percentage or compute a fee amount; point to Section 2 of the agreement shown. Never name Justin or Jon, never give phone numbers, emails or links, never show internal labels (no "P1"), never present installments, refunds, longer guarantees or other non-standard terms as available. A hire leaving on day 90 counts as inside the guarantee; day 91 does not.
- To change the knowledge, edit the knowledge file, then re-run the eval in `.loop/15-fee-chatbot/eval/` (66-question suite) against the real model.
- Model: `upstage/solar-mini-4-5` via OpenRouter, key in `.env` as `OPEN_ROUTER_API_KEY`, model in `OPENROUTER_MODEL`. Never print the key.

## 8. Styling conventions
- Colours: navy `#0B1728` / `#08142A`, blue `#1D4ED8`, paper `#FAF9F5`, light blue `#F4F7FD` / `#DBE5FF`, ink `#0F172A`, muted `#64748B`. Fonts: DM Serif Display (`var(--display)`) for headings with an italic blue accent word, Inter (`var(--body)`), DM Mono (`var(--mono)`) for small uppercase labels.
- Highlight style for key phrases: a marker underline (`linear-gradient(transparent 58%, #BFDBFE 58%)`, class `ha-rv-mark` on the hire page; the white/blue variants in the reviews section). Not bold.
- **Type-size floors (owner decision, 27 Dec 2026: body text was too small on phones; applies sitewide).** Shared tokens live in `:root` in `src/app/globals.css`: `--fs-lead`, `--fs-sub`, `--fs-body`, `--fs-meta`. Use the tokens; never set body-level text below them.

  | Text type | Phones (640px and under) | Desktop |
  |---|---|---|
  | Hero lead (under the H1) | 18px | 19px |
  | Section sub-headline (under an H2) | 17px | 18px |
  | Body, descriptions, card text, FAQ answers, list items, review quotes | 16px | 17px |
  | Bylines, captions, fine print, form helper and consent text | 14px | 14px |

  Body line-height stays 1.55 or more. Not covered by the floors: H1 to H3, buttons, nav and header, form labels and inputs, filter pills, uppercase mono eyebrows and kickers, stat numbers, the fee agreement document text. Where an element is already larger than its floor, keep the larger size (`max(var(--fs-body), 16.5px)`).
- Type scale (owner asked for bigger text, reference: Ranger Painting): body 17 to 19px; on phones on the hire page all section headings 36px, all sub-headings 18.5px, hero heading 50px; Justin's text 18.5px on phones. Headings use `text-wrap: balance`.
- Dark sections use the faint grid pattern (60px lines at 3.5 percent), not dots; light "paper" sections too. No corner glow on How it works.
- Cards: photo or panel, serif title, short body, tags as small pills. Checklist bullets are left-aligned.
- Dark hero stylesheet forces `b` and `strong` to white (`.ha-hero-sec strong`, `.hero-cinematic b`): use `span` for dark text inside the hero form card.
- Check every change at 1280px and around 500px, scroll sections into view before screenshots (scroll-reveal hides them), then delete temporary preview pages and stop dev servers.

### Form conventions (owner, 27 Dec 2026)
- No "(optional)" or "optional" wording in any label or note. Fields that are not required simply have no required star.
- One field per row in step forms, full width. Only a natural pair (like pay From to To) shares a row.
- Free-text "tell us more" fields (must-haves, notes, job description) are textareas of 5 to 6 rows minimum (about 150px), resizable vertically.
- No helper or description lines under fields or at the top of a step unless the owner asks for one.
- Keep the form card at the /hire-attorneys convention (470px wide).
- A CTA that leads to a form on the same page (button, `#` anchor, sticky or mobile bar, header button) opens that form in a pop-up where the visitor is; it never scrolls back up to the hero. Links to other pages navigate normally (owner, 27 Dec 2026; see .loop/41-cta-opens-form-modal).
- "Work mode" is the only label for on-site/hybrid/remote everywhere (never "Work arrangement" or "Workplace"; owner, 27 Dec 2026).
- Dropdown fields and filter pills open when their label is clicked, with a pointer cursor.

## 9. Open decisions (ask the owner; do not decide silently)
1. Fee percentage: the agreement text shows a placeholder (30%); the signed PDF says 23%; site rule says never show a percentage. Confirm the real figure and whether the left-hand agreement text may show it.
2. The signing link (`NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL`) and whether it opens in a new tab or the same tab; how the site learns that someone signed (the old fake "signed" state is gone).
3. ~~Page title and meta description~~ Decided 8 Dec 2026: homepage title broadened to "Legal, Finance & Executive Recruiters | Orion Placement"; the legal industry page takes "Legal Recruiters for Law Firms".
4. "Redacted resume" in the remaining homepage lines (the process step, the FAQ, two lines in the hero search results): keep or reword.
5. ~~Demote "Post a free job"~~ Decided 9 Dec 2026: every such link now reads "Start a custom search".
6. Timing promises: one consistent line across the hire-attorneys page.
7. The `/fees` page FAQ still says a refund can be discussed with a named person and names Justin and Jon; it contradicts the agreement and the new rules.
8. Founder card stats (1,000+, 700+) and "3 to 5 candidates sent per open role".
9. The fee chatbot has not had its independent QA after the rework (the owner paused QA on 7 Dec 2026): run a fresh `loop-qa` over the whole chatbot when asked.

## 10. How to work in this repo
- Read the relevant doc in `node_modules/next/dist/docs/` before writing Next.js code (this version has breaking changes; see `AGENTS.md`).
- Change only what is named. List look-alike text elsewhere instead of editing it.
- Features go through `.loop/<NN>-<slug>/PLAN.md` (spec with binary criteria), a developer agent, then a fresh independent QA agent. The owner does not want QA for small copy or styling edits (report those as checked by you only) and has said to stop QA when asked.
- Never leave a dev server, stub server or headless Chrome running; never leave a temporary route. Never read or print `.env` secrets. Never put client names or email text from `knowledge-base/` into the code, a skill or a report.
- Keep the voice guide current: record each new owner decision in `docs/voice-and-terms-guide.md` section 10.
