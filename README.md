# Job Radar
<img width="1536" height="1024" alt="1" src="https://github.com/user-attachments/assets/ebd27ee9-624a-4bd2-bfaf-33232d184686" />

Job Radar is a small job-search automation project. An n8n workflow collects
remote job listings, scores them with an LLM, stores the results in Airtable,
and a Next.js dashboard displays the scanned jobs.

## What is included

- `n8n-jobsearch-workflow.json` - importable n8n workflow
- `app/` - Next.js dashboard
- `app/api/jobs/route.js` - server-side Airtable API route
- `.env.local.example` - template for local dashboard environment variables

## Security note

This repository is safe to publish only if real credentials are kept out of Git.

Do not commit:

- `.env.local`
- Airtable personal access tokens
- OpenAI or Groq API keys
- Telegram bot tokens
- private n8n credential exports

The included workflow uses placeholder credential IDs such as
`REPLACE_WITH_OPENAI_CREDENTIAL_ID`. After importing the workflow into n8n,
select your own credentials in the n8n UI.

If you accidentally committed a real token, revoke it and create a new one.

## Airtable setup

The dashboard expects an Airtable table with these fields:

- `Job Title`
- `Company`
- `Job URL`
- `Status`
- `Why It Matches`
- `Cover Letter Angle`
- `Job Description Summary (AI)`
- `Date Added`
- `Location`
- `Salary`
- `Overall Match`
- `ATS Match`
- `Recommendation`
- `Interview Chance`

The dashboard reads Airtable from the server-side API route, so the Airtable
token is not exposed to the browser.

## Running the dashboard

Install dependencies:

```powershell
npm install
```

Create your local environment file:

```powershell
copy .env.local.example .env.local
```

Fill in `.env.local`:

```env
AIRTABLE_TOKEN=your_airtable_personal_access_token
AIRTABLE_BASE_ID=your_airtable_base_id
AIRTABLE_TABLE_NAME=Jobs
```

Your Airtable token needs `data.records:read` access to the base.

Start the dashboard:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

## Importing the n8n workflow

1. Open n8n.
2. Import `n8n-jobsearch-workflow.json`.
3. Replace placeholder credentials in the imported nodes:
   - OpenAI account
   - Airtable Personal Access Token account
   - Telegram account
4. Replace `REPLACE_WITH_TELEGRAM_CHAT_ID` with your own Telegram chat ID.
5. Review the candidate profile and job-scoring prompt before activating.
6. Run the workflow manually once, then activate it when the output looks right.

## Dashboard features

- Matches and All scanned tabs
- Sort by Overall Match
- Pagination
- Airtable-backed data
- Match score, ATS score, recommendation, status, and AI reasoning per job

## Useful commands

```powershell
npm run dev
npm run build
npm run start
```

## Notes

The n8n workflow contains the candidate profile and scoring prompt. Treat that as
public information if you publish this repository.
