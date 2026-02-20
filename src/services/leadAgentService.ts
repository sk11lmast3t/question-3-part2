import integrationJson from '../../integration.json';

// Backend API URL (configure in .env.local)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// Type definitions for the integration configuration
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
    [key: string]: unknown;
  };
}

const getPipelineStep = (id: string): PipelineStep | undefined => {
  return integrationJson.pipeline.steps.find((s) => s.id === id) as PipelineStep | undefined;
};

// API Helper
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
    intentScore: number; // 0-100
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

// Mock initial leads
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

// Simple utility: push event to a lead's history
const pushHistory = (lead: Lead, event: string, meta?: Record<string, unknown>) => {
  const entry = { ts: Date.now(), event, meta };
  return { ...lead, history: [...(lead.history ?? []), entry] } as Lead;
};

// Heuristic AI scoring placeholder. In production, call your LLM in n8n or direct SDK.
const scoreLead = (lead: Lead) => {
  const agentConfig = getPipelineStep('gemini_agent');
  console.log(`[LeadAgent] Scoring via ${agentConfig?.provider || 'mock'}:${agentConfig?.model || 'default'}`);
  const text = [lead.profileSummary, ...lead.recentPosts].join(' \n ').toLowerCase();
  const signals = [
    'ai', 'agents', 'gemini', 'openai', 'llm', 'rag', 'automation', 'workflow', 'n8n', 'pipelines', 'outreach'
  ];
  const hits = signals.filter(s => text.includes(s));
  const intentScore = Math.min(100, Math.round(40 + hits.length * 10 + Math.min(20, lead.recentPosts.length * 4)));
  const reason = hits.length
    ? `Signals found: ${hits.join(', ')}`
    : 'Few explicit AI/automation signals detected.';
  return { intentScore, reason, contextSignals: hits.length ? hits : lead.recentPosts.slice(0, 3) };
};

// Draft generator placeholder
const generateDraft = (lead: Lead, highIntent: boolean) => {
  const agentConfig = getPipelineStep('gemini_agent');
  console.log(`[LeadAgent] Drafting via ${agentConfig?.provider || 'mock'}:${agentConfig?.model || 'default'}`);
  const first = lead.name.split(' ')[0];
  const tone: Lead['aiResult']['draft']['tone'] = highIntent ? 'peer' : 'curious';
  const subject = highIntent ? `Your take on agents at ${lead.company}` : `Quick thought for ${lead.company}`;
  const contextLine = lead.recentPosts[0]
    ? `I saw your note on "${lead.recentPosts[0]}"—made me think we might align.`
    : `Saw a few updates and thought there might be alignment.`;
  const body = [
    `Hi ${first},`,
    '',
    contextLine,
    highIntent
      ? `We help teams pilot agentic workflows (routing, approvals, observability) without adding brittle automation. Think human-in-the-loop over dumb blasts.`
      : `We build lightweight agentic workflows that plug into your current stack (Sheets/Airtable, Slack/Telegram, n8n). Curious if this maps to anything on your roadmap.`,
    '',
    'If helpful, I can share a tiny walkthrough (2–3 mins) and you can tell me if it’s noise. No pitch.',
    '',
    '—'
  ].join('\n');
  return { subject, body, tone };
};

// --- Google Sheets helpers ---
// Minimal CSV parser (handles commas and quotes in a basic way). For complex data, prefer Sheets API.
const parseCSV = (text: string): Array<Record<string, string>> => {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return [];
  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map(s => s.trim());
  };
  const headers = parseLine(lines[0]).map(h => h.replace(/^\ufeff/, '').toLowerCase());
  return lines.slice(1).map(line => {
    const cells = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = (cells[i] ?? '').trim(); });
    return row;
  });
};

const normalizeSheetRowToLead = (r: Record<string, string>, idx: number, mapping?: Record<string, string>): Lead => {
  // Helper to get value based on mapping or fallbacks
  const getVal = (key: string) => {
    if (mapping && mapping[key]) {
      const mappedKey = mapping[key].toLowerCase();
      const foundKey = Object.keys(r).find(k => k.toLowerCase() === mappedKey);
      if (foundKey) return r[foundKey];
    }
    return r[key] || r[key.toLowerCase()] || '';
  };

  const postsRaw = getVal('recentPosts') || r['posts'] || r['recent posts'] || '';
  const posts = postsRaw.includes(';') ? postsRaw.split(';') : postsRaw.split('\n');
  return {
    id: `sheet_${Date.now()}_${idx}`,
    name: getVal('name') || 'Unknown',
    title: getVal('title') || '',
    company: getVal('company') || '',
    profileUrl: getVal('linkedin') || (r['linkedin'] as string) || undefined,
    profileSummary: getVal('profileSummary') || (r['summary'] as string) || '',
    recentPosts: posts.map((s: string) => s.trim()).filter(Boolean),
    source: 'sheets',
    status: 'new'
  } as Lead;
};

