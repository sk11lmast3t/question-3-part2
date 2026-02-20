# Lead Agent - Production Setup Guide

> **Status**: Frontend MVP ✅ | Backend Scaffold ✅ | Full Integration (requires external setup)

This document guides you through setting up the complete Lead Agent pipeline: lead ingestion → AI scoring → human approval → sending → reply tracking.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [What's Already Built](#whats-already-built)
3. [What You Need to Set Up](#what-you-need-to-set-up)
4. [Step-by-Step Setup Instructions](#step-by-step-setup-instructions)
5. [Quick Start (Development with Mock Data)](#quick-start-development-with-mock-data)
6. [Full Production Setup](#full-production-setup)
7. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    LEAD AGENT PIPELINE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  SOURCES              PROCESSING          APPROVAL      ACTIONS   │
│  ────────              ──────────          ────────      ────────  │
│                                                                   │
│  CSV          ┌─→ AI Scoring    ┌─→ Web UI    ┌─→ LinkedIn       │
│  RSS          │   (Gemini)      │   Slack     │   Email          │
│  Sheets ─────┤                  ├─→ Buttons   ├─→ LinkedIn       │
│  Make.com     └─→ Draft Gen     │             │   Messages       │
│                    (Personified)└─→ Review    │                  │
│                                                                   │
│  ↓ FEEDBACK LOOP ↓                                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Reply Tracking → Sentiment Analysis → Score Adjustment  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## What's Already Built

### ✅ Frontend (React + TypeScript)
- **[LeadAgentPage.tsx](src/pages/LeadAgentPage.tsx)** - Full lead pipeline UI
  - Lead list with filtering
  - Analyze/Draft button
  - Approve/Reject interface
  - Status tracking
  
- **[leadAgentService.ts](src/services/leadAgentService.ts)** - Dual-mode service
  - Works offline with mock data (dev mode)
  - Switches to backend API when configured
  - Automatic fallback graceful degradation
  
### ✅ Backend (Node.js + Express + TypeScript)
- Complete REST API structure
- Supabase integration ready
- **Routes implemented**:
  - `POST /api/leads` - Import leads
  - `POST /api/leads/:id/score` - Score with Gemini
  - `POST /api/approvals/:id/approve` - Approve drafts
  - `POST /api/approvals/:id/reject` - Reject drafts
  - `POST /api/replies` - Record replies
  - `POST /api/slack/interactions` - Slack button handlers

- **Services implemented**:
  - `gemini.ts` - AI scoring & reply analysis
  - `slack.ts` - Slack notifications
  - `audit.ts` - Activity logging

### ✅ Database Schema
- Supabase PostgreSQL schema ready
- Tables: leads, lead_scores, approvals, messages_sent, replies, activity_log
- Indexes for performance
- Foreign key relationships

---

## What You Need to Set Up

### Required (External Services)
| Service | Purpose | Difficulty | Estimated Time |
|---------|---------|------------|-----------------|
| **Supabase** | Database | Easy | 5 min |
| **Google Gemini API** | AI Scoring | Easy | 5 min |
| **Slack** (optional) | Approvals | Medium | 15 min |
| **Make.com** (optional) | Lead Ingestion | Medium | 30 min |
| **LinkedIn API** (optional) | Send + Reply | Hard | 1-2 hrs |

### Optional (Enhanced)
- **Email** (sendgrid/resend)
- **Telegram** (for notifications)
- **Airtable** (data storage alternative)

---

## Step-by-Step Setup Instructions

### 1️⃣ Setup Supabase Database

#### a) Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in project details:
   - Name: `lead-agent`
   - Password: Generate strong password
   - Region: Closest to your location
4. Click **"Create new project"** (wait ~2-3 min)

#### b) Execute Database Schema
1. In Supabase dashboard, go to **"SQL Editor"**
2. Click **"New Query"**
3. Copy the full content from [backend/db/schema.sql](backend/db/schema.sql)
4. Paste it into the SQL editor
5. Click **"Run"**
6. Verify all tables created (check "Tables" tab in left sidebar)

#### c) Get Credentials
1. Go to **Settings → API**
2. Copy and save:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

---

### 2️⃣ Setup Google Gemini API

#### a) Enable API
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create or select a project
3. Search for **"Generative Language API"**
4. Click **"Enable"**

#### b) Create API Key
1. Go to **"Credentials"** (left sidebar)
2. Click **"Create Credentials"** → **"API Key"**
3. Copy the key
4. Click **"Restrict Key"**:
   - Application restriction: **HTTP referrers**
   - Add: 
     - `http://localhost:3000`
     - `http://localhost:3001`
     - Your domain when deploying

#### c) Alternative: Use Google AI Studio
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click **"Get API Key"**
3. Click **"Create API Key in new project"**
4. Copy the key

---

### 3️⃣ Setup Slack (Optional but Recommended)

#### a) Create Slack App
1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click **"Create New App"** → **"From scratch"**
3. Fill in:
   - App name: `Lead Agent`
   - Development Slack Workspace: Select your workspace
4. Click **"Create App"**

#### b) Enable Interactivity
1. Go to **"Interactivity & Shortcuts"**
2. Toggle **"Interactivity"** ON
3. Request URL: `https://your-backend.com/api/slack/interactions`
   - For local testing, use ngrok: `ngrok http 3001`
   - Use: `https://xxxxx.ngrok.io/api/slack/interactions`
4. Click **"Save Changes"**

#### c) Get Incoming Webhook
1. Go to **"Incoming Webhooks"**
2. Toggle ON
3. Click **"Add New Webhook to Workspace"**
4. Select channel (or create #lead-approvals)
5. Copy webhook URL → `SLACK_WEBHOOK_URL`

#### d) Install App
1. Go to **"Install App"** (left sidebar)
2. Click **"Install to Workspace"**
3. Copy **Bot Token** → `SLACK_BOT_TOKEN`

---

### 4️⃣ Setup Make.com (For Automated Lead Ingestion)

#### a) Create Scenario
1. Go to [make.com](https://make.com) and login
2. Click **"Create a new scenario"**
3. Add modules in this order:

#### b) Module 1: Lead Source
Choose ONE:

**Option A: Google Sheets**
- Search **"Google Sheets"**
- Choose **"Watch Rows"** or **"Get Values"**
- Authenticate with Google account
- Select spreadsheet & sheet
- Set watch interval: 15 minutes

**Option B: RSS Feed**
- Search **"RSS"**
- Choose **"Read Feed"**
- Add RSS feed URL
- Set polling: 15 minutes

**Option C: CSV Upload**
- Search **"CSV"**
- Choose **"Parse CSV"**
- Configure for your CSV format

#### c) Module 2: Normalize Data
- Add **"Set multiple variables"**
- Map columns to:
  ```
  name → Full Name
  title → Job Title
  company → Company Name
  profileSummary → Profile Summary
  recentPosts → Recent Posts (semicolon-separated)
  ```

#### d) Module 3: Send to Backend
- Search **"HTTP"**
- Choose **"Make a request"**
- Settings:
  - URL: `https://your-backend.com/api/leads/import`
  - Method: `POST`
  - Body type: `JSON`
  - Body:
    ```json
    {
      "leads": [
        {
          "name": "{{name}}",
          "title": "{{title}}",
          "company": "{{company}}",
          "profileSummary": "{{profileSummary}}",
          "recentPosts": "{{recentPosts}}",
          "source": "make"
        }
      ]
    }
    ```

#### e) Test & Activate
1. Click **"Run once"** to test
2. Check backend logs for success
3. Click **"Activate scenario"**

---

### 5️⃣ Configure Environment Files

#### Frontend (.env.local)
```bash
# Backend API
VITE_API_URL=http://localhost:3001/api

# Use mock data (dev mode)
VITE_USE_MOCK=false
```

#### Backend (.env)
```bash
# Database (Supabase)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Gemini API
GEMINI_API_KEY=your-gemini-api-key

# Slack (optional)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
SLACK_BOT_TOKEN=xoxb-your-bot-token

# Server
PORT=3001
NODE_ENV=development
```

---

## Quick Start (Development with Mock Data)

### No external setup required for testing!

```bash
# 1. Terminal 1: Start frontend
cd .

# Frontend will use mock data by default
npm run dev

# http://localhost:5173 - use Analyze button on mock leads

# 2. (Optional) Terminal 2: Start backend (for API development)
cd backend
npm install
npm run dev

# http://localhost:3001/health
```

**What works offline:**
✅ Load mock leads  
✅ Score leads (heuristic)  
✅ Generate drafts  
✅ Approve/Reject UI  
✅ Local state management  

---

## Full Production Setup

### Prerequisites
```bash
# Global
node -v  # 18+
npm -v   # 9+
```

### Installation

```bash
# 1. Setup frontend
npm install
echo "VITE_API_URL=http://localhost:3001/api" > .env.local
npm run dev

# 2. Setup backend (new terminal)
cd backend
npm install

# 3. Copy .env.example and fill in secrets
cp .env.example .env
# Edit .env with all credentials

# 4. Run migrations (in Supabase dashboard or via CLI)
# Already done if you ran schema.sql

# 5. Start backend
npm run dev

# Backend should output:
# 🚀 Lead Agent Server running on http://localhost:3001
# 📊 Database: Connected
```

### Verify Setup

```bash
# Check health
curl http://localhost:3001/health
# Output: {"status":"ok","timestamp":"2026-02-20T..."}

# Test Gemini integration
curl -X POST http://localhost:3001/api/leads/test-score \
  -H "Content-Type: application/json" \
  -d '{"leadId":"test"}'
```

---

## Deployment

### Frontend (Vercel / Netlify)

```bash
# Vercel (recommended for Next.js, but works with Vite)
npm install -g vercel
vercel

# Or Netlify
npm run build
# Drag & drop dist/ folder to Netlify
```

**Environment Variables:**
```
VITE_API_URL=https://your-backend.com/api
VITE_USE_MOCK=false
```

### Backend (Render / Railway / Fly.io)

#### Option 1: Render.com
1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. Click **"New +"** → **"Web Service"**
4. Select your repo
5. Build command: `cd backend && npm install && npm run build`
6. Start command: `node dist/server.js`
7. Add environment variables (from .env)
8. Click **"Create Web Service"**

#### Option 2: Railway.app
1. Push to GitHub
2. Go to [railway.app](https://railway.app)
3. Click **"New Project"** → **"Deploy from GitHub"**
4. Select repo
5. Click **"Configure"** → **"Add Variables"**
6. Paste all from .env
7. Deploy automatically

**Update Frontend Env:**
```
VITE_API_URL=https://your-backend-service.onrender.com/api
```

---

## API Endpoints Reference

### Leads
```
GET  /api/leads?status=new&limit=50
GET  /api/leads/:id
POST /api/leads/import
     Body: { leads: [], source: 'csv' }
POST /api/leads/:id/score
```

### Approvals
```
GET  /api/approvals/pending
POST /api/approvals/:id/approve
     Body: { reviewedBy: 'user-id', notes?: 'notes' }
POST /api/approvals/:id/reject
     Body: { reviewedBy: 'user-id', notes?: 'reason' }
```

### Replies
```
POST /api/replies
     Body: { leadId, replyText, sentiment, notes? }
POST /api/replies/webhook/ingest
     Body: { leadId, replyText, platform }
GET  /api/replies/lead/:leadId
```

### Slack
```
POST /api/slack/interactions
     (Slack sends interaction events here)
```

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 3001 is in use
lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Kill process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows

# Re-run
npm run dev
```

### Gemini API errors
```
Error: Invalid API key
→ Check GEMINI_API_KEY in .env
→ Verify key at console.cloud.google.com/credentials

Error: Quota exceeded
→ Upgrade to paid plan or request quota increase at console.cloud.google.com

Error: 403 Forbidden
→ Enable "Generative Language API" in your Cloud project
```

### Supabase connection failed
```
Error: SUPABASE_URL/KEY missing
→ Check .env has correct values
→ Verify at supabase dashboard: Settings → API

Error: Table not found
→ Re-run schema.sql in Supabase SQL editor
→ Check that all tables appear under "Tables"
```

### Slack webhook not working
```
Error: Invalid webhook URL
→ Verify SLACK_WEBHOOK_URL format: https://hooks.slack.com/...
→ Check webhook exists and isn't revoked

No messages in Slack:
→ Check that SLACK_WEBHOOK_URL is set
→ Look at backend logs for errors
→ Test webhook: curl -X POST <WEBHOOK_URL> -d '{"text":"test"}'
```

### Frontend can't reach backend
```
Error: API error: Failed to fetch
→ Verify backend is running on port 3001
→ Check VITE_API_URL in .env.local
→ Ensure CORS is enabled (✅ already done)

CORS blocking:
→ Backend already has cors() middleware enabled
→ Check browser console for exact error
```

---

## Feature Implementation Roadmap

### Phase 1: Core (✅ Done)
- [x] Lead ingestion (CSV, RSS, Sheets)
- [x] AI scoring (Gemini)
- [x] Draft generation (personalized)
- [x] Human approval UI
- [x] Database schema

### Phase 2: Integration (🔄 In Progress)
- [x] Backend API structure
- [x] Slack notifications
- [ ] Make.com webhook handler (needs testing)
- [ ] LinkedIn API integration (complex - separate work)
- [ ] Reply ingestion webhooks

### Phase 3: Advanced (📋 Backlog)
- [ ] Multi-language support
- [ ] A/B testing different prompts
- [ ] Analytics dashboard
- [ ] Email reply parsing
- [ ] Automatic follow-up sequences
- [ ] Team collaboration features

---

## Next Steps

### Immediate (Today)
1. ✅ Create Supabase project
2. ✅ Get Gemini API key
3. ✅ Fill in .env files
4. ✅ Test backend health endpoint

### Short-term (This week)
1. Setup Slack app (if using approval notifications)
2. Test end-to-end flow with mock leads
3. Configure Make.com (if using)
4. Document your lead source format

### Medium-term (This month)
1. Deploy to production (Vercel + Render/Railway)
2. Setup LinkedIn URL field (for future LinkedIn API)
3. Create test leads in Sheets
4. Configure reply ingestion (email parser or webhook)

### Long-term (Scalability)
1. Implement rate limiting
2. Add audit logs
3. Setup monitoring/alerts
4. Optimize Gemini prompts based on reply data

---

## Support & Questions

**Documentation:**
- [Supabase Docs](https://supabase.com/docs)
- [Google Generative AI Docs](https://ai.google.dev/docs)
- [Slack API Docs](https://api.slack.com/docs)
- [Make.com Documentation](https://www.make.com/en/help)

**Common Issues:**
- See sections above or search: `[error-message] lead agent supabase`

**Need Help?**
- Check `.env.example` for all required variables
- Review backend logs: `npm run dev` output
- Check browser console: F12 → Console tab
- Verify all external services are active

---

## FAQ

**Q: Can I use this with just the frontend (no backend)?**  
A: Yes! It will work in mock mode for free. All features are functional offline with test data.

**Q: Do I need all external services?**  
A: No. Minimum: Gemini API key only. Nice to have: Supabase (for persistence). Optional: Slack, Make.com, LinkedIn.

**Q: How much will this cost?**  
A: 
- Supabase: Free tier ~$0-50/month
- Gemini: Free tier (50 RPM) → pay-as-you-go
- Slack: Free tier available
- Render: Free tier or $5+/month
- Total: $0-100/month

**Q: Can I use this with LinkedIn directly?**  
A: Not yet - requires LinkedIn API business approval. Workaround: Export LinkedIn Messages/Posts as CSV and import.

**Q: How do I handle replies?**  
Currently manual (record in UI). Future: Email forwarding webhook or Slack thread integration.

---

**Happy lead hunting! 🚀**
