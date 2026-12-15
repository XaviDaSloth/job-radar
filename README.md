# Job Radar

<img width="1536" height="1024" alt="Job Radar project overview" src="https://github.com/user-attachments/assets/ebd27ee9-624a-4bd2-bfaf-33232d184686" />

Job Radar finds job listings, scores them against your candidate profile, and keeps a private application tracker in Google Sheets. Telegram alerts you when a new job is both eligible and recommended.

## How it works

1. **Find jobs.** n8n checks We Work Remotely, Remote OK, Himalayas, and Remotive.
2. **Skip repeats.** The workflow checks the tracker for existing job keys and URLs before scoring.
3. **Score and save.** OpenAI evaluates fit and location eligibility. n8n adds or updates rows in Google Sheets using `Job Key`.
4. **Send alerts.** Eligible jobs rated **Recommend** or **Strongly Recommend** go to Telegram. Once published, the workflow runs every six hours.

## Google Sheets setup

Google Sheets stores the jobs, match scores, eligibility, and application status. Create a private spreadsheet named **Job Radar** and name its first tab **Jobs**. Paste the tab-separated header row below into cell `A1`. Each header should occupy its own cell from `A1` to `W1`.

```tsv
Job Key	Job Title	Company	Location	Eligibility	Source	Job URL	Published Date	Date Added	Salary	Overall Match	ATS Match	Interview Chance	Recommendation	Why It Matches	Missing Qualifications	Transferable Skills	Resume Suggestions	Projects to Emphasize	Missing ATS Keywords	Cover Letter Angle	Job Description	Status
```

## Set up the n8n workflow

### 1. Import and connect Google Sheets

1. Import [`n8n-jobsearch-workflow.json`](./n8n-jobsearch-workflow.json) into n8n.
2. Create a **Google Sheets OAuth2** credential. If you self-host n8n, enable the **Google Sheets API** and **Google Drive API** in Google Cloud. Register the exact OAuth redirect URL shown in n8n, then sign in with the Google account that can edit the tracker. [Google OAuth setup](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
3. In **Read Existing Job Keys** and **Save Jobs to Google Sheets**, select the same credential, spreadsheet, and tab. In the save node, keep **Append or Update Row**, select **Map Automatically**, and set **Column to Match On** to `Job Key`.
4. Test **Read Existing Job Keys**. A new sheet with only headers can return no rows.

### 2. Connect OpenAI and Telegram

| Service | Where to configure it |
| --- | --- |
| OpenAI | Select your OpenAI credential in **Message a model**. Fill in the candidate profile template in the system message. |
| Telegram | Create a bot with **@BotFather**, start a chat with it, and connect the bot token in **Send to Telegram**. Replace `REPLACE_WITH_TELEGRAM_CHAT_ID` with the numeric chat ID. [Telegram setup](https://docs.n8n.io/integrations/builtin/credentials/telegram/) |

In **Prepare New Jobs**, set your country and numeric UTC offset (for example, `8` for UTC+8). Set your workflow timezone in n8n **Settings**. The export uses UTC.

### 3. Test and publish

Run **Execute workflow** once. Confirm that new jobs appear in the tracker and check the Telegram output if an eligible recommendation is found. If all jobs are already tracked, the workflow can finish without adding rows or sending an alert. Publish the workflow when you’re ready for the schedule.

## Keep setup data private

Keep your filled-in profile in n8n and your spreadsheet private. Keep `.env.local`, account keys, credential exports, spreadsheet IDs, bot tokens, and chat IDs out of Git.
