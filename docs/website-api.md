# Orion Placements Website API (v1)

Two parts:
- **Find talent:** the website sends what a visitor typed; we return anonymous candidate teasers, and after the visitor gives an email, the full redacted resume (sections 1–5).
- **CRM:** Find Jobs reads open jobs from our CRM (Manatal), and the website's forms save leads, applications and submitted jobs in it (section 6).

Call it straight from the browser. There is no login and no API key.

**Base URL (prod):** `https://prod-orion-placements-backend-1057029383450.asia-southeast1.run.app/website-api/v1`

## 0. At a glance

| # | Method | API | Purpose | Website trigger (CTA) |
|---|---|---|---|---|
| 1 | POST | `/search` | Turn the visitor's sentence into matching anonymous candidate teasers | **"Search"** on the find-talent search box |
| 2 | GET | `/searches/{search_id}/teasers?page=2` | Next page of teasers for the same search | **"Show more"**, next page, or infinite scroll |
| 3 | POST | `/resumes` | Preload full resumes so they open instantly (keep hidden until an email is given) | Automatic, right after search results load (optional) |
| 4 | POST | `/teasers/{teaser_id}/unlock` | Full redacted resume; records the email and which resume was opened | **"View full resume"**, after the email popup |
| 5 | GET | `/teasers/{teaser_id}/pdf?design=…` | Resume as a PDF in one of 6 designs | **"Download PDF"** or **"Open as PDF"** link |
| 6 | GET | `/jobs?…filters` | Open jobs from the CRM, with filters, sorting and pages | **Find Jobs** page load, a filter change, sort, or next page |
| 7 | GET | `/jobs/{job_id}` | One job with its full description (client name removed) | **Click a job card**, or a job's own page |
| 8 | POST | `/leads` | Save the visitor as a client in the CRM, with contact and note | **"Hire talent"**, **"Contact us"** or **"Request candidates"** submit; the unlock email popup can also send it |
| 9 | POST | `/applications` | Save the candidate and resume in the CRM; with a job id, add them to that job | **"Apply"** on a job (send `job_id`), or **"Upload your resume"** (no `job_id`) |
| 10 | POST | `/job-links/read` | Read a pasted job link and return fields to prefill the form (nothing saved) | **"Fetch details"** after pasting a link in Submit a Job |
| 11 | POST | `/job-submissions` | Save the checked job in the CRM (not published) | **"Submit job"** (after step 10, or filled by hand) |

| Rule | Applies to |
|---|---|
| Header `X-Session-Id: <random id per browser tab>` | Required on 1–4, optional on 6–11 |
| Hidden `honeypot` field in the form | 8, 9, 11 |
| Show a spinner (10–40 s) | 10, and 11 when only a link is sent |
| Reply `201 { id, crm: "saved" | "pending" }`; show "Thanks" either way | 8, 9, 11 |

## 1. Who does what

| Task | Orion backend (us) | Website (you) |
|---|---|---|
| Understand the visitor's sentence ("estate planning lawyer in Texas, 5+ yrs") | ✅ Our AI turns it into filters. If the AI is down, keyword rules take over. | Send the text exactly as typed |
| Pick matching resumes, loosen the search when nothing matches | ✅ | — |
| Hide the client's identity (firm name, website, emails, phones) | ✅ | — |
| Map each teaser to its resume | ✅ Teaser ids are not resume ids | Keep the `teaser_id` you got |
| Store searches, teasers and unlock emails | ✅ | — |
| Session id | Saved with each search | **Create it**: one random id per browser tab (`crypto.randomUUID()`), kept in `sessionStorage` and sent on every call |
| Email | Saved at each unlock | Ask for it once, keep it in the tab, send it with every unlock |
| Show a resume only after the email is given | — | ✅ If you preload resumes with `POST /resumes`, keep them hidden until the visitor gives an email |
| Which resume the visitor opened | Saved at each unlock | Call unlock every time the visitor opens a resume, even if you preloaded it |
| List of the visitor's searches and teasers | — | Keep it in page state |
| Show teasers, the resume popup or tab, loading and "no match" states | — | ✅ |
| Paging | Up to 50 best teasers kept per search, served page by page | Pick the page size and how to show more (button, infinite scroll, page numbers) |
| Limits | Per session each minute: 20 searches, 20 preloads, 30 unlocks, 60 pages. 60 per minute per IP (120 for pages). | Wait `retry_after_seconds` on a `429` |

