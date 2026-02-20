import express, { Router, Request, Response } from 'express';
import { supabase } from '../db/init';
import { scoreLeadWithGemini } from '../services/gemini';
import { logActivity } from '../services/audit';

const router = Router();

// Get all leads with filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, source, limit = 50, offset = 0 } = req.query;
    
    let query = supabase.from('leads').select(`
      *,
      lead_scores(*),
      approvals(*)
    `);
    
    if (status) query = query.eq('status', status);
    if (source) query = query.eq('source', source);
    
    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);
    
    if (error) throw error;
    res.json(data);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Get single lead
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('leads')
      .select(`
        *,
        lead_scores(*),
        approvals(*),
        messages_sent(*)
      `)
      .eq('id', req.params.id)
      .single();
    
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Lead not found' });
    
    res.json(data);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Create/import leads (from CSV, Sheets, etc)
router.post('/import', async (req: Request, res: Response) => {
  try {
    const { leads, source = 'manual' } = req.body;
    
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: 'Invalid leads array' });
    }

    const { data, error } = await supabase
      .from('leads')
      .insert(
        leads.map(lead => ({
          name: lead.name,
          title: lead.title || null,
          company: lead.company || null,
          email: lead.email || null,
          linkedin_url: lead.linkedinUrl || null,
          profile_summary: lead.profileSummary || '',
          recent_posts: lead.recentPosts || [],
          source,
          status: 'new'
        }))
      )
      .select();
    
    if (error) throw error;

    // Log activity
    for (const lead of data) {
      await logActivity(lead.id, 'imported', { source, count: leads.length });
    }

    res.status(201).json({ imported: data.length, leads: data });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Score a lead using Gemini API
router.post('/:id/score', async (req: Request, res: Response) => {
  try {
    const leadId = req.params.id;
    
    // Get lead data
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single();
    
    if (leadError || !lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Update status
    await supabase.from('leads').update({ status: 'processing' }).eq('id', leadId);

    // Call Gemini API
    const score = await scoreLeadWithGemini(lead);

    // Save score
    const { data: scoreData, error: scoreError } = await supabase
      .from('lead_scores')
      .upsert({
        lead_id: leadId,
        intent_score: score.intentScore,
        reason: score.reason,
        context_signals: score.contextSignals,
        draft_subject: score.draft.subject,
        draft_body: score.draft.body,
        draft_tone: score.draft.tone,
        model_used: 'gemini-1.5-pro'
      }, { onConflict: 'lead_id' })
      .select()
      .single();

    if (scoreError) throw scoreError;

    // Update lead status
    const newStatus = score.intentScore >= 70 ? 'drafted' : 'filtered_out';
    await supabase.from('leads').update({ status: newStatus }).eq('id', leadId);

    // Log activity
    await logActivity(leadId, 'scored', {
      intentScore: score.intentScore,
      status: newStatus
    });

    res.json(scoreunknown) {
    const err = error as Error;
    console.error('Scoring error:', err);
    res.status(500).json({ error: error);
    res.status(500).json({ error: error.message });
  }
});

export const leadsRouter = router;
