# Orion Placements Resume API (v1)

Private API for the Orion Placements website. It returns redacted resumes that Orion has already generated. Each resume comes with filters, the client job it was made for, and how that client responded, in plain words.

## 1. Access

| Item | Value |
|---|---|
| Base URL | Sent to you with the key. Dev and prod have different URLs and keys. |
| Auth | Header `Authorization: Bearer <API key>` on every call |
| Caller | **Your server only.** Never put the key in browser code. Anyone with the key can download every resume. |
| Rate limit | 120 calls per minute. Over the limit you get `429` with a `Retry-After` header (seconds). |
| Format | JSON, except `/pdf` routes, which return `application/pdf` |

## 2. Routes

All routes are `GET`.

| Route | What it returns |
|---|---|
| `/website-api/v1/facets` | Every allowed filter value, and how many resumes have each. Have your AI map the visitor's words to these values only. |
| `/website-api/v1/resumes` | Search. Paged list of resume cards, one per client job (newest version). |
| `/website-api/v1/resumes/{id}` | One full redacted resume, plus the job description, candidate brief and client outcome history. |
| `/website-api/v1/resumes/{id}/pdf` | The redacted resume as a PDF. |
| `/website-api/v1/uploaded-resumes/facets` | Same as `/facets`, for uploaded resumes. |
| `/website-api/v1/uploaded-resumes` | A **separate** list of resumes our recruiters uploaded. Only for clients who signed. Not mixed into `/resumes`. |
| `/website-api/v1/uploaded-resumes/{id}` | One uploaded resume (text, no structured sections). |
| `/website-api/v1/uploaded-resumes/{id}/pdf` | The uploaded resume as a PDF. |

`{id}` is the `id` from a search card.

## 3. Search filters (`/website-api/v1/resumes`)

- Every filter is optional, and filters combine with AND.
- A list filter accepts `a,b` or a repeated param (`state=TX&state=CA`). A resume matches if it has any of the listed values.
- A value that isn't allowed returns `400` with the allowed list.
- A param name we don't know is not applied, and comes back in `ignored_filters`.

| Param | Example | Matches on |
|---|---|---|
| `q` | `spanish probate` | Free words. Every word must appear in the title, summary, skills, licences or education. Filler words ("with", "years") are dropped. |
| `role_family` | `attorney` | `attorney`, `legal_staff`, `accounting_finance`, `construction_engineering`, `operations_manufacturing`, `other` |
| `practice_area` | `estate_planning` | `estate_planning`, `personal_injury`, `family_law`, `insurance_defense`, `workers_compensation`, `medical_malpractice`, `employment_labor`, `immigration`, `criminal_defense`, `ip_patent`, `tax`, `bankruptcy`, `real_estate`, `corporate_transactional`, `litigation`. Legal roles only. |
| `title` | `associate attorney` | Headline contains these words |
| `state` | `TX,CA` | 2-letter US state code |
| `city` | `Houston` | City contains |
| `workplace_type` | `remote` | `onsite`, `hybrid`, `remote` |
| `years_min`, `years_max` | `5`, `10` | Years of experience, counted from the resume's work dates |
| `salary_min`, `salary_max` | `150000` | Overlaps the candidate's expected base pay, in US dollars per year |
| `skills`, `skills_mode` | `depositions,drafting`, `all` | Skills contain these words. `skills_mode` is `any` (default) or `all`. |
| `bar_state` | `NY` | Bar admission state |
| `license` | `cpa` | Licences or certifications contain these words |
| `degree` | `jd` | `jd`, `llm`, `mba`, `phd`, `masters`, `bachelors`, `associate` |
| `verdict` | `converted,warm` | The client's response **now** (see section 5) |
| `best_verdict` | `warm` | The **best** response that client ever gave |
| `replied` | `true` | The client replied to our email |
| `lead_created_from`, `lead_created_to` | `2026-10-01` | When we first contacted the client (inclusive) |
| `resume_created_from`, `resume_created_to` | `2026-11-01` | When the resume was made (inclusive) |
| `sort` | `newest` | `relevance` (default when `q` is set), `newest` (default otherwise), `years_desc`, `years_asc` |
| `page`, `page_size` | `1`, `10` | Default page 1 and 20 per page. At most 50 per page. |