## 2. Calls

Base URL: see the top of this doc.

| Call | When |
|---|---|
| `POST /search` | The visitor submits the search box |
| `GET /searches/{search_id}/teasers?page=2` | The visitor wants more results (any UI you like) |
| `POST /resumes` | Optional. Right after a search, to preload the full resumes so they open instantly |
| `POST /teasers/{teaser_id}/unlock` | The visitor opens a teaser and gives an email (also when it was preloaded, so we know which one was opened) |
| `GET /teasers/{teaser_id}/pdf?design=...` | "Download PDF" or "Open as PDF". A plain link works, no headers needed. |

Every call except the PDF link sends `X-Session-Id: <your session id>`; every `POST` also sends `Content-Type: application/json`. The id is 8–100 characters, using letters, digits, `-` or `_`.

### 2.1 `POST /search`

```http
POST /website-api/v1/search
Content-Type: application/json
X-Session-Id: 6f1c2a4e-8d0b-4c1e-9a77-3f2b5d9e0c11

{ "query": "estate planning attorney in Texas with 5+ years", "page_size": 10 }
```

`query` is 3–300 characters. `page_size` is optional, 1–20, default 10.

Response (real, shortened to 2 of 10 teasers):

```json
{
  "search_id": "c1d0…",
  "understood": "Estate planning attorneys in TX, 5+ years",
  "relaxed": [],
  "total_matches": 22,
  "page": 1,
  "page_size": 10,
  "total_pages": 3,
  "has_more": true,
  "teasers": [
    {
      "teaser_id": "66bd22f1-8049-423f-8e49-9f34225faced",
      "headline": "Estate Planning Attorney",
      "practice_area": "estate planning",
      "location": { "city": "Bellaire", "state": "TX" },
      "years_experience": 5,
      "top_skills": ["Texas Medicaid Planning", "Probate & Estate Administration", "Special Needs Trusts"],
      "bar_admissions": ["TX"],
      "degrees": ["jd", "bachelors"],
      "salary": { "min": 115000, "max": 130000 }
    },
    {
      "teaser_id": "30aa16ee-98ae-4c53-a8d1-d1812c194b5f",
      "headline": "Estate Planning Attorney",
      "practice_area": "estate planning",
      "location": { "city": "Houston", "state": "TX" },
      "years_experience": 10,
      "top_skills": ["Fiduciary & Estate Litigation", "Probate Administration", "Trust & Estate Advisory"],
      "bar_admissions": ["TX"],
      "degrees": ["jd", "bachelors"],
      "salary": { "min": 165000, "max": 195000 }
    }
  ]
}
```

| Field | Use it for |
|---|---|
| `understood` | Show it above the results: "Showing: Estate planning attorneys in TX, 5+ years" |
| `relaxed` | Filters we dropped because nothing matched, for example `["city"]`. Show "No exact match, showing close matches" when it isn't empty. |
| `total_matches` | How many resumes matched. Up to 50 of them can be paged through. |
| `page`, `page_size`, `total_pages`, `has_more` | Paging. Page 1 comes with the search; get the rest with 2.2. |
| `teasers` | This page's cards, best first. Any field can be `null` or `[]`. `salary` is the candidate's expected yearly base pay in USD. |

When `teasers` is empty, show your "no match" state. Nothing in our data fits, for example "estate planning attorney in Alaska with 15 years".

### 2.2 `GET /searches/{search_id}/teasers?page=2&page_size=10`

```http
GET /website-api/v1/searches/c1d0…/teasers?page=2&page_size=10
X-Session-Id: 6f1c2a4e-8d0b-4c1e-9a77-3f2b5d9e0c11
```

