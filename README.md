# Job Radar
<img width="1536" height="1024" alt="1" src="https://github.com/user-attachments/assets/ebd27ee9-624a-4bd2-bfaf-33232d184686" />

Job Radar is a job-search workflow for n8n. It collects remote listings from
We Work Remotely, Remote OK, Himalayas, and Remotive, scores new jobs against a
candidate profile, saves the results in Google Sheets, and sends eligible
recommendations to Telegram. The schedule runs every six hours when published.


## Security note

This repository is safe to publish only if real credentials are kept out of Git.

Do not commit:

- `.env.local`
- Google OAuth client secrets and private spreadsheet IDs
- OpenAI API keys
- Telegram bot tokens or private chat IDs
- private n8n credential exports

The workflow export omits saved credentials, spreadsheet IDs, and the real
Telegram chat ID. Select your own credentials after importing it into n8n.

If you accidentally committed a real token, revoke it and create a new one.

## Importing the n8n workflow

1. Import `n8n-jobsearch-workflow.json` in n8n.
2. Create a Google spreadsheet for your tracker. Name its first tab `Jobs`
   and paste the tab-separated headers below into cell `A1`.
3. Connect a Google Sheets OAuth2 credential in **Read Existing Job Keys** and
   **Save Jobs to Google Sheets**. Select the same spreadsheet and tab in both.
   In the save node, keep **Map Automatically** and match on `Job Key`.
4. Select your OpenAI credential in **Message a model**.
5. Select your Telegram credential in **Send to Telegram** and replace
   `REPLACE_WITH_TELEGRAM_CHAT_ID` with your chat ID.
6. Fill in the candidate profile template in **Message a model**. In
   **Prepare New Jobs**, set your country and numeric UTC offset (for example,
   `8` means UTC+8). Set the workflow timezone in **Settings**. The export uses UTC.
7. Run the workflow manually and verify that it saves new listings to Sheets.
   Eligible jobs rated **Recommend** or **Strongly Recommend** trigger Telegram.
   Publish the workflow when you’re ready for scheduled runs.

```tsv
Job Key	Job Title	Company	Location	Eligibility	Source	Job URL	Published Date	Date Added	Salary	Overall Match	ATS Match	Interview Chance	Recommendation	Why It Matches	Missing Qualifications	Transferable Skills	Resume Suggestions	Projects to Emphasize	Missing ATS Keywords	Cover Letter Angle	Job Description	Status
```

- [Google Sheets OAuth setup in n8n](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
- [Telegram bot credentials in n8n](https://docs.n8n.io/integrations/builtin/credentials/telegram/)

## Notes

The workflow export contains an editable candidate profile template. Keep your
filled-in profile in your own n8n instance.
