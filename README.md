# AI Lead Agent MVP - Next Steps (Google AI Studio + Make.com)

This project now includes a local MVP flow at `/lead-agent`:
- score/filter leads
- extract context signals
- generate personalized drafts
- human approve/reject
- track replies and apply learning bias

## 1. Run locally

```bash
npm i
npm run dev
```

Open the app and complete onboarding, then go to `/lead-agent`.

## 2. Connect your Google AI Studio API key (Gemini) in Make.com

Use your Gemini key in Make, not directly in frontend production code.

1. In Make.com, create a Scenario.
2. Add a trigger:
- Google Sheets Watch Rows, or
- RSS Watch Feed Items, or
- CSV import module
3. Add `HTTP > Make a request` (or Google AI / Gemini app if available in your Make account).
4. Call Gemini API using your API key in header/query as required by your selected module.
5. Prompt Gemini to return strict JSON:
- `intent_score` (0-100)
- `reason`
- `context_signals` (array)
- `message_subject`
- `message_body`
6. Save outputs to Airtable or Google Sheets.

## 3. Suggested Make.com pipeline

1. Lead Ingestion: CSV/RSS/Google Sheet
2. Enrichment: normalize lead fields (name, role, company, posts, profile summary)
3. Gemini Scoring + Drafting
4. Human Approval:
- send message draft to Slack/Telegram for approve/reject
- write approval status back to Airtable/Sheets
5. Send step:
- if approved, send via your chosen channel
6. Reply tracking:
- capture replies
- run Gemini sentiment classification
- store outcome (`positive`/`neutral`/`negative`)
7. Feedback:
- feed reply outcomes into future scoring thresholds/prompts

## 4. Prompt template for Gemini (Make step)

Use this as your base prompt:

```text
You are a lead qualification and outreach assistant.
Given a lead profile and recent posts, return only valid JSON with:
intent_score (0-100), reason, context_signals (array), message_subject, message_body.

Rules:
- Prefer high intent leads actively discussing qualification, outbound quality, pipeline, or personalization.
- Message must be non-salesy, short, and specific to context.
- Do not invent facts.

Input:
Lead Name: {{full_name}}
Title: {{title}}
Company: {{company}}
Profile Summary: {{profile_summary}}
Recent Posts: {{recent_posts}}
```

## 5. Map Make output into this app (recommended next coding task)

Current `/lead-agent` flow is local/in-memory MVP logic.
Next implementation should:
1. Replace local scoring in `src/services/leadAgentService.ts` with API-backed results.
2. Add backend endpoint/webhook receiver for Make output.
3. Persist leads/drafts/replies in database (Supabase/Postgres/Airtable API).

## 6. Production notes

- Do not keep Gemini API keys in client-side Vite env for production.
- Keep keys in Make, backend secrets manager, or server environment variables.
- Add retry, rate-limit handling, and approval audit logs.

## 7. Quick checklist

- [ ] Make scenario ingests leads
- [ ] Gemini returns JSON scoring + draft
- [ ] Approval in Slack/Telegram works
- [ ] Approved messages sent
- [ ] Replies captured + sentiment stored
- [ ] Feedback loop updates scoring strategy
