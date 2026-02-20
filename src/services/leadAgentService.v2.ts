import integrationJson from '../../integration.json';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

//===== TYPE DEFINITIONS =====
interface PipelineStep {
  id: string;
  type: string;
  provider?: string;
  model?: string;
  config?: {
    source?: string;
    url?: string;
    mapping?: Record<string, string>;
    prompt_template?: string;
    [key: string]: any;
  };
}

const getPipelineStep = (id: string): PipelineStep | undefined => {
  return integrationJson.pipeline.steps.find((s) => s.id === id) as PipelineStep | undefined;
};

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  profileUrl?: string;
  profileSummary: string;
  recentPosts: string[];
  source?: 'csv' | 'rss' | 'sheets' | 'airtable' | 'manual';
  status: 'new' | 'processing' | 'filtered_out' | 'drafted' | 'approved' | 'rejected' | 'sent' | 'replied';
  aiResult?: {
    intentScore: number;
    reason: string;
    contextSignals: string[];
    draft: {
      subject: string;
      body: string;
      tone: 'warm' | 'curious' | 'peer' | 'direct';
    };
  };
  history?: Array<{ ts: number; event: string; meta?: Record<string, unknown> }>;
}

//===== MOCK DATA (for offline/demo mode) =====
const mockLeads: Lead[] = [
  {
    id: 'l1',
    name: 'Alex Rivera',
    title: 'CTO',
    company: 'TechFlow',
    profileSummary: 'Building scalable systems. Interested in AI agents.',
    recentPosts: ['Just tested the new Gemini 1.5 Pro API. The context window is a game changer for RAG apps.', 'Hiring senior engineers!'],
    status: 'new'
  },
  {
    id: 'l2',
    name: 'Jordan Lee',
    title: 'VP of Engineering',
    company: 'DataCorp',
    profileSummary: 'Data infrastructure enthusiast.',
    recentPosts: ['Looking for tools to optimize our CI/CD pipeline.', 'Great weekend hiking.'],
    status: 'new'
  }
];

let leadsCache = [...mockLeads];
let hasLoadedSource = false;

//===== UTILITY FUNCTIONS =====
const pushHistory = (lead: Lead, event: string, meta?: Record<string, unknown>) => {
  const entry = { ts: Date.now(), event, meta };
  return { ...lead, history: [...(lead.history ?? []), entry] } as Lead;
};

// Mock scoring (fallback)
const scoreLead = (lead: Lead) => {
  const text = [lead.profileSummary, ...lead.recentPosts].join(' \n ').toLowerCase();
  const signals = ['ai', 'agents', 'gemini', 'openai', 'llm', 'rag', 'automation', 'workflow', 'n8n', 'pipelines', 'outreach'];
  const hits = signals.filter(s => text.includes(s));
  const intentScore = Math.min(100, Math.round(40 + hits.length * 10 + Math.min(20, lead.recentPosts.length * 4)));
  const reason = hits.length ? `Signals found: ${hits.join(', ')}` : 'Few explicit AI/automation signals detected.';
  return { intentScore, reason, contextSignals: hits.length ? hits : lead.recentPosts.slice(0, 3) };
};

// Mock draft generation (fallback)
const generateDraft = (lead: Lead, highIntent: boolean) => {
  const first = lead.name.split(' ')[0];
  const tone: Lead['aiResult']['draft']['tone'] = highIntent ? 'peer' : 'curious';
  const subject = highIntent ? `Your take on agents at ${lead.company}` : `Quick thought for ${lead.company}`;
  const contextLine = lead.recentPosts[0]
    ? `I saw your note on "${lead.recentPosts[0].substring(0, 40)}..."—made me think we might align.`
    : `Saw a few updates and thought there might be alignment.`;
  const body = [
    `Hi ${first},`,
    '',
    contextLine,
    highIntent
      ? `We help teams pilot agentic workflows (routing, approvals, observability) without adding brittle automation. Think human-in-the-loop over dumb blasts.`
      : `We build lightweight agentic workflows that plug into your current stack (Sheets/Airtable, Slack/Telegram, n8n). Curious if this maps to anything on your roadmap.`,
    '',
    'If helpful, I can share a tiny walkthrough (2-3 mins) and you can tell me if it is noise. No pitch.',
    '',
    '-'
  ].join('\n');
  return { subject, body, tone };
};

