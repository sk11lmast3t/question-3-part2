# Lead Agent Backend

Node.js + Express + TypeScript backend for AI-powered lead management pipeline.

## Quick Start

```bash
# Install
npm install

# Create .env (copy from .env.example)
cp .env.example .env

# Run development
npm run dev

# Output: 🚀 Lead Agent Server running on http://localhost:3001
```

## Architecture

```
backend/
├── server.ts              # Main Express app
├── db/
│   ├── init.ts           # Supabase connection
│   └── schema.sql        # Database tables
├── routes/
│   ├── leads.ts          # POST /api/leads/import, POST /api/leads/:id/score
│   ├── approvals.ts      # POST /api/approvals/:id/approve, :id/reject
│   ├── replies.ts        # POST /api/replies (reply tracking)
│   └── slack.ts          # POST /api/slack/interactions (button handler)
├── services/
│   ├── gemini.ts         # Gemini API scoring & reply analysis
│   ├── slack.ts          # Slack notifications
│   └── audit.ts          # Activity logging
└── package.json
```

## API Endpoints

### Leads

#### Get all leads
```bash
GET /api/leads?status=new&limit=50
```

Response:
```json
[
  {
    "id": "uuid",
    "name": "Alex Rivera",
    "title": "CTO",
    "company": "TechFlow",
    "status": "new",
    "profileSummary": "...",
    "recentPosts": ["...", "..."]
  }
]
```

#### Import leads
```bash
POST /api/leads/import
Content-Type: application/json

{
  "leads": [
    {
      "name": "John Doe",
      "title": "VP Engineering",
      "company": "Acme Corp",
      "profileSummary": "Tech leader",
      "recentPosts": ["Post 1", "Post 2"]
    }
  ],
  "source": "csv"
}
```

#### Score a lead
```bash
POST /api/leads/:id/score
```

Response: (AI scoring result)
```json
{
  "id": "uuid",
  "status": "drafted",
  "aiResult": {
    "intentScore": 85,
    "reason": "Signals: AI, workflow, automation",
    "contextSignals": ["AI", "workflow"],
    "draft": {
      "subject": "Your take on agents at Acme",
      "body": "Hi John,\nI saw your note...",
      "tone": "peer"
    }
  }
}
```

### Approvals

#### Get pending approvals
```bash
GET /api/approvals/pending
```

#### Approve a draft
```bash
POST /api/approvals/:approvalId/approve
Content-Type: application/json

{
  "reviewedBy": "user-123",
  "notes": "Looks good"
}
```

#### Reject a draft
```bash
POST /api/approvals/:approvalId/reject
Content-Type: application/json

{
  "reviewedBy": "user-123",
  "notes": "Wrong fit"
}
```

### Replies

#### Record a reply
```bash
POST /api/replies
Content-Type: application/json

{
  "leadId": "uuid",
  "replyText": "Sounds interesting! Let's chat.",
  "sentiment": "positive",
  "notes": "Positive reply"
}
```

Response: Includes sentiment analysis from Gemini

#### Get replies for a lead
```bash
GET /api/replies/lead/:leadId
```

#### Webhook for automated reply ingestion
```bash
POST /api/replies/webhook/ingest
Content-Type: application/json

{
  "leadId": "uuid",
  "replyText": "...",
  "platform": "email"
}
```

### Slack

#### Slack interaction handler
```
POST /api/slack/interactions
```

Slack sends button clicks here automatically (configured in Slack app settings).

## Environment Variables

```bash
# Database (Supabase)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Gemini API
GEMINI_API_KEY=your-api-key

# Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_BOT_TOKEN=xoxb-your-token

# LinkedIn (optional, future)
LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...

# Server
PORT=3001
NODE_ENV=development
```

## Database Schema

### leads table
- Stores lead information
- Statuses: new, processing, drafted, approved, rejected, sent, replied, filtered_out
- Foreign key to users (created_by)

### lead_scores table
- AI scoring results
- Including: intent_score (0-100), reason, context_signals
- Draft message: subject, body, tone

### approvals table
- Human review/approval gate
- Status: pending, approved, rejected
- Tracks reviewed_by, reviewed_at, notes

