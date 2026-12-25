# SPEC: the lead send

There is no contact form any more. `/contact` offers WhatsApp, email and the
plan button; the one form is `/start` (`src/pages/start/StartPage.jsx`). This
file describes what it sends. The webhook: [n8n-lead-webhook.md](n8n-lead-webhook.md).
The questions and `lead_temp`: [../system/01-website-map.md](../system/01-website-map.md).

## Where it goes

`POST` JSON to `WEBHOOK_URL` (`src/leadWebhook.js`): `VITE_LEAD_WEBHOOK_URL` if
set at build time, else `/api/lead`, which `vercel.json` rewrites to n8n. The
rewrite exists only on Vercel, so set the variable for local dev.

## Fields

| Field | Value |
|---|---|
| `name`, `email`, `company` | as typed, trimmed. All required |
| `workflow_broken` | every answer in words (`inWords` in `answers.js`) |
| `service` | from question 1: `system` `software`, `ai` `ai`, `website` `websites`, `server` and `unsure` `software` |
| `budget_band` | always `not_sure` |
| `source` | `start · <referrer or direct>` |
| `submitted_at` | ISO time |
| `phone` | WhatsApp number, normalised (`normalisePhone`), or empty |
| `timing` | the "When do you need it?" answer, in words |
| `package` | always empty |
| `lead_temp` | `hot`, `warm` or `cold` |
| `utm_source`, `utm_medium`, `utm_campaign`, `landing_page` | from the first page of the visit (`?src=` counts as `utm_source`) |

The live intake reads these names. Do not rename or add one without it;
`tests/start.cjs` checks the exact set.

## Behaviour

- Errors are said in words under each box (`role="alert"`). Email must look like
  an address. A phone number, if given, has 7 to 15 digits.
- A hidden box, `extra`, is a trap: if it is filled, the result shows as sent
  and nothing is sent. Its name stays meaningless, or password managers fill it.
- The result shows at once with "Sending your answers.", then "Got it. Your page
  arrives within 24 hours." on a 2xx reply, or "Your answers did not reach me."
  on any other reply, a network error or 20 seconds without an answer.
- On failure the visitor gets a WhatsApp button and an email link, both filled in.
- If they have left the result page when a send fails, a note on whatever page
  they are on takes them back to it (`components/Unsent.jsx`).
- A second send while one is in flight, or of the same answers after they
  arrived, is not made.
- Answers survive leaving the page until they have arrived, in memory only.

## Test

`npm run build`, then `node tests/start.cjs <outDir>`. The send is answered
locally; nothing leaves the machine.