`/website-api/v1/uploaded-resumes` takes the same filters except `skills`, `bar_state`, `license` and `degree`, because uploads have no structured sections.

## 4. From visitor words to a call

Your AI turns what the visitor types into filters. Words that are not a filter go into `q`.

| Visitor types | Call |
|---|---|
| "estate planning attorney in Texas, 5+ years" | `/website-api/v1/resumes?practice_area=estate_planning&state=TX&years_min=5` |
| "personal injury lawyer New Jersey" | `/website-api/v1/resumes?practice_area=personal_injury&state=NJ` |
| "Spanish-speaking immigration paralegal in Florida" | `/website-api/v1/resumes?practice_area=immigration&role_family=legal_staff&state=FL&q=spanish` |
| "workers comp defense attorney, Pennsylvania, 5 years" | `/website-api/v1/resumes?practice_area=workers_compensation&state=PA&years_min=5&q=defense` |
| "NYC commercial litigator, $150k+, hybrid" | `/website-api/v1/resumes?practice_area=litigation&state=NY&salary_min=150000&workplace_type=hybrid&q=commercial` |
| "attorneys clients liked" | `/website-api/v1/resumes?role_family=attorney&best_verdict=converted,warm` |

If a search returns `total: 0`, drop the narrowest filter (`q`, then `city`, then `years_*`) and search again.

## 5. Client outcome

Every resume was made for a real client job. `outcome` says how that client responded.

| `verdict` | Meaning |
|---|---|
| `converted` | The client signed with us |
| `warm` | Interested and still talking |
| `neutral` | No clear answer yet |
| `negative` | Not interested |
| `unknown` | No response recorded |

- `verdict` is the response now. `best_verdict` is the best response ever.
- `manatal_stage` is our internal stage name, for reference only.

## 6. Responses

The samples below are real responses from our test database.

### Search: `GET /website-api/v1/resumes?practice_area=estate_planning&state=TX&years_min=5&page_size=10`

```json
{
  "total": 2,
  "page": 1,
  "page_size": 10,
  "results": [
    {
      "id": "3650c61b-db5e-4c56-8770-f81d16e7e09e",
      "kind": "generated",
      "headline": "Estate Planning Attorney",
      "role_family": "attorney",
      "practice_area": "estate_planning",
      "location": { "city": "Grapevine", "state": "TX" },
      "workplace_types": ["onsite"],
      "years_experience": 9,
      "skills": [
        "Revocable & Irrevocable Trusts",
        "Probate & Estate Administration",
        "Business Succession Planning",
        "Asset Protection Structuring",
        "Commercial Contract Review",
        "Fiduciary Representation"
      ],
      "bar_admissions": ["TX"],
      "degrees": ["jd", "bachelors"],
      "certifications": ["State Bar of Texas | Admitted November 2017"],
      "compensation": {
        "text": "$145,000 - $170,000 base salary + 10% - 20% performance bonus (estimated based on role & seniority)",
        "min": 145000,
        "max": 170000
      },
      "job": {
        "title": "Estate Planning Attorney",
        "location": "Dallas/Fort Worth, TX; Oklahoma City, OK",
        "workplace_type": "On-site",
        "salary_range": "Not specified"
      },
      "outcome": { "verdict": "unknown", "best_verdict": "unknown", "manatal_stage": null, "replied": false },
      "lead_created_at": "2026-11-03",
      "resume_created_at": "2026-11-03"
    }
  ],
  "applied_filters": { "practice_area": ["estate_planning"], "state": ["TX"], "years_min": 5, "skills_mode": "any" },
  "ignored_filters": []
}
```

- `kind` is `generated` on `/resumes` and `uploaded` on `/uploaded-resumes`.
- `job` is the client job the resume was made for.
- Any field we could not work out is `null` or `[]`. We never guess.