### messages_sent table
- Records of sent messages
- Platform: linkedin_dm, email, etc
- metadata: platform-specific data

### replies table
- Incoming replies to sent messages
- Sentiment analysis: positive, neutral, negative, not_interested
- is_qualified: did they show interest?

### activity_log table
- Audit trail of all events
- event_type: scored, approved, rejected, sent, replied, etc
- metadata: JSONB for extra context

## Services

### Gemini (`services/gemini.ts`)

#### Score lead
```typescript
await scoreLeadWithGemini(lead)
// Returns: { intentScore, reason, contextSignals, draft: {subject, body, tone} }
```

Prompt includes:
- Lead name, title, company
- Profile summary
- Recent posts (up to 5)
- Scoring rules: prefers high-intent signals (AI, automation, workflow, etc.)

#### Analyze reply
```typescript
await analyzeReplyWithGemini(replyText)
// Returns: { sentiment, isQualified, notes }
```

Sentiment: positive, neutral, negative, not_interested  
Qualified: did they show genuine interest or next-step signals?

### Slack (`services/slack.ts`)

#### Send approval notification
```typescript
await notifySlackApproval(approval)
```

Sends rich message with:
- Lead info (name, title, company)
- Intent score & reason
- Draft message preview
- Approve/Reject buttons

### Audit (`services/audit.ts`)

Log all events:
```typescript
await logActivity(leadId, 'scored', { intentScore: 85 })
```

## Development

```bash
# Watch mode
npm run dev

# Build
npm run build

# Production
npm run start

# Lint
npm run lint
```

## Troubleshooting

**Port already in use**
```bash
lsof -i :3001  # macOS/Linux
kill -9 <PID>

netstat -ano | findstr :3001  # Windows
taskkill /PID <PID> /F
```

**Gemini API errors**
- Check API key is correct
- Verify "Generative Language API" is enabled
- Check quota at console.cloud.google.com

**Supabase connection failed**
- Verify SUPABASE_URL and SUPABASE_ANON_KEY
- Check database tables exist (run schema.sql if needed)
- Check network/firewall allows supabase.co

**Slack webhook not working**
- Verify SLACK_WEBHOOK_URL format
- Test: `curl -X POST <URL> -d '{"text":"test"}'`
- Check Slack app is installed in workspace

## Testing

Unit tests coming soon. For now:

```bash
# Health check
curl http://localhost:3001/health

# Test leads endpoint
curl http://localhost:3001/api/leads

# Import test lead
curl -X POST http://localhost:3001/api/leads/import \
  -H "Content-Type: application/json" \
  -d '{
    "leads": [{
      "name": "Test User",
      "title": "CEO",
      "company": "Test Corp",
      "profileSummary": "AI enthusiast",
      "recentPosts": ["Testing Gemini API", "Automation is great"]
    }],
    "source": "test"
  }'
```

## Deployment

See [SETUP_GUIDE.md](../SETUP_GUIDE.md#deployment) for Render, Railway, or Fly.io deployment.

## API Response Formats

### Success (2xx)
```json
{
  "id": "...",
  "data": "..."
}
```

### Error (4xx/5xx)
```json
{
  "error": "Human-readable error message"
}
```

## Performance Notes

- Database indexes on: status, source, created_at, lead_id
- Gemini API calls: ~2-5 seconds per lead
- Consider caching Gemini responses for duplicate profiles
- Rate limit: Be aware of Gemini free tier (50 RPM)

## Future Enhancements

- [ ] Batch scoring (score multiple leads in parallel)
- [ ] Prompt versioning (A/B test different scoring rules)
- [ ] Reply parsing from email (IMAP/Gmail integration)
- [ ] LinkedIn API integration (send & receive DMs)
- [ ] Telegram bot for approvals
- [ ] WebSocket for real-time updates
- [ ] User authentication & multi-tenant support
- [ ] Analytics dashboard endpoints

## Dependencies

- **express** - Web framework
- **@supabase/supabase-js** - Database client
- **@google/generative-ai** - Gemini API
- **axios** - HTTP client (Slack webhooks)
- **cors** - CORS middleware
- **dotenv** - Environment variables

## License

MIT
