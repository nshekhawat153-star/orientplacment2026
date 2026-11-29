# Orion Resume API: live test report (29 Nov 2026)

**Target:** the production base URL from `.env.local` (`ORION_RESUME_API_URL`). **Spec tested against:** `docs/website-api.md`.
**Method:** read-only `GET` calls from a script (`.loop` scratchpad, not in the repo), paced to at most 100 calls a minute with up to 5 in parallel. About 1,520 calls in total over roughly 35 minutes. The 429 rate-limit behaviour was deliberately not tested (production key). The key was never printed or committed; it lives only in the gitignored `.env.local`.

## Verdict
The API works and matches the document closely. Authentication, filters, pagination, redaction, PDFs and the uploaded-resumes routes all behaved correctly. Three real problems and a handful of notes are listed below.

## Verified working
| Area | Result |
|---|---|
| Auth | 37 of 37 checks: no header, wrong key, empty key, wrong scheme and key-in-query all return `401 {"error":"unauthorized"}` on every route (facets, search, detail, pdf, uploaded). |
| Facets | Shape matches the doc. `allowed` lists for role_family, practice_area, workplace_type, degree and verdict match the doc exactly. 4 calls: total 4,882 each time, role_family counts sum to the total. |
| Search | Stable total (4,882 unfiltered) for every page and page size once the dataset settled; no duplicate ids across pages; walking `state=TX` returned exactly its total of 434 unique resumes; page past the end returns empty. Default page size 20; max 50. |
| Filter accuracy | 18 filters checked for precision (every returned card satisfies the filter, 0 violations in about 1,700 cards): state, practice_area, role_family, city (partial, case-insensitive), workplace_type, years_min/max, salary_min/max (overlap), bar_state, degree, verdict, replied, title, resume/lead date ranges, and a 3-filter combination. Comma lists and repeated params behave the same. |
| Sorting / q / skills | Sorts (newest, years_desc, years_asc) ordered correctly. `q` is AND-based and case-insensitive; nonsense gives 0; adding a word never increases the total; `skills_mode=all` <= `any`. |
| Validation | Unknown enum values return `400 invalid_parameters` with the allowed list; unknown params come back in `ignored_filters`; negative, non-integer or inverted ranges, bad page numbers and `page_size` over 50 return 400. Injection-style, unicode and NUL-byte `q` values never caused an error. |
| Doc examples | All six examples from section 4 of the doc work and `applied_filters` echoes every param. |
| Detail | 40 stratified resumes: all documented keys present, no undocumented keys, no company/contact/internal-id style keys, section structure valid (text, bullet_list, detailed_list), identical to the search card for shared fields, 404 `not_found` for unknown, malformed, traversal, SQL-style and 300-character ids. |
| Redaction | No emails, phone numbers or URLs found in `job.description`, `candidate_brief`, `resume_text`, resume sections, headline, skills or certifications (40 resumes), nor in the text of 8 PDFs. Placeholders seen: `[Confidential Company]` x304, `[link removed]` x9, `[email removed]` x2, `[phone removed]` x2. |
| HTML safety | `resume_text` uses only h1, h2, h3, hr, li, p, strong, ul. No script, event handlers, `javascript:`, iframe or style. |
| PDF | 8 of 8: 200, `application/pdf`, valid `%PDF` header, 5 to 9 KB, 1 to 2 pages, `content-disposition: inline`. Unknown or malformed id gives 404. |
| Uploaded routes | Separate list (162 resumes), 404 when crossed with the generated routes, unsupported filter `skills` is reported in `ignored_filters`. Not planned for use on the site. |
| Concurrency | 6 parallel identical searches: all 200 and identical. |

## Problems found
1. **HTTP 500 with a stack trace on impossible dates (real defect).** `lead_created_from`, `lead_created_to`, `resume_created_from` and `resume_created_to` return `500` with a body containing `error`, `details` ("date/time field value out of range ...") and a `stack` trace when the date is well-formed but impossible (`2026-13-45`, `2026-02-30`, `2026-00-10`, `9999-99-99`, `0000-00-00`). Badly formatted dates correctly return 400. Impact on us: none (the site never forwards visitor input to these params). Impact on the backend: leaks internals and should be a 400. Ask the API owner to validate the calendar date and to never return `stack` in production.
2. **Slow responses.** Quiet, one at a time: search 5 to 8.6 s (median 5.6 s), detail about 5 s, PDF about 5.3 s, facets 7 to 11 s. Under my parallel load, search medians reached 16 s (p95 35 s, max 53 s, one timeout). The site must cache heavily, never call the API per keystroke, show a loading state and use a timeout (about 12 s) with a fallback. The load from this test may itself have slowed the API for a while.
3. **Totals were wrong early in the test, then correct (unexplained).** During the first 25 minutes the unfiltered `total` and facets total climbed steadily (198, 395, 789, 985, ... 2,150) and changed with the page requested. Later every call returned 4,882. This looks like data still being loaded or a cache warming up, but it is not proven. Worth asking the backend team whether a sync or index rebuild was running on 29 Nov. Re-test before launch.

## Notes
- `access-control-allow-origin: *` on every response. Harmless while the key stays on the server, but it means any browser page that had the key could call the API.
- No `Cache-Control` header; a weak `ETag` is present.
- The `Bearer` scheme is case-sensitive (`bearer` returns 401). Unknown routes with a valid key return `401 {"error":"invalid or expired token"}`, a different message from the documented `unauthorized`.
- `q` is limited to 200 characters (400 above that). Not in the doc.
- State and practice_area values are accepted in any case. Ids are accepted in upper case. An empty-string filter is treated as no filter.
- `page_size` above 50 returns 400 rather than being clamped.
- Headlines are the client job title, not a clean candidate title ("Civil Litigation Attorneys (Mid-Level & Senior)", "Litigation Attorney- Personal Injury / Medical Malpractice").

## Data facts for the integration (measured once the data was stable)
- 4,882 generated resumes; 162 uploaded.
- **About 44% are not legal roles** (construction_engineering, operations_manufacturing, accounting_finance, other). Every site query must include `role_family=attorney,legal_staff` (2,755 resumes).
- `legal_staff` is small (about 130 of the legal total). Paralegal searches will often be sparse.
- Texas: 434 resumes; Houston: 78 (all roles). Texas estate planning: 28; with 3 to 5 years and a $145k cap: 8.
- Legal resumes in a 1,000-record sample: compensation always present, years always present, state missing on 1, practice_area missing on 2, workplace type empty on 27%.
- `outcome` (client verdicts and stage history) and `job` (the client's job) are present on every card and detail. They must never be sent to the browser.

## Not tested
Rate limit (429 and `Retry-After`), PDF content beyond text patterns, uploaded-resume PII beyond one sample, behaviour under production traffic, and the dev environment (only the production URL was supplied).

## Recommendations
**For the API owner:** fix the 500 + stack on impossible dates; explain the early total drift; add `Cache-Control` or document `ETag` use; consider restricting CORS; consider a clean candidate title field.
**For the website integration (plan `.loop/03-resume-api/PLAN.md`):** server-side routes only; always filter to legal roles; cap `q` at 200 characters and `page_size` at 20; cache search results about 5 to 10 minutes and facets 1 hour; 12 second timeout with fallback to the labelled sample profiles; whitelist fields; normalise or replace headlines on the cards; render `resume_text` only through the sections (or sanitise to the tag list above); rotate the API key if the chat transcript where it was pasted is considered sensitive.
