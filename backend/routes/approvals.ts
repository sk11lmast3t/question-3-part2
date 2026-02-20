import express, { Router, Request, Response } from 'express';
import { supabase } from '../db/init';
import { notifySlackApproval } from '../services/slack';
import { logActivity } from '../services/audit';

const router = Router();

// Get pending approvals
router.get('/pending', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('approvals')
      .select(`
        *,
        leads(*),
        lead_scores(*)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json(data);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Approve a draft
router.post('/:approvalId/approve', async (req: Request, res: Response) => {
  try {
    const { approvalId } = req.params;
    const { reviewedBy, notes } = req.body;

    // Update approval
    const { data: approval, error: approvalError } = await supabase
      .from('approvals')
      .update({
        status: 'approved',
        reviewed_by: reviewedBy,
        notes,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', approvalId)
      .select(`
        *,
        leads(*),
        lead_scores(*)
      `)
      .single();

    if (approvalError) throw approvalError;

    // Update lead status
    await supabase.from('leads').update({ status: 'approved' }).eq('id', approval.lead_id);

    // Log activity
    await logActivity(approval.lead_id, 'approved', { reviewedBy, notes });

    res.json({ success: true, approval });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Reject a draft
router.post('/:approvalId/reject', async (req: Request, res: Response) => {
  try {
    const { approvalId } = req.params;
    const { reviewedBy, notes } = req.body;

    // Update approval
    const { data: approval, error: approvalError } = await supabase
      .from('approvals')
      .update({
        status: 'rejected',
        reviewed_by: reviewedBy,
        notes,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', approvalId)
      .select()
      .single();

    if (approvalError) throw approvalError;

    // Update lead status
    await supabase.from('leads').update({ status: 'rejected' }).eq('id', approval.lead_id);

    // Log activity
    await logActivity(approval.lead_id, 'rejected', { reviewedBy, notes });

    res.json({ success: true, approval });
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

// Create approval (after scoring)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { leadId } = req.body;

    const { data: approval, error } = await supabase
      .from('approvals')
      .insert({ lead_id: leadId, status: 'pending' })
      .select(`
        *,
        leads(*),
        lead_scores(*)
      `)
      .single();

    if (error) throw error;

    // Notify via Slack if configured
    if (process.env.SLACK_WEBHOOK_URL) {
      await notifySlackApproval(approval);
    }

    res.status(201).json(approval);
  } catch (error: unknown) {
    const err = error as Error;
    res.status(500).json({ error: err.message });
  }
});

export const approvalsRouter = router;