Returns the same shape as `POST /search` for that page. It reads the ranking saved at search time, so it is fast (no AI), and pages never repeat or skip a candidate. `page` starts at 1; `page_size` is 1–20 (default 10) and you may change it between calls. A page past the end returns `teasers: []` and `has_more: false`. A search from another session gives `404`.

### 2.3 `POST /teasers/{teaser_id}/unlock`

```http
POST /website-api/v1/teasers/66bd22f1-8049-423f-8e49-9f34225faced/unlock
Content-Type: application/json
X-Session-Id: 6f1c2a4e-8d0b-4c1e-9a77-3f2b5d9e0c11

{ "email": "buyer@firm.com" }
```

The teaser must come from a search made with the **same** `X-Session-Id`; otherwise you get `404`. You can unlock the same teaser again, for example after the popup is closed.

Response (real, shortened):

```json
{
  "teaser_id": "66bd22f1-8049-423f-8e49-9f34225faced",
  "headline": "Estate Planning Attorney",
  "practice_area": "estate planning",
  "location": { "city": "Bellaire", "state": "TX" },
  "years_experience": 5,
  "top_skills": ["Texas Medicaid Planning", "Probate & Estate Administration", "Special Needs Trusts"],
  "bar_admissions": ["TX"],
  "degrees": ["jd", "bachelors"],
  "salary": { "min": 115000, "max": 130000 },
  "skills": ["Texas Medicaid Planning", "Probate & Estate Administration", "Special Needs Trusts", "Incapacity & Guardianship Filings", "Statutory Durable Powers of Attorney", "Asset Protection Strategies"],
  "certifications": ["State Bar of Texas | Admitted November 2022"],
  "resume": {
    "title": "Confidential Candidate Profile",
    "location": "Bellaire, TX",
    "sections": [
      { "heading": "Professional Summary", "type": "text", "content": "Dedicated Texas attorney with 4 years of practice focusing on elder law, Medicaid qualification strategies, …" },
      { "heading": "Core Skills", "type": "bullet_list", "items": ["Texas Medicaid Planning", "Probate & Estate Administration", "…"] },
      {
        "heading": "Work Experience",
        "type": "detailed_list",
        "entries": [
          {
            "title": "Associate Attorney",
            "subtitle": "[Confidential Company] | November 2022 - Present",
            "bullets": ["Advise aging individuals and families on long-term care planning, …", "Draft comprehensive estate plans, …"]
          }
        ]
      },
      { "heading": "Education", "type": "detailed_list", "entries": [{ "title": "Juris Doctor (J.D.)", "subtitle": "University of Houston Law Center | May 2021", "bullets": ["…"] }] },
      { "heading": "Certifications & Bar Admissions", "type": "bullet_list", "items": ["State Bar of Texas | Admitted November 2022"] }
    ]
  },
  "html": "<!doctype html><html lang=\"en\"><head>…<style>…</style></head><body><h1>Confidential Candidate Profile</h1>…</body></html>",
  "pdfs": [
    { "design": "original", "name": "As sent to the client", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=original" },
    { "design": "mineola", "name": "Mineola", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=mineola" },
    { "design": "covington", "name": "Covington", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=covington" },
    { "design": "tonawanda", "name": "Tonawanda", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=tonawanda" },
    { "design": "jersey_city", "name": "Jersey City", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=jersey_city" },
    { "design": "bankruptcy_pill", "name": "Bankruptcy Pill", "url": "/website-api/v1/teasers/66bd22f1-…/pdf?design=bankruptcy_pill" }
  ]
}
```

| Field | What it is | How to show it |
|---|---|---|
| `resume.sections` | **The main data.** The full resume in parts. | Build your own layout. `type` is `text` (uses `content`), `bullet_list` (uses `items`) or `detailed_list` (uses `entries[]` with `title`, `subtitle`, `bullets`). |
| `html` | Optional. A complete page with its styling inside, in a plain clean look. | Popup: `<iframe srcdoc={html}>`. New tab: `window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })))`. |
| `pdfs` | The resume as PDF: the one we sent the client, plus our 5 designs | Put the base URL in front of `url` and use it in an `<a href>` or an `<iframe>`. Each design is made when it's first requested, in under a second. |

