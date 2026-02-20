-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  company VARCHAR(255),
  email VARCHAR(255),
  linkedin_url VARCHAR(500),
  profile_summary TEXT,
  recent_posts TEXT[], -- PostgreSQL array
  source VARCHAR(50), -- 'csv', 'rss', 'sheets', 'manual'
  status VARCHAR(50) DEFAULT 'new', -- 'new', 'processing', 'filtered_out', 'drafted', 'approved', 'rejected', 'sent', 'replied'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- AI Scoring & Drafts
CREATE TABLE IF NOT EXISTS lead_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL UNIQUE,
  intent_score INTEGER CHECK (intent_score >= 0 AND intent_score <= 100),
  reason TEXT,
  context_signals TEXT[],
  draft_subject VARCHAR(500),
  draft_body TEXT,
  draft_tone VARCHAR(50), -- 'warm', 'curious', 'peer', 'direct'
  model_used VARCHAR(100), -- 'gemini-1.5-pro', etc
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

-- Approvals (human review gate)
CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  reviewed_by UUID,
  notes TEXT,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Message implementations (track what was actually sent)
CREATE TABLE IF NOT EXISTS messages_sent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL,
  approval_id UUID,
  platform VARCHAR(50), -- 'linkedin_dm', 'email', 'telegram', etc
  subject VARCHAR(500),
  body TEXT,
  sent_at TIMESTAMP DEFAULT NOW(),
  metadata JSONB, -- platform-specific data
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (approval_id) REFERENCES approvals(id) ON DELETE SET NULL
);

-- Reply tracking (for improvement feedback loop)
CREATE TABLE IF NOT EXISTS replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL,
  lead_id UUID NOT NULL,
  reply_text TEXT,
  sentiment VARCHAR(50), -- 'positive', 'neutral', 'negative', 'not_interested'
  is_qualified BOOLEAN, -- did they move to next stage?
  notes TEXT,
  received_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (message_id) REFERENCES messages_sent(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

-- Activity history (optional audit log)
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL,
  event_type VARCHAR(100), -- 'scored', 'approved', 'rejected', 'sent', 'replied'
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by UUID,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

-- Users (for approvals & audit)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  slack_user_id VARCHAR(255),
  role VARCHAR(50) DEFAULT 'reviewer', -- 'admin', 'reviewer', 'viewer'
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_scores_lead_id ON lead_scores(lead_id);
CREATE INDEX idx_messages_lead_id ON messages_sent(lead_id);
CREATE INDEX idx_replies_lead_id ON replies(lead_id);
CREATE INDEX idx_activity_lead_id ON activity_log(lead_id);
