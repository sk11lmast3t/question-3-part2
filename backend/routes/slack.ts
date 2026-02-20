import express, { Router, Request, Response } from 'express';
import { supabase } from '../db/init';

const router = Router();

// Slack interaction handler (approve/reject via button clicks)
router.post('/interactions', async (req: Request, res: Response) => {
  try {
    const { payload } = req.body;
    
    if (!payload) {
      return res.status(400).json({ error: 'Missing payload' });
    }

    const parsedPayload = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const { type, actions, trigger_id, user } = parsedPayload;

    if (type === 'block_actions') {
      const action = actions[0];
      const { value, action_id } = action;

      // Parse approval ID and action from value
      const [approvalId, approvalAction] = value.split('_');

      if (approvalAction === 'approve') {
        // Update approval in database
        await supabase
          .from('approvals')
          .update({
            status: 'approved',
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString()
          })
          .eq('id', approvalId);

        // Get lead info for log
        const { data: approval } = await supabase
          .from('approvals')
          .select('lead_id')
          .eq('id', approvalId)
          .single();

        await supabase.from('leads').update({ status: 'approved' }).eq('id', approval?.lead_id);

      } else if (approvalAction === 'reject') {
        // Update approval
        await supabase
          .from('approvals')
          .update({
            status: 'rejected',
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString()
          })
          .eq('id', approvalId);

        const { data: approval } = await supabase
          .from('approvals')
          .select('lead_id')
          .eq('id', approvalId)
          .single();

        await supabase.from('leads').update({ status: 'rejected' }).eq('id', approval?.lead_id);
      }

      // Acknowledge to Slack
      res.status(200).send(); // Slack expects empty 200 response
    } else if (type === 'url_verification') {
      // Slack verification challenge
      res.json({ challenge: parsedPayload.challenge });
    } else {
      res.status(200).send();
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Slack interaction error:', err);
    res.status(500).json({ error: err.message });
  }
});

export const slackRouter = router;