The client's name, website, emails and phone numbers are replaced with `[Confidential Company]`, `[email removed]` and `[phone removed]` everywhere.

### 2.4 `POST /resumes` (optional preload)

```http
POST /website-api/v1/resumes
Content-Type: application/json
X-Session-Id: 6f1c2a4e-8d0b-4c1e-9a77-3f2b5d9e0c11

{ "teaser_ids": ["66bd22f1-8049-423f-8e49-9f34225faced", "30aa16ee-98ae-4c53-a8d1-d1812c194b5f"] }
```

Send 1–20 teaser ids (for example, one page) from searches made with the same `X-Session-Id`. No email is needed: **you** keep each resume hidden until the visitor gives one.

```json
{
  "resumes": [ { "teaser_id": "66bd22f1-…", "headline": "Estate Planning Attorney", "resume": { "sections": [ … ] }, "html": "<!doctype html>…", "pdfs": [ … ] } ],
  "not_found": ["30aa16ee-…"]
}
```

Each item in `resumes` is exactly what unlock returns. `not_found` lists ids that are not from this session.

This call does not record an unlock, and PDFs stay `403 locked` until unlock. So when the visitor opens a preloaded resume, still call `POST /teasers/{id}/unlock` with the email (you can ignore its reply). That is how we know who opened which resume.

### 2.5 `GET /teasers/{teaser_id}/pdf?design=covington`

`design` is one of `original`, `mineola`, `covington`, `tonawanda`, `jersey_city` or `bankruptcy_pill` (default `original`). It returns `application/pdf`, or `403 locked` until that teaser has been unlocked.

## 3. Errors

| Status | `error` | Meaning |
|---|---|---|
| 400 | `invalid_session` | Missing or bad `X-Session-Id` |
| 400 | `invalid_query` | `query` missing, or not 3–300 characters |
| 400 | `invalid_email` | `email` missing or not an email |
| 400 | `invalid_page` | `page` not 1–50, or `page_size` not 1–20 |
| 400 | `invalid_teaser_ids` | `teaser_ids` missing, empty, more than 20, or not teaser ids |
| 403 | `locked` | PDF asked for before the teaser was unlocked |
| 404 | `not_found` | No such teaser or search for this session, or unknown PDF design |
| 429 | `rate_limited` | Too many calls. Wait `retry_after_seconds`. |
| 400 | `invalid_filters` / `invalid_lead` / `invalid_application` / `invalid_job` | A field is missing or wrong; `fields` lists which (section 6) |
| 400 | `invalid_resume` | No file in `resume`, or not PDF/DOC/DOCX up to 10 MB |
| 404 | `job_not_found` | The job of an application is no longer open |
| 400 | `invalid_job_link` | `job_link` missing or not an http(s) link |
| 422 | `unreadable_link` | We could not read that posting |

## 4. Minimal client

```js
const API = 'https://prod-orion-placements-backend-1057029383450.asia-southeast1.run.app/website-api/v1';
const sessionId = sessionStorage.sid ??= crypto.randomUUID();

async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Session-Id': sessionId },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Object.assign(new Error((await res.json()).error), { status: res.status });
  return res.json();
}

const search = (query, page_size = 10) => post('/search', { query, page_size }); // -> page 1: { search_id, teasers, has_more, ... }
const page = async (searchId, n, page_size = 10) => {                          // -> page n, same shape
  const res = await fetch(`${API}/searches/${searchId}/teasers?page=${n}&page_size=${page_size}`, { headers: { 'X-Session-Id': sessionId } });
  if (!res.ok) throw Object.assign(new Error((await res.json()).error), { status: res.status });
  return res.json();
};
const unlock = (teaserId, email) => post(`/teasers/${teaserId}/unlock`, { email }); // -> { resume, html, pdfs }
const preload = (teasers) => post('/resumes', { teaser_ids: teasers.map((t) => t.teaser_id) }); // -> { resumes, not_found }

// Preload after each search, show only after the email, record the open:
// const { teasers } = await search(text);
// const cache = new Map((await preload(teasers)).resumes.map((r) => [r.teaser_id, r]));
// on open: await askEmailOnce(); const opened = unlock(id, email); show(cache.get(id) ?? await opened);
const pdfUrl = (pdf) => API.replace('/website-api/v1', '') + pdf.url;       // for <a href> / <iframe>
```

