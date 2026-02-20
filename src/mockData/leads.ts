export interface Lead {
  id: string;
  fullName: string;
  title: string;
  company: string;
  industry: string;
  location: string;
  profileSummary: string;
  recentPosts: string[];
  intentSignals: string[];
}

export interface LeadMessageDraft {
  id: string;
  leadId: string;
  subject: string;
  body: string;
  createdAt: string;
  status: "pending_approval" | "approved" | "rejected" | "sent";
  score: number;
  scoreReason: string;
  extractedContext: string[];
}

export interface LeadReply {
  id: string;
  leadId: string;
  draftId: string;
  replyText: string;
  sentiment: "positive" | "neutral" | "negative";
  createdAt: string;
}

export const mockLeads: Lead[] = [
  {
    id: "lead-1",
    fullName: "Alex Morgan",
    title: "Head of RevOps",
    company: "NorthBridge SaaS",
    industry: "B2B SaaS",
    location: "Austin, TX",
    profileSummary:
      "Building scalable GTM systems. Focused on pipeline quality, automation, and sales productivity.",
    recentPosts: [
      "We are reviewing our outbound process and looking for ways to reduce low-quality leads.",
      "Anyone has recommendations for better qualification before SDR handoff?",
    ],
    intentSignals: ["outbound", "qualification", "pipeline quality"],
  },
  {
    id: "lead-2",
    fullName: "Priya Desai",
    title: "Founder",
    company: "FinPilot",
    industry: "Fintech",
    location: "New York, NY",
    profileSummary:
      "Early-stage founder. Hiring first sales team and experimenting with channels that can scale.",
    recentPosts: [
      "First AE joined this month. I need repeatable lead gen without sounding spammy.",
      "Testing workflows to keep founder-led outreach personal.",
    ],
    intentSignals: ["hiring sales", "lead gen", "personalized outreach"],
  },
  {
    id: "lead-3",
    fullName: "Jordan Lee",
    title: "VP Marketing",
    company: "RetailGrid",
    industry: "Retail Tech",
    location: "Seattle, WA",
    profileSummary:
      "Demand generation leader. Working on content distribution, webinars, and partner programs.",
    recentPosts: [
      "Looking for webinar tools that improve attendance rates.",
      "Our Q2 focus is better attribution, not adding new outbound vendors.",
    ],
    intentSignals: ["webinars", "attribution"],
  },
];
