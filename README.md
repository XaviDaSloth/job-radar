# Job Radar

Job Radar is a personal job-search system that finds listings, checks how well they match your experience, and keeps them in one private Google Sheets tracker. It sends Telegram alerts for strong, location-eligible matches. You review the leads and submit your own applications.

**Start here** · [How it works](#how-it-works) · [Google Sheets setup](#google-sheets-setup) · [n8n setup](#set-up-the-n8n-workflow) · [Résumé and email leads](#add-résumé-and-email-leads) · [Dashboard](#optional-dashboard)

## How it works

| Step | What Job Radar does |
| --- | --- |
| Collect | n8n checks We Work Remotely, Remote OK, Himalayas, and Remotive. A customized workflow can also collect JobStreet and Indeed alerts from Gmail. |
| Skip duplicates | The workflow checks existing job keys and normalized URLs before scoring. Sheets matches writes on `Job Key` so the same key can update an existing row. |
| Score and track | OpenAI compares listings with descriptions against your candidate profile or, in the customized workflow, the text of your résumé. The 23-column tracker keeps the listing link, location, salary when available, scores, reasoning, résumé suggestions, and application status. |
| Send alerts | A new job triggers a Telegram message when its location is **Eligible** and its recommendation is **Recommend** or **Strongly Recommend**. |

### What the scores mean

OpenAI compares the job's required experience, technical skills, seniority, and location rules with your background. It explains the match, identifies missing qualifications, and suggests what to emphasize in an application.

| Overall Match | Recommendation |
| --- | --- |
| 85–100 | Strongly Recommend |
| 70–84 | Recommend |
| 50–69 | Neutral |
| 0–49 | Do Not Recommend |

A location restriction caps **Overall Match** at **49**. The **ATS Match** score estimates overlap with the supplied profile. **Interview Chance** is a qualitative **Low / Medium / High** assessment. Set your country and UTC offset so eligibility reflects where you can work. The local configuration uses **Philippines (UTC+8)**.

## Google Sheets setup

1. Create a private spreadsheet named **Job Radar** with a tab named **Jobs**.
2. Paste the tab-separated row below into cell `A1`. Check that the 23 headers fill `A1:W1` and that **Status** is in `W1`.

```tsv
Job Key	Job Title	Company	Location	Eligibility	Source	Job URL	Published Date	Date Added	Salary	Overall Match	ATS Match	Interview Chance	Recommendation	Why It Matches	Missing Qualifications	Transferable Skills	Resume Suggestions	Projects to Emphasize	Missing ATS Keywords	Cover Letter Angle	Job Description	Status
```

## Set up the n8n workflow

You need an n8n instance, a Google account with edit access to your tracker, OpenAI API credentials, and a Telegram bot and chat ID.

### 1. Import and connect Google Sheets

1. Download [`n8n-jobsearch-workflow.json`](./n8n-jobsearch-workflow.json). Open a new workflow in n8n and choose **⋯ → Import from File**.
2. Create a **Google Sheets OAuth2** credential in n8n. For self-hosted n8n, enable the **Google Sheets API** and **Google Drive API** in Google Cloud and register the exact OAuth redirect URL shown in n8n. Sign in with the Google account that can edit your tracker. [Google OAuth setup](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
3. In **Read Existing Job Keys** and **Save Jobs to Google Sheets**, select that credential, spreadsheet, and tab. In the save node, use **Append or Update Row**, **Map Automatically**, and match on **Job Key**.
4. Test **Read Existing Job Keys**. A sheet with only headers can return zero rows.

### 2. Set your profile, location, and alerts

| Node | What to configure |
| --- | --- |
| **Prepare New Jobs** | Set your country and numeric UTC offset. For the Philippines, enter `Philippines` and `8`. |
| **Message a model** | Select your OpenAI credential and fill in the candidate profile in the system message. Cover your target roles, experience, skills, and projects. Select a model your API account can use if the configured model is unavailable. |
| **Send to Telegram** | Create a bot with **@BotFather**, start a chat with it, and add the bot token as an n8n credential. Replace `REPLACE_WITH_TELEGRAM_CHAT_ID` with the numeric chat ID. [Telegram credential setup](https://docs.n8n.io/integrations/builtin/credentials/telegram/) |

Set the workflow timezone in n8n **Settings** if you want a local schedule timezone. The export uses UTC. The country and offset in **Prepare New Jobs** control candidate eligibility.

### 3. Test and publish

1. Click **Execute workflow** and check **Jobs** for new rows. If a new job is both **Eligible** and recommended, check that the bot sends a message.
2. Run again to confirm existing jobs are skipped. A run can finish without new rows or alerts when there are no new matches.
3. Publish the workflow when you're ready to start the six-hour schedule.

## Add résumé and email leads

The public export starts with an editable profile and four job feeds. The Drive and Gmail steps below apply to a customized copy of the workflow.

### Résumé PDF from Google Drive

1. Store a text-readable résumé PDF in Drive. Add a Google Drive download step with a credential that can read the file and select the PDF by its file ID.
2. Use **Extract From File → Extract From PDF** and pass the extracted text into the scoring prompt as the candidate profile. Check that the output includes your experience and skills before you use it to score listings. [n8n PDF extraction guide](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.extractfromfile/)
3. To update your résumé, use **Manage versions → Upload new version** on the existing Drive file so the workflow can keep using the same ID. [Google Drive file versions](https://support.google.com/drive/answer/2409045)

### JobStreet and Indeed email leads

1. Create the Gmail label `Job Radar Alerts` and apply it to official JobStreet and Indeed alerts. Connect Gmail OAuth in n8n and configure the email branch to read that label.
2. Save relevant previews to the same **Jobs** tab with **Status** set to **Needs Review**. Leave the scoring fields blank and route previews directly to Sheets. Review the full posting before applying.
3. Filter out unrelated roles, clear location exclusions, and overseas on-site or hybrid roles. Put leads that appear locally eligible first and flag ambiguous ones as **Check location**. Keep email previews out of the Telegram alert branch.

## Optional dashboard

The Google Sheets dashboard is a separate Next.js build. It includes **Matches**, **Needs Review**, and **All Jobs**, plus search, source filters, sorting, and pagination. The `app/` directory currently on `main` is the earlier Airtable dashboard and expects Airtable credentials. Use the separate Sheets dashboard package with the steps below.

1. Use **Node.js 20.9 or later**. In Google Cloud, enable the **Google Sheets API**, create a service account, and share the tracker with its email as **Viewer**.
2. Copy the Sheets dashboard's `.env.local.example` to `.env.local`. Store the service account JSON key outside the project and set these values.

   | Variable | Value |
   | --- | --- |
   | `GOOGLE_SHEETS_ID` | The ID between `/d/` and `/edit` in the spreadsheet URL |
   | `GOOGLE_SHEETS_TAB` | Your tracker tab name, for example `Jobs` |
   | `GOOGLE_APPLICATION_CREDENTIALS` | The absolute path to the service account JSON key |

3. In the Sheets dashboard folder, run:

   ```sh
   npm ci
   npm run dev
   ```

4. Open [the local dashboard](http://127.0.0.1:3000). Check that **All Jobs** matches the sheet and **Needs Review** shows unscored leads.

## Local deployment status

- Test runs saved jobs to Sheets and delivered Telegram alerts. Résumé extraction and the stricter email filter also passed separate tests. The first email import added **75 leads** to the review backlog. At the last check, the workflow was unpublished.
- The Sheets dashboard passed its production build and its views were tested with sample jobs. Live tracker access still needs a Google service account with **Viewer** access.

## Keep setup data private

Keep your résumé, tracker, and filled-in candidate profile private. Store credentials in n8n or local environment files. Keep `.env.local`, service account keys, credential exports, spreadsheet IDs, bot tokens, and chat IDs out of Git. Add authentication before exposing the dashboard beyond localhost.

<details>
<summary>Project overview image</summary>

<img width="1536" height="1024" alt="Job Radar project overview" src="https://github.com/user-attachments/assets/ebd27ee9-624a-4bd2-bfaf-33232d184686" />

</details>