## 5. Notes

- Typical times: search 1.5–3 s (one AI call), next pages, preload and unlock under 1 s, a PDF design under 1 s.
- Write the query box any way you like. Typos, "NYC", "workers comp" and "5 yrs" all work.
- Teasers come best first, and look-alike profiles (same title, city and years) appear once.
- Our backend can be set to accept calls only from your website's domain (`WEBSITE_ALLOWED_ORIGINS`). Tell us your production and preview domains.

## 6. Find Jobs and forms (saved in our CRM, Manatal)

No session id is needed (send `X-Session-Id` anyway if you have one; we keep it with the form). Every record we create in Manatal is marked `external_id = website_<id>` and "Orion website".

| Call | When | Limit per IP |
|---|---|---|
| `GET /jobs` | Find Jobs page | 120/min |
| `GET /jobs/{job_id}` | A job's page | 120/min |
| `POST /leads` | Any "hire talent" / contact form | 10/min |
| `POST /applications` | "Apply" on a job, or "Upload your resume" | 10/min |
| `POST /job-links/read` | "Submit a job" step 1: read a pasted link, show the fields | 10/min |
| `POST /job-submissions` | "Submit a job" step 2: save it | 5/min |

Forms answer `201 { "id": "<our ref>", "crm": "saved" }`. `crm: "pending"` means we kept it but Manatal did not take it; nothing for you to do. Show "Thanks" in both cases. Empty strings count as not sent. Add a hidden input `honeypot` to every form and send it as is: bots fill it, and we drop those.

### 6.1 `GET /jobs`

All open jobs on our careers page (about 1,900), newest first. All filters are optional.

| Query | Example | Meaning |
|---|---|---|
| `q` | `bankruptcy paralegal` | Every word appears in the title or place |
| `role_family` | `attorney,legal_staff` | `attorney`, `legal_staff`, `accounting_finance`, `construction_engineering`, `operations_manufacturing`, `other` |
| `practice_area` | `estate_planning` | Same values as search (`personal_injury`, `family_law`, `immigration`, …) |
| `state` | `TX,FL` | 2-letter codes |
| `city` | `Austin` | Exact city |
| `remote` | `true` | Remote only (`false`: on-site/hybrid only) |
| `salary_min` | `120000` | Yearly pay reaches at least this |
| `posted_within_days` or `posted_since` | `7` or `2026-12-01` | Posted recently |
| `sort` | `newest` | `newest`, `oldest`, `salary`, `title` |
| `page`, `page_size` | `1`, `20` | `page_size` 1–50, default 20 |

```json
{
  "total": 137, "page": 1, "page_size": 20, "total_pages": 7,
  "jobs": [{
    "id": 4634996, "title": "Remote - Product Liability Attorney",
    "role_family": "attorney", "practice_area": "litigation", "industry": "Legal Services",
    "city": "Los Angeles", "state": "CA", "country": "United States", "remote": true,
    "salary": { "min": 175000, "max": 225000, "currency": "USD", "period": "year" },
    "posted_at": "2026-12-04T18:40:00Z", "updated_at": "2026-12-04T18:45:00Z"
  }],
  "filters": {
    "role_family": [{ "value": "attorney", "count": 1214 }],
    "practice_area": [{ "value": "litigation", "count": 362 }],
    "state": [{ "value": "CA", "count": 428 }]
  }
}
```

`filters` counts all open jobs, for your dropdowns. `salary` is `null` when the client hides it. The client's name is never sent.

### 6.2 `GET /jobs/{job_id}`

The same card plus `description_html` (simple HTML: `p`, `ul`, `li`, `strong`, headings). The client's name, site, emails, links and phones are removed. `404 not_found` once the job closes.

### 6.3 `POST /leads` (JSON)

