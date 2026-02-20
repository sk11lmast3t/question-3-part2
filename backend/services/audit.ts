import { supabase } from '../db/init';

export async function logActivity(
  leadId: string,
  eventType: string,
  metadata?: Record<string, any>
) {
  try {
    await supabase.from('activity_log').insert({
      lead_id: leadId,
      event_type: eventType,
      metadata: metadata || {}
    });
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw - audit logging shouldn't break main flow
  }
}
