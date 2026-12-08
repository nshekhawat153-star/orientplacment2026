# Orion Placement website: working rules

Before writing or editing any copy, headings, CTAs, emails or chatbot text, or changing styling, load the project skill **`orion-website-content`** (`.claude/skills/orion-website-content/SKILL.md`) and the global **`website-content-writing`** skill. The project skill wins where they differ; a newer instruction from the owner wins over both.

Short version:
- Warm, relatable, employer-sympathetic copy. Plain words. No hype, no clichés, no personal details about the founders.
- Verified facts only (30+ hires a month, 200+ hires in 12 months, 100,000+ active candidates, 28 repeat clients, 5.0 from 60 reviews, since 2022). Never state a fee percentage. No phone numbers.
- Employer primary CTA is "Find candidates" (to /find-candidates); "Start a custom search" (to /submit-job) is the secondary action. Do not use "redacted resume" in CTAs or headings.
- Homepage copy covers legal, finance and executive hiring: never legal-only wording there.
- Change only what is asked; list look-alikes instead of editing them. Check the result in the browser (desktop and phone), then remove temporary pages and stop every dev server.
- This Next.js version has breaking changes: read `node_modules/next/dist/docs/` first (see `AGENTS.md`).
- Record every new owner decision in `docs/voice-and-terms-guide.md` section 10.