| Field | Required | Notes |
|---|---|---|
| `email` | ✅ | |
| `company` | ✅ | Firm name. An existing Manatal client with the exact same name is reused; a new one starts at Stage 3. |
| `form` | ✅ | Your form's name, e.g. `hire_talent`, `contact`, `unlock_popup` (letters, digits, `_`, `-`) |
| `name`, `phone`, `title`, `company_website` | | Contact details |
| `role_needed`, `hires`, `city`, `state`, `message` | | What they need |
| `search_query`, `page_url`, `utm` | | Context: last search, page, `{ "utm_source": "google" }` |

### 6.4 `POST /applications` (multipart/form-data)

Fields: `name` ✅, `email` ✅, file `resume` ✅ (PDF, DOC or DOCX, up to 10 MB), `job_id` (from `/jobs`; leave out for a general upload), `phone`, `city`, `state`, `linkedin_url`, `current_title`, `current_company`, `expected_salary`, `message`.

A candidate with the same email is reused. If they already have a resume in Manatal, the new file is added under their Attachments (Manatal keeps one resume per candidate). With `job_id` we also add them to that job in Manatal. Do not set `Content-Type` yourself; the browser sets it for `FormData`.

### 6.5 Submit a job: `POST /job-links/read`, then `POST /job-submissions`

Step 1 (optional): `POST /job-links/read` with `{ "job_link": "https://…" }`. We read the posting (10–40 s, show a spinner) and save nothing:

```json
{ "job_link": "https://…",
  "job": { "job_title": "Bankruptcy Paralegal", "company": "…", "location": "Los Angeles, California, United States",
           "remote": false, "workplace_type": "Hybrid", "salary_min": 53000, "salary_max": 83000, "salary_period": "year",
           "salary_text": "$53,000 - $83,000 base", "experience": "2+ years", "description": "…" } }
```

Fill the form with it, let the visitor fix anything, then send step 2. `422 unreadable_link`: ask for the details by hand.

Step 2: `POST /job-submissions` (JSON)

| Field | Required | Notes |
|---|---|---|
| `email`, `company` | ✅ | As in leads; `name`, `phone`, `title`, `company_website` optional |
| `job_link` or `job_title` | ✅ one of them | With `job_title` we save what you send. With only a link we read it here (10–40 s) |
| `location`, `remote`, `salary_min`, `salary_max`, `salary_period` (`year`/`month`/`hour`), `experience`, `description`, `notes` | | The step 1 fields, as edited |

The job is saved in Manatal for our recruiters and never published. The answer shows what we saved:

```json
{ "id": "…", "crm": "saved",
  "job": { "title": "Bankruptcy Paralegal", "location": "Los Angeles, California", "remote": false,
           "salary_min": 53000, "salary_max": 83000, "salary_period": "year", "read_from_link": true } }
```

```js
// Apply with a file
const form = new FormData(e.target);           // name, email, resume (file), job_id, honeypot …
const res = await fetch(`${API}/applications`, { method: 'POST', body: form });
```

## Website setup notes (11 Dec 2026)

The backend team keeps the latest full API doc in their repo (docs/integrations/website-api.md, sections 7 email and 8 limits).

- `WEBSITE_API_KEY`: server-only Vercel variable for `POST /emails/send` (never `NEXT_PUBLIC_`). Used by `/api/otp/send` (unlock code) and `/api/lead` (free resources) through `src/lib/orion-mail.ts`. Resend (`RESEND_API_KEY`, `OTP_FROM_EMAIL`) stays as the fallback and still sends the team's lead notification.
- Optional `ORION_API_URL`: server-side base URL for the mail call; falls back to `NEXT_PUBLIC_ORION_API_URL`.
- POST calls are accepted only from the allowed domains (orionplacement-v2.vercel.app, orionplacment2026.vercel.app). Vercel preview URLs and the future live domain must be added by the backend team first. Local development uses the dev backend (`https://orion-placeme-cdfd4f-development-smallgroup.onewisp.app`) for `NEXT_PUBLIC_ORION_API_URL`.
- Unlock waits up to 60 s (the API can take 45 s for a freshly built resume), then retries on `202 preparing`.
