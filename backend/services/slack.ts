import axios from 'axios';

const SLACK_WEBHOOK = process.env.SLACK_WEBHOOK_URL;

interface ApprovalNotification {
  id: string;
  lead_id: string;
  leads: {
    name: string;
    title: string;
    company: string;
  };
  lead_scores: {
    intent_score: number;
    reason: string;
    draft_subject: string;
    draft_body: string;
  };
}

export async function notifySlackApproval(approval: ApprovalNotification) {
  if (!SLACK_WEBHOOK) {
    console.warn('SLACK_WEBHOOK_URL not configured');
    return;
  }

  try {
    const lead = approval.leads;
    const score = approval.lead_scores;

    const message = {
      text: `🤖 New Lead Ready for Approval: ${lead.name}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `✨ Approval Needed: ${lead.name}`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Name:*\n${lead.name}`
            },
            {
              type: 'mrkdwn',
              text: `*Title:*\n${lead.title}`
            },
            {
              type: 'mrkdwn',
              text: `*Company:*\n${lead.company}`
            },
            {
              type: 'mrkdwn',
              text: `*Intent Score:*\n${score.intent_score}/100`
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Score Reason:*\n${score.reason}`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Draft Subject:*\n_${score.draft_subject}_`
          }
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Draft Message:*\n\`\`\`${score.draft_body}\`\`\``
          }
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '✅ Approve'
              },
              value: `${approval.id}_approve`,
              action_id: 'approval_approve',
              style: 'primary'
            },
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: '❌ Reject'
              },
              value: `${approval.id}_reject`,
              action_id: 'approval_reject',
              style: 'danger'
            }
          ]
        }
      ]
    };

    await axios.post(SLACK_WEBHOOK, message);
    console.log(`📧 Slack notification sent for lead: ${lead.name}`);
  } catch (error) {
    console.error('Error sending Slack notification:', error);
    throw error;
  }
}

export async function notifySlackReply(leadName: string, sentiment: string, notes: string) {
  if (!SLACK_WEBHOOK) return;

  try {
    const sentimentEmoji = {
      positive: '👍',
      neutral: '👌',
      negative: '👎',
      not_interested: '🚫'
    }[sentiment] || '❓';

    const message = {
      text: `${sentimentEmoji} Reply received from ${leadName}`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `${sentimentEmoji} *Reply from ${leadName}*\nSentiment: *${sentiment}*\n${notes}`
          }
        }
      ]
    };

    await axios.post(SLACK_WEBHOOK, message);
  } catch (error) {
    console.error('Error sending Slack reply notification:', error);
  }
}