### One resume: `GET /website-api/v1/resumes/{id}`

Returns everything in the card, plus `job.description`, `candidate_brief`, `resume`, `resume_text`, `outcome.stage_history` and `pdf_url`. Long text is shortened with `…` here.

```json
{
  "id": "3650c61b-db5e-4c56-8770-f81d16e7e09e",
  "kind": "generated",
  "headline": "Estate Planning Attorney",
  "…": "all card fields as above",
  "job": {
    "title": "Estate Planning Attorney",
    "location": "Dallas/Fort Worth, TX; Oklahoma City, OK",
    "workplace_type": "On-site",
    "salary_range": "Not specified",
    "description": "[Confidential Company] | Protect Your Future\n\nExpertly serving clients in all legal jurisdictions throughout Texas and Oklahoma.\n\nOur experienced [Confidential Company] attorneys offer skillful representation in a variety of practice areas. …"
  },
  "outcome": {
    "verdict": "unknown",
    "best_verdict": "unknown",
    "manatal_stage": null,
    "replied": false,
    "stage_history": []
  },
  "candidate_brief": "an Estate Planning Attorney with 4 years of experience based in Grapevine, Texas",
  "resume": {
    "title": "Confidential Candidate Profile",
    "location": "Grapevine, TX",
    "sections": [
      {
        "heading": "Professional Summary",
        "type": "text",
        "content": "Dedicated Texas-licensed attorney focusing on comprehensive estate planning, probate administration, and closely held business succession. …"
      },
      {
        "heading": "Core Skills",
        "type": "bullet_list",
        "items": ["Revocable & Irrevocable Trusts", "Probate & Estate Administration", "Business Succession Planning", "…"]
      },
      {
        "heading": "Work Experience",
        "type": "detailed_list",
        "entries": [
          {
            "title": "Estate Planning Attorney",
            "subtitle": "[Confidential Company] | October 2022 - Present",
            "bullets": ["Advise individuals, families, and closely held business owners on foundational and intermediate estate planning strategies, …", "…"]
          },
          { "title": "Associate Attorney", "subtitle": "[Confidential Company] | September 2019 - September 2022", "bullets": ["…"] },
          { "title": "Associate Attorney", "subtitle": "[Confidential Company] | November 2017 - August 2019", "bullets": ["…"] }
        ]
      },
      {
        "heading": "Education",
        "type": "detailed_list",
        "entries": [
          { "title": "Juris Doctor (J.D.)", "subtitle": "Southern Methodist University Dedman School of Law | May 2017", "bullets": ["Articles Editor, SMU Law Review Association", "…"] },
          { "title": "Bachelor of Arts in Political Science", "subtitle": "University of North Texas | May 2014", "bullets": ["Graduated cum laude", "…"] }
        ]
      },
      { "heading": "Certifications & Bar Admissions", "type": "bullet_list", "items": ["State Bar of Texas | Admitted November 2017"] }
    ]
  },
  "resume_text": "<h1>Confidential Candidate Profile</h1>\n<p class=\"subtitle\">Grapevine, TX</p>\n<hr>\n<h2>Professional Summary</h2> …",
  "pdf_url": "/website-api/v1/resumes/3650c61b-db5e-4c56-8770-f81d16e7e09e/pdf"
}
```

When the client moved through stages, `stage_history` lists each move, oldest first:

```json
"stage_history": [
  { "manatal_stage": "Stage 3", "verdict": "neutral", "at": "2026-11-05T14:02:11.000Z" },
  { "manatal_stage": "Stage 4", "verdict": "warm", "at": "2026-11-12T09:30:00.000Z" }
]
```

| Field | What it is |
|---|---|
| `job.description` | The client's job description, with the client's identity removed |
| `candidate_brief` | Our recruiter's short note on the profile |
| `resume.sections` | The resume in parts. `type` is `text`, `bullet_list` or `detailed_list`. |
| `resume_text` | The same resume as ready HTML. For uploaded resumes it is the plain text and `resume` is `null`. |
| `outcome.stage_history` | Each stage the client moved to, oldest first |
| `pdf_url` | Path to the PDF. Call it with the same auth header. |

