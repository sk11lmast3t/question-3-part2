import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface ScoringResult {
  intentScore: number;
  reason: string;
  contextSignals: string[];
  draft: {
    subject: string;
    body: string;
    tone: 'warm' | 'curious' | 'peer' | 'direct';
  };
}

interface ReplyAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative' | 'not_interested';
  isQualified: boolean;
  notes: string;
}

export async function scoreLeadWithGemini(lead: Record<string, unknown>): Promise<ScoringResult> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const prompt = `You are a lead qualification and outreach assistant.
Given a lead profile and recent posts, return ONLY valid JSON (no markdown, no backticks) with these exact fields:
{
  "intentScore": 0-100,
  "reason": "string explanation",
  "contextSignals": ["string", "string"],
  "draft": {
    "subject": "email subject line",
    "body": "message body - must be non-salesy and personalized",
    "tone": "one of: warm, curious, peer, direct"
  }
}

Rules:
- intent_score: 0-100. Prefer high intent leads actively discussing AI, automation, workflows, outreach, personalization, or qualification.
- reason: explain why they got this score
- contextSignals: extract 2-4 key signals from their posts/profile
- draft.body: must be short (5-6 lines), non-salesy, reference something specific from their profile, end with "no pitch" or similar
- draft.tone: choose based on their apparent seniority and engagement

Lead Data:
Name: ${lead.name}
Title: ${lead.title || 'Not specified'}
Company: ${lead.company || 'Not specified'}
Profile Summary: ${lead.profile_summary || ''}
Recent Posts: ${(lead.recent_posts || []).join(' | ')}

Return ONLY the JSON object, no other text.`;

    const result = await model.generateContent(prompt);
    const content = result.response.candidates?.[0]?.content?.parts[0];
    
    if (!content || content.type !== 'text') {
      throw new Error('Invalid response from Gemini');
    }

    // Parse JSON (handle potential markdown wrapping)
    let jsonStr = content.text.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(jsonStr);

    return {
      intentScore: Math.max(0, Math.min(100, parsed.intentScore || 0)),
      reason: parsed.reason || 'No reason provided',
      contextSignals: Array.isArray(parsed.contextSignals) ? parsed.contextSignals : [],
      draft: {
        subject: parsed.draft?.subject || 'Connection',
        body: parsed.draft?.body || 'Hi there',
        tone: (['warm', 'curious', 'peer', 'direct'].includes(parsed.draft?.tone) 
          ? parsed.draft.tone 
          : 'curious') as 'warm' | 'curious' | 'peer' | 'direct'
      }
    };
  } catch (error) {
    console.error('Gemini scoring error:', error);
    throw error;
  }
}

export async function analyzeReplyWithGemini(replyText: string): Promise<ReplyAnalysis> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const prompt = `Analyze this reply to a LinkedIn outreach message.
Return ONLY valid JSON (no markdown) with exactly these fields:
{
  "sentiment": "positive" | "neutral" | "negative" | "not_interested",
  "isQualified": true/false (did they show genuine interest or move conversation forward?),
  "notes": "brief summary"
}

Reply text:
"${replyText}"

Guidelines:
- sentiment: positive = enthusiastic/interested, neutral = acknowledged/mild, negative = rude/dismissive, not_interested = polite no
- isQualified: true only if they explicitly show interest, ask questions, or suggest next steps
- notes: 1-2 sentence summary

Return ONLY the JSON object.`;

    const result = await model.generateContent(prompt);
    const content = result.response.candidates?.[0]?.content?.parts[0];
    
    if (!content || content.type !== 'text') {
      throw new Error('Invalid response from Gemini');
    }

    let jsonStr = content.text.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(jsonStr);

    return {
      sentiment: (['positive', 'neutral', 'negative', 'not_interested'].includes(parsed.sentiment) 
        ? parsed.sentiment 
        : 'neutral') as 'positive' | 'neutral' | 'negative' | 'not_interested',
      isQualified: Boolean(parsed.isQualified),
      notes: parsed.notes || ''
    };
  } catch (error) {
    console.error('Gemini reply analysis error:', error);
    throw error;
  }
}