// Public: sync from a published Google Sheets CSV URL (File -> Share -> Publish to web -> CSV)
const fetchSheetCSV = async (csvUrl: string): Promise<Array<Record<string, string>>> => {
  const res = await fetch(csvUrl);
  if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status}`);
  const text = await res.text();
  return parseCSV(text);
};

// Public: sync via Google Sheets API (sheet must be readable with provided API key)
// opts: { sheetId: string, range: string, apiKey: string }
const fetchSheetViaApi = async (opts: { sheetId: string; range: string; apiKey: string }): Promise<Array<Record<string, string>>> => {
  const { sheetId, range, apiKey } = opts;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}?key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sheets API error: ${res.status}`);
  const data = await res.json();
  const values: string[][] = data.values || [];
  if (!values.length) return [];
  const headers = values[0].map((h: string) => (h || '').toLowerCase());
  return values.slice(1).map((row: string[]) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = (row[i] ?? '').trim(); });
    return obj;
  });
};

// Try the public gviz JSON endpoint (works if sheet is publicly viewable)
const fetchSheetViaGviz = async (sheetId: string, gid: string): Promise<Array<Record<string, string>>> => {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&gid=${gid}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GViz error: ${res.status}`);
  const text = await res.text();
  const jsonStr = text.replace(/^.*setResponse\(/, '').replace(/\);?\s*$/, '');
  const parsed = JSON.parse(jsonStr);
  const table = parsed.table;
  const headers: string[] = (table.cols || []).map((c: Record<string, unknown>) => String((c['label'] as string) || (c['id'] as string) || '').toLowerCase());
  const rows: Array<Record<string, string>> = (table.rows || []).map((r: Record<string, unknown>) => {
    const obj: Record<string, string> = {};
    ((r['c'] as Array<Record<string, unknown> | null | undefined>) || []).forEach((cell: Record<string, unknown> | null | undefined, i: number) => {
      const v = cell && ((cell['v'] as unknown) ?? (cell['f'] as unknown));
      obj[headers[i] || `col_${i}`] = v == null ? '' : String(v);
    });
    return obj;
  });
  return rows;
};

const extractSheetIdAndGidFromUrl = (urlStr: string): { sheetId: string; gid: string } => {
  const u = new URL(urlStr);
  const pathParts = u.pathname.split('/');
  const idIdx = pathParts.findIndex(p => p === 'd');
  const sheetId = idIdx !== -1 ? pathParts[idIdx + 1] : '';
  const gid = (u.searchParams.get('gid') || '0');
  if (!sheetId) throw new Error('Unable to parse sheetId from URL');
  return { sheetId, gid };
};

export const leadAgentService = {
  getLeads: async (): Promise<Lead[]> => {
    // Auto-load from integration.json config on first fetch
    if (!hasLoadedSource) {
      const sourceStep = getPipelineStep('ingest_leads');
      if (sourceStep?.config?.source === 'google_sheets' && sourceStep.config.url) {
        console.log('[LeadAgent] Auto-syncing from Google Sheet...');
        await leadAgentService.syncFromPublicGoogleSheetUrl(
          sourceStep.config.url,
          sourceStep.config.mapping
        ).catch(e => console.warn('[LeadAgent] Sync failed:', e));
      }
      hasLoadedSource = true;
    }
    await new Promise(resolve => setTimeout(resolve, 200));
    return leadsCache;
  },

  importFromCSV: async (rows: Array<Record<string, string>>): Promise<Lead[]> => {
    // Expecting columns: name,title,company,profileSummary,recentPosts (semicolon separated)
    const imported = rows.map((r, idx) => ({
      id: `csv_${Date.now()}_${idx}`,
      name: r['name'] || 'Unknown',
      title: r['title'] || '',
      company: r['company'] || '',
      profileSummary: r['profileSummary'] || '',
      recentPosts: r['recentPosts'] ? r['recentPosts'].split(';').map(s => s.trim()).filter(Boolean) : [],
      source: 'csv',
      status: 'new'
    } satisfies Lead));
    leadsCache = [...imported, ...leadsCache];
    return imported;
  },

  importFromRSS: async (items: Array<{ title: string; summary?: string; author?: string }>): Promise<Lead[]> => {
    // Convert RSS items into pseudo leads (best-effort)
    const imported = items.map((it, idx) => ({
      id: `rss_${Date.now()}_${idx}`,
      name: it.author || 'Unknown',
      title: '',
      company: '',
      profileSummary: it.summary || '',
      recentPosts: [it.title],
      source: 'rss',
      status: 'new'
    } satisfies Lead));
    leadsCache = [...imported, ...leadsCache];
    return imported;
  },

  syncFromSheetLike: async (rows: Array<Record<string, string>>, mapping?: Record<string, string>): Promise<Lead[]> => {
    // Generic mapping for sheet-like rows
    const imported = rows.map((r, idx) => normalizeSheetRowToLead(
      // Normalize camelCase to lowercase keys to match normalizeSheetRowToLead expectations
      Object.keys(r).reduce((acc: Record<string, string>, k: string) => { acc[k.toLowerCase()] = String((r as Record<string, unknown>)[k] ?? ''); return acc; }, {} as Record<string, string>),
      idx,
      mapping
    ));
    leadsCache = [...imported, ...leadsCache];
    return imported;
  },

  // Sync via a published Google Sheets CSV URL
  syncFromGoogleSheetCSV: async (csvUrl: string, mapping?: Record<string, string>): Promise<Lead[]> => {
    const rows = await fetchSheetCSV(csvUrl);
    const imported = rows.map((r, idx) => normalizeSheetRowToLead(r, idx, mapping));
    leadsCache = [...imported, ...leadsCache];
    return imported;
  },

  // Sync via Google Sheets API (API key and public-readable sheet)
  syncFromGoogleSheetsAPI: async (opts: { sheetId: string; range: string; apiKey: string }, mapping?: Record<string, string>): Promise<Lead[]> => {
    const rows = await fetchSheetViaApi(opts);
    const imported = rows.map((r, idx) => normalizeSheetRowToLead(r, idx, mapping));
    leadsCache = [...imported, ...leadsCache];
    return imported;
  },

  // Sync directly from a public Google Sheets URL (auto-detect sheetId/gid). No API key needed if sheet is public.
  syncFromPublicGoogleSheetUrl: async (urlStr: string, mapping?: Record<string, string>): Promise<Lead[]> => {
    const { sheetId, gid } = extractSheetIdAndGidFromUrl(urlStr);
    // Try GViz first (JSON), then fallback to CSV export
    try {
      const rows = await fetchSheetViaGviz(sheetId, gid);
      const imported = rows.map((r, idx) => normalizeSheetRowToLead(
        Object.keys(r).reduce((acc: Record<string, string>, k: string) => { acc[k.toLowerCase()] = String((r as Record<string, unknown>)[k] ?? ''); return acc; }, {} as Record<string, string>),
        idx,
        mapping
      ));
      leadsCache = [...imported, ...leadsCache];
      return imported;
    } catch (e) {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&id=${sheetId}&gid=${gid}`;
      const rows = await fetchSheetCSV(csvUrl);
      const imported = rows.map((r, idx) => normalizeSheetRowToLead(r, idx, mapping));
      leadsCache = [...imported, ...leadsCache];
      return imported;
    }
  },

  // Single-step: score + generate draft. Non-salesy, personalized.
  processLead: async (leadId: string): Promise<Lead> => {
    if (USE_MOCK) {
      const idx = leadsCache.findIndex(l => l.id === leadId);
      if (idx === -1) throw new Error('Lead not found');
      const lead = pushHistory({ ...leadsCache[idx], status: 'processing' }, 'processing_started');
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
      return await apiCall(`/leads/${leadId}/score`, { method: 'POST' });
    } catch (error) {
      console.error('Lead scoring failed, falling back to mock:', error);
      const idx = leadsCache.findIndex(l => l.id === leadId);
      if (idx === -1) throw error;
      const lead = pushHistory({ ...leadsCache[idx], status: 'processing' }, 'processing_started');
      await new Promise(r => setTimeout(r, 600));
      const scored = scoreLead(lead);
      const highIntent = scored.intentScore >= 70;
      const draft = generateDraft(lead, highIntent);
      const next: Lead = pushHistory(
        { ...lead, status: highIntent ? 'drafted' : 'filtered_out', aiResult: { ...scored, draft } },
        highIntent ? 'draft_created' : 'filtered_out',
        { score: scored.intentScore }
      );
      leadsCache[idx] = next;
      return next;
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
      console.error('Approval failed, using mock:', error);
      await new Promise(resolve => setTimeout(resolve, 200));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'approved' }, 'approved') : l);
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
      console.error('Rejection failed, using mock:', error);
      await new Promise(resolve => setTimeout(resolve, 200));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'rejected' }, 'rejected', { reason }) : l);
    }
  },

  markSent: async (leadId: string): Promise<void> => {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 150));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'sent' }, 'sent') : l);
      return;
    }

    try {
      await apiCall(`/leads/${leadId}/send`, { method: 'POST' });
    } catch (error) {
      console.error('Send failed, using mock:', error);
      await new Promise(resolve => setTimeout(resolve, 150));
      leadsCache = leadsCache.map(l => l.id === leadId ? pushHistory({ ...l, status: 'sent' }, 'sent') : l);
    }
  },

  recordReply: async (leadId: string, positive: boolean, notes?: string): Promise<void> => {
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
        body: JSON.stringify({ leadId, positive, notes })
      });
    } catch (error) {
      console.error('Reply recording failed, using mock:', error);
      await new Promise(resolve => setTimeout(resolve, 150));
      leadsCache = leadsCache.map(l => {
        if (l.id !== leadId) return l;
        const updated = pushHistory({ ...l, status: 'replied' }, 'reply', { positive, notes });
        if (updated.aiResult) {
          updated.aiResult.intentScore = Math.max(0, Math.min(100, updated.aiResult.intentScore + (positive ? 3 : -3)));
        }
        return updated;
      });
    }
  }
};