For filtering and display, use `years_experience`, which comes from the work dates, rather than a number in `candidate_brief`.

### Facets: `GET /website-api/v1/facets`

```json
{
  "kind": "generated",
  "total": 61,
  "allowed": {
    "role_family": ["attorney", "legal_staff", "accounting_finance", "construction_engineering", "operations_manufacturing", "other"],
    "practice_area": ["estate_planning", "personal_injury", "family_law", "insurance_defense", "workers_compensation", "medical_malpractice", "employment_labor", "immigration", "criminal_defense", "ip_patent", "tax", "bankruptcy", "real_estate", "corporate_transactional", "litigation"],
    "state": ["AK", "AL", "AR", "AZ", "CA", "…", "WY"],
    "workplace_type": ["onsite", "hybrid", "remote"],
    "degree": ["jd", "llm", "mba", "phd", "masters", "bachelors", "associate"],
    "verdict": ["converted", "warm", "neutral", "negative", "unknown"]
  },
  "counts": {
    "role_family": { "attorney": 25, "construction_engineering": 16, "other": 14, "accounting_finance": 3, "legal_staff": 2, "operations_manufacturing": 1 },
    "practice_area": { "estate_planning": 6, "personal_injury": 4, "family_law": 3, "litigation": 3, "workers_compensation": 2, "…": 0 },
    "state": { "TX": 11, "NY": 7, "CA": 4, "PA": 3, "…": 0 },
    "workplace_type": { "onsite": 15, "hybrid": 6, "remote": 6 },
    "years_experience": { "0-2": 0, "3-5": 10, "6-9": 32, "10-14": 16, "15+": 0 },
    "bar_state": { "TX": 4, "NY": 4, "GA": 2, "…": 0 },
    "degree": { "bachelors": 55, "jd": 24, "masters": 4, "associate": 1 },
    "verdict": { "unknown": 37, "neutral": 12, "negative": 7, "converted": 5 },
    "best_verdict": { "unknown": 37, "neutral": 12, "negative": 7, "converted": 5 },
    "replied": 10
  }
}
```

Prod has about 4,800 resumes. Call `/facets` about once an hour and cache the result.

## 7. Never returned

- The client's company name and website.
- The client contact's name, email and phone.
- Our email threads with the client.
- Our internal ids.

Inside `job.description`, `candidate_brief` and the resume, the client's name, website, emails, links and phone numbers are replaced with `[Confidential Company]`, `[link removed]`, `[email removed]` and `[phone removed]`.

## 8. Errors

| Status | Body | What to do |
|---|---|---|
| 400 | `{ "error": "invalid_parameters", "issues": [{ "param": "state", "message": "unknown value(s) TEXAS; allowed: AK, AL, …" }] }` | Fix the param using the allowed list |
| 401 | `{ "error": "unauthorized" }` | Wrong or missing key |
| 404 | `{ "error": "not_found" }` | No such resume, or an uploaded resume of a client who did not sign |
| 429 | `{ "error": "rate_limited", "limit_per_minute": 120 }` | Wait the `Retry-After` seconds |
| 503 | `{ "error": "resume_api_not_configured" }` | The API is switched off on our side. Tell us. |

## 9. Try it

```bash
BASE="<base URL we sent you>"
H="Authorization: Bearer <API key>"

curl -s "$BASE/website-api/v1/facets" -H "$H"
curl -s "$BASE/website-api/v1/resumes?practice_area=estate_planning&state=TX&years_min=5&page_size=10" -H "$H"
curl -s "$BASE/website-api/v1/resumes?q=insurance%20defense&verdict=converted,warm" -H "$H"
curl -s "$BASE/website-api/v1/resumes/<id>" -H "$H"
curl -s -o resume.pdf "$BASE/website-api/v1/resumes/<id>/pdf" -H "$H"
curl -s "$BASE/website-api/v1/uploaded-resumes?state=CA" -H "$H"
```
