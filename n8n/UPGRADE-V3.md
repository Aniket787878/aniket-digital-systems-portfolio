# Lead intake v3 (draft, not installed)

**Why:** on 26 Dec 2026 both Google sign-ins expired. The lead was not saved, the
visitor saw an error and the Gmail alarm could not send.

**What it does:**
1. Takes the form as before. Same address, fields, checks and 400 reply.
2. Saves the lead in the n8n table, then in the Google Sheet.
3. Answers the site: ok if either save worked, error 500 only if both failed.
4. Emails you the alert, then emails the person (also tried if both saves failed).
5. If a save or your alert failed, sends a Telegram alarm with no personal details.
   If Telegram fails too, the run shows red in n8n (the visitor is not affected).

**Table `portfolio_leads`** (create it first; every column is type `string`):
`SubmittedAt, Name, Email, Company, Workflow, Budget, Source, Stage, Service,
Phone, Timing, Package, LeadTemp, UtmSource, UtmCampaign, LandingPage,
FollowUpsSent, LastFollowUp`
These are the sheet's columns without spaces, which n8n tables do not allow.

**Install**
1. Sign in to Google again in n8n (Sheets and Gmail). Create the table.
2. Make a Telegram bot with @BotFather, send it one message, get your chat id.
3. Check that the running v2 still matches `lead-intake-workflow-v2.json`.
4. Import `lead-intake-workflow-v3.json`. Pick the three sign-ins, set the sheet
   and the chat id. Under Settings, set the same error workflow as v2.
5. Turn v2 **off**, then v3 **on** (both use the same address).
6. Test: send one enquiry from the site. Look for a table row, a sheet row, both
   emails and no alarm. Then change the sheet tab name in the node, send again:
   you should see success on the site and a Telegram alarm. Change it back.

**Roll back:** turn v3 off, turn v2 on. Leads saved in the table stay there.

**You choose or sign in:** Google, the Telegram bot and chat id, when to switch.

**Keep in mind**
- A lead that missed the sheet is only in the table: add it to the sheet by hand.
  Anything that reads the sheet (such as a daily reminder) will not see it.
- Deleting old details (privacy page) now means the table and the sheet.
- If Google sign-ins keep expiring, see whether your Google Cloud app is in
  "Testing": Google ends those after 7 days. Not checked for your setup.
