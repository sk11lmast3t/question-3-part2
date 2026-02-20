import express, { Router, Request, Response } from 'express';
import { supabase } from '../db/init';
import { analyzeReplyWithGemini } from '../services/gemini';
import { logActivity } from '../services/audit';

const router = Router();

// Record a reply (from manual entry or webhook)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { messageId, leadId, replyText, source = 'manual' } = req.body;

    if (!messageId || !replyText) {
      return res.status(400).json({ error: 'Missing messageId or replyText' });
    }

    // Analyze sentiment & qualification using Gemini
    const analysis = await analyzeReplyWithGemini(replyText);

    // Save reply
    const { data: reply, error } = await supabase
      .from('replies')
      .insert({
        message_id: messageId,
        lead_id: leadId,
        reply_text: replyText,
        sentiment: analysis.sentiment,
        is_qualified: analysis.isQualified,
        notes: analysis.notes,
        received_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    // Update lead status
    await supabase.from('leads').update({ status: 'replied' }).eq('id', leadId);

    // Log activity
    await logActivity(leadId, 'replied', {
      sentiment: analysis.sentiment,
      qualified: analysis.isQualified,
      source
    });

    // Adjust scoring based on reply (feedback loop)
    if (analysis.isQualified) {
      await supabase.rpc('adjust_lead_score', { 
        lead_id: leadId, 
        adjustment: 5 
      }).catch(() => {
        // If RPC doesn't exist, just skip
        console.warn('Could not adjust score via RPC');
      });
    } else if (analysis.sentiment === 'negative') {
      await supabase.rpc('adjust_lead_score', { 
        lead_id: leadId, 
        adjustment: -5 
      }).catch(() => {
        console.warn('Could not adjust score via RPC');
      });
    }

    res.status(201).json({ reply, analysis });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Reply error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get replies for a lead
router.get('/lead/:leadId', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('replies')
      .select('*')
      .eq('lead_id', req.params.leadId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Webhook for automated reply ingestion (e.g., from email/LinkedIn)
router.post('/webhook/ingest', async (req: Request, res: Response) => {
  try {
    const { leadId, replyText, platform = 'webhook' } = req.body;

    // Verify webhook signature (implement based on your source)
    const analysis = await analyzeReplyWithGemini(replyText);

    const { data: reply, error } = await supabase
      .from('replies')
      .insert({
        lead_id: leadId,
        reply_text: replyText,
        sentiment: analysis.sentiment,
        is_qualified: analysis.isQualified,
        notes: `${platform}: ${analysis.notes}`,
        received_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    await logActivity(leadId, 'reply_ingested', { 
      platform, 
      sentiment: analysis.sentiment 
    });

    res.status(201unknown) {
    const err = error as Error;
    res.status(500).json({ error: er
    res.status(500).json({ error: error.message });
  }
});

export const repliesRouter = router;
