# Lead Agent - Quick Setup Checklist

Complete this checklist to go from zero to fully operational Lead Agent pipeline.

---

## 🚀 Phase 1: Essential Setup (2 hours)

### Database
- [ ] Sign up at [supabase.com](https://supabase.com)
- [ ] Create new project
- [ ] Note: `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- [ ] Go to SQL Editor → New Query
- [ ] Copy & paste [backend/db/schema.sql](backend/db/schema.sql)
- [ ] Click Run
- [ ] Verify tables in "Tables" tab:
  - [ ] leads
  - [ ] lead_scores
  - [ ] approvals
  - [ ] messages_sent
  - [ ] replies
  - [ ] activity_log

### AI API (Gemini)
- [ ] Go to [aistudio.google.com](https://aistudio.google.com)
- [ ] Get API Key
- [ ] Test key works:
  ```bash
  curl -X GET "https://generativelanguage.googleapis.com/v1/models?key=YOUR_KEY"
  ```
- [ ] Note: `GEMINI_API_KEY`

### Environment Variables
- [ ] Frontend: Create `.env.local` in project root
  ```
  VITE_API_URL=http://localhost:3001/api
  VITE_USE_MOCK=false
  ```
- [ ] Backend: Create `.env` in `backend/` folder
  ```
  SUPABASE_URL=<from supabase>
  SUPABASE_ANON_KEY=<from supabase>
  GEMINI_API_KEY=<from google>
  PORT=3001
  NODE_ENV=development
  ```

### Installation
- [ ] Terminal 1: Frontend
  ```bash
  npm install
  npm run dev
  # Should open http://localhost:5173
  ```
- [ ] Terminal 2: Backend
  ```bash
  cd backend
  npm install
  npm run dev
  # Should show: 🚀 Lead Agent Server running on http://localhost:3001
  ```

### Test
- [ ] Frontend loads at http://localhost:5173
- [ ] Backend health check:
  ```bash
  curl http://localhost:3001/health
  ```
  Should return: `{"status":"ok","timestamp":"..."}`
- [ ] Can see mock leads on `/lead-agent` page
- [ ] Click "Analyze & Draft" - should score a lead
- [ ] Check backend console for Gemini API calls

---

## 🔔 Phase 2: Slack Notifications (Optional, 15 min)

### Create Slack App
- [ ] Go to [api.slack.com/apps](https://api.slack.com/apps)
- [ ] "Create New App" → "From scratch"
- [ ] Name: `Lead Agent`
- [ ] Select workspace

### Enable Incoming Webhooks
- [ ] Click "Incoming Webhooks"
- [ ] Toggle ON
- [ ] "Add New Webhook to Workspace"
- [ ] Select channel (or create #lead-approvals)
- [ ] Copy webhook URL → Save as `SLACK_WEBHOOK_URL`

### Update Backend .env
- [ ] Add to `backend/.env`:
  ```
  SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
  ```
- [ ] Restart backend: `npm run dev`

### Test
- [ ] In frontend, score a lead
- [ ] Check Slack - should see approval message
- [ ] (Optional) Click Approve/Reject in Slack

---

## 📊 Phase 3: Lead Source (Pick ONE, 20 min)

### Option A: Google Sheets (Recommended)
- [ ] Create Google Sheet with columns:
  ```
  Name | Title | Company | ProfileSummary | RecentPosts
  ```
- [ ] Add 5 test rows
- [ ] Share publicly (Share → Anyone with link)
- [ ] Get shareable link
- [ ] In backend `.env`:
  ```
  SHEET_URL=https://docs.google.com/spreadsheets/d/[ID]/edit#gid=0
  ```
- [ ] Frontend: Can import manually via UI

### Option B: Make.com (Advanced, 30 min)
- [ ] Sign up at [make.com](https://make.com)
- [ ] Create new scenario
- [ ] Add "Google Sheets" → "Watch Rows" module
- [ ] Authenticate & select your sheet
- [ ] Add "HTTP" → "Make a request" module
- [ ] POST to: `http://localhost:3001/api/leads/import`
- [ ] Body:
  ```json
  {
    "leads": [{"name":"","title":"","company":"","profileSummary":"","recentPosts":""}],
    "source": "make"
  }
  ```
- [ ] Test & Activate

### Option C: CSV Upload
- [ ] Create CSV file: `leads.csv`
  ```csv
  name,title,company,profileSummary,recentPosts
  Alex Rivera,CTO,TechFlow,Tech builder,post1;post2
  ```
- [ ] Use frontend UI or API to import

---

## 🌐 Phase 4: Deploy to Production (1 hour)

### Deploy Frontend (Vercel)
- [ ] Push code to GitHub
- [ ] Go to [vercel.com](https://vercel.com)
- [ ] Import project
- [ ] Add Environment: `VITE_API_URL=https://your-backend.onrender.com/api`
- [ ] Deploy

### Deploy Backend (Render)
- [ ] Push code to GitHub
- [ ] Go to [render.com](https://render.com)
- [ ] "New Web Service"
- [ ] Select your repo
- [ ] Settings:
  - Build: `cd backend && npm install`
  - Start: `node dist/server.js`
- [ ] Add all `.env` variables
- [ ] Deploy
- [ ] Copy backend URL

### Update Frontend
- [ ] Update `.env.production`:
  ```
  VITE_API_URL=https://your-backend.onrender.com/api
  ```
- [ ] Redeploy on Vercel

### Test Production
- [ ] Open your Vercel URL
- [ ] Score a lead
- [ ] Check that it uses your production backend

---

## 🔗 Phase 5: LinkedIn Integration (Hard, 2-3 hours)

> ⚠️ This requires LinkedIn approval and business account

- [ ] Apply for [LinkedIn API access](https://business.linkedin.com/marketing-solutions/linkedin-pages/linkedin-apis-for-marketers)
- [ ] Wait for approval (1-7 days)
- [ ] Once approved, create app in developer portal
- [ ] Get: Client ID, Client Secret
- [ ] In backend `.env`:
  ```
  LINKEDIN_CLIENT_ID=...
  LINKEDIN_CLIENT_SECRET=...
  LINKEDIN_ACCESS_TOKEN=...
  ```
- [ ] Implement sending via LinkedIn API (not yet coded - guidance below)

---

## ✅ Verification Checklist

Test these to confirm everything works:

### Frontend
- [ ] http://localhost:5173 loads
- [ ] Can see mock leads
- [ ] Click "Analyze & Draft"
- [ ] See score pop-up with draft message
- [ ] Can click "Approve" and status changes
- [ ] Can click "Reject"

### Backend
- [ ] `curl http://localhost:3001/health` returns status
- [ ] `curl http://localhost:3001/api/leads` returns leads list
- [ ] Backend logs show Gemini API calls

### Database
- [ ] Supabase dashboard shows data in tables
- [ ] Query works: `SELECT * FROM leads;`

### API Integration
- [ ] Import via CSV → data appears in Supabase
- [ ] Score → data in lead_scores table
- [ ] Approve → data in approvals & leads (status='approved')

### Slack (if configured)
- [ ] Score a lead → Slack message appears in #lead-approvals
- [ ] Have Approve/Reject buttons
- [ ] Click buttons → backend logs show action

---

## 🚨 Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend won't start | Port 3001 in use → `lsof -i :3001` + `kill` |
| "Cannot find module" | Run `npm install` in backend folder |
| Gemini API errors | Check API key in `.env` & enable "Generative Language API" |
| Supabase connection failed | Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY` |
| CORS error in browser | Already configured - check backend is running |
| Slack webhook not working | Test with `curl -X POST <URL> -d '{"text":"test"}'` |
| No data in Supabase | Check backend logs for import errors |

---

## 📚 Useful Links

- [Full Setup Guide](SETUP_GUIDE.md)
- [Backend API Docs](backend/README.md) (create if needed)
- [Supabase Docs](https://supabase.com/docs)
- [Gemini API Docs](https://ai.google.dev/tutorials/python_quickstart)
- [Slack API Docs](https://api.slack.com)

---

## 🎯 Next After Setup

1. **Create real leads** in Supabase or import from CSV
2. **Test scoring** - verify Gemini returns correct scores
3. **Setup reply tracking** - create webhook for replies
4. **Monitor production** - log into Supabase dashboard regularly
5. **Iterate prompts** - adjust Gemini prompt based on results

---

## 💡 Tips

- **Start with mock data** - Test UI without external services
- **Use free tiers** - Supabase (free), Gemini (50 RPM free), Slack (free)
- **Test locally first** - Deploy only after local testing passes
- **Monitor costs** - Set spending alerts on Gemini & Supabase
- **Keep .env secret** - Never commit `.env` file to Git!

---

**Status Check:**
- [ ] Phase 1 complete → You have a working MVP
- [ ] Phase 2 complete → You get Slack notifications
- [ ] Phase 3 complete → You can ingest leads
- [ ] Phase 4 complete → You're live in production
- [ ] Phase 5 complete → You can send directly to LinkedIn

**Questions?** Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions.