//===== API HELPER FUNCTIONS =====
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${API_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}

//===== MAIN SERVICE =====
export const leadAgentService = {
  getLeads: async (filters?: { status?: string; source?: string }): Promise<Lead[]> => {
    if (USE_MOCK) {
      return new Promise(resolve => setTimeout(() => resolve(leadsCache), 300));
    }

    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.source) params.append('source', filters.source);
      
      const query = params.toString() ? `?${params.toString()}` : '';
      return await apiCall(`/leads${query}`);
    } catch (error) {
      console.error('Failed to fetch leads from API, falling back to mock:', error);
      return leadsCache;
    }
  },

  importFromCSV: async (rows: Array<Record<string, string>>): Promise<Lead[]> => {
    if (USE_MOCK) {
      const imported = rows.map((r, idx) => ({
        id: `csv_${Date.now()}_${idx}`,
        name: r['name'] || 'Unknown',
        title: r['title'] || '',
        company: r['company'] || '',
        profileSummary: r['profileSummary'] || '',
        recentPosts: r['recentPosts'] ? r['recentPosts'].split(';').map(s => s.trim()).filter(Boolean) : [],
        source: 'csv' as const,
        status: 'new' as const
      }));
      leadsCache = [...imported, ...leadsCache];
      return imported;
    }

    try {
      const data = await apiCall('/leads/import', {
        method: 'POST',
        body: JSON.stringify({ leads: rows, source: 'csv' })
      });
      leadsCache = [...data.leads, ...leadsCache];
      return data.leads;
    } catch (error) {
      console.error('CSV import failed:', error);
      throw error;
    }
  },

  importFromRSS: async (items: Array<{ title: string; summary?: string; author?: string }>): Promise<Lead[]> => {
    if (USE_MOCK) {
      const imported = items.map((it, idx) => ({
        id: `rss_${Date.now()}_${idx}`,
        name: it.author || 'Unknown',
        title: '',
        company: '',
        profileSummary: it.summary || '',
        recentPosts: [it.title],
        source: 'rss' as const,
        status: 'new' as const
      }));
      leadsCache = [...imported, ...leadsCache];
      return imported;
    }

    try {
      const data = await apiCall('/leads/import', {
        method: 'POST',
        body: JSON.stringify({ leads: items, source: 'rss' })
      });
      leadsCache = [...data.leads, ...leadsCache];
      return data.leads;
    } catch (error) {
      console.error('RSS import failed:', error);
      throw error;
    }
  },

  syncFromSheetLike: async (rows: Array<Record<string, string>>, mapping?: Record<string, string>): Promise<Lead[]> => {
    if (USE_MOCK) {
      const imported = rows.map((r, idx) => ({
        id: `sheet_${Date.now()}_${idx}`,
        name: r['name'] || 'Unknown',
        title: r['title'] || '',
        company: r['company'] || '',
        profileSummary: r['profileSummary'] || '',
        recentPosts: r['recentPosts'] ? r['recentPosts'].split(';').map(s => s.trim()).filter(Boolean) : [],
        source: 'sheets' as const,
        status: 'new' as const
      }));
      leadsCache = [...imported, ...leadsCache];
      return imported;
    }

    try {
      const data = await apiCall('/leads/import', {
        method: 'POST',
        body: JSON.stringify({ leads: rows, source: 'sheets', mapping })
      });
      leadsCache = [...data.leads, ...leadsCache];
      return data.leads;
    } catch (error) {
      console.error('Sheet sync failed:', error);
      throw error;
    }
  },

  syncFromGoogleSheetCSV: async (csvUrl: string, mapping?: Record<string, string>): Promise<Lead[]> => {
    if (USE_MOCK) {
      console.warn('Google Sheets sync not available in mock mode');
      return [];
    }

    try {
      // This should be called server-side via backend
      const data = await apiCall('/leads/import', {
        method: 'POST',
        body: JSON.stringify({ csvUrl, source: 'sheets', mapping })
      });
      leadsCache = [...data.leads, ...leadsCache];
      return data.leads;
    } catch (error) {
      console.error('Google Sheets CSV sync failed:', error);
      throw error;
    }
  },

  syncFromPublicGoogleSheetUrl: async (urlStr: string, mapping?: Record<string, string>): Promise<Lead[]> => {
    if (USE_MOCK) {
      console.warn('Google Sheets sync not available in mock mode');
      return [];
    }

    try {
      const data = await apiCall('/leads/import', {
        method: 'POST',
        body: JSON.stringify({ csvUrl: urlStr, source: 'sheets', mapping })
      });
      leadsCache = [...data.leads, ...leadsCache];
      return data.leads;
    } catch (error) {
      console.error('Public Google Sheets sync failed:', error);
      throw error;
    }
  },

  // Score a lead using Gemini (via backend)
  processLead: async (leadId: string): Promise<Lead> => {
    if (USE_MOCK) {
      const idx = leadsCache.findIndex(l => l.id === leadId);
      if (idx === -1) throw new Error('Lead not found');
      
      let lead = pushHistory({ ...leadsCache[idx], status: 'processing' }, 'processing_started');
      await new Promise(r => setTimeout(r, 600));

      const scored = scoreLead(lead);
      const highIntent = scored.intentScore >= 70;
      const draft = generateDraft(lead, highIntent);

      const next: Lead = pushHistory(
        {
          ...lead,
          status: highIntent ? 'drafted' : 'filtered_out',
          aiResult: { ...scored, draft }
        },
        highIntent ? 'draft_created' : 'filtered_out',
        { score: scored.intentScore }
      );

      leadsCache[idx] = next;
      return next;
    }

    try {
      return await apiCall(`/leads/${leadId}/score`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Lead scoring failed:', error);
      throw error;
    }
  },

  approveDraft: async (leadId: string): Promise<void> => {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 200));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'approved' }, 'approved') : l);
      return;
    }

    try {
      await apiCall(`/approvals/${leadId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ reviewedBy: 'current-user' })
      });
    } catch (error) {
      console.error('Approval failed:', error);
      throw error;
    }
  },

  rejectDraft: async (leadId: string, reason?: string): Promise<void> => {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 200));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'rejected' }, 'rejected', { reason }) : l);
      return;
    }

    try {
      await apiCall(`/approvals/${leadId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reviewedBy: 'current-user', notes: reason })
      });
    } catch (error) {
      console.error('Rejection failed:', error);
      throw error;
    }
  },

  markSent: async (leadId: string): Promise<void> => {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 150));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'sent' }, 'sent') : l);
      return;
    }

    try {
      await apiCall(`/leads/${leadId}/send`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Send failed:', error);
      throw error;
    }
  },

  recordReply: async (leadId: string, replyText: string, positive: boolean, notes?: string): Promise<void> => {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 150));
      leadsCache = leadsCache.map(l => {
        if (l.id !== leadId) return l;
        const updated = pushHistory({ ...l, status: 'replied' }, 'reply', { positive, notes });
        if (updated.aiResult) {
          updated.aiResult.intentScore = Math.max(0, Math.min(100, updated.aiResult.intentScore + (positive ? 3 : -3)));
        }
        return updated;
      });
      return;
    }

    try {
      await apiCall('/replies', {
        method: 'POST',
        body: JSON.stringify({
          leadId,
          replyText,
          sentiment: positive ? 'positive' : 'negative',
          notes
        })
      });
    } catch (error) {
      console.error('Reply recording failed:', error);
      throw error;
    }
  }
};
