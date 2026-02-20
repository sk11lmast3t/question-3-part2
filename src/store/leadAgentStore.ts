import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockLeads, type Lead, type LeadMessageDraft, type LeadReply } from "@/mockData/leads";
import { leadAgentService, type ScoredLead } from "@/services/leadAgentService";

interface LeadAgentState {
  leads: Lead[];
  scoredLeads: ScoredLead[];
  highIntentThreshold: number;
  drafts: LeadMessageDraft[];
  sentDraftIds: string[];
  replies: LeadReply[];
  performanceBias: number;

  scoreAllLeads: () => void;
  setHighIntentThreshold: (value: number) => void;
  generateDraftForLead: (leadId: string) => void;
  approveDraft: (draftId: string) => void;
  rejectDraft: (draftId: string) => void;
  markDraftSent: (draftId: string) => void;
  addReply: (leadId: string, draftId: string, replyText: string) => void;
  getLeadById: (leadId: string) => Lead | undefined;
  getApprovedDrafts: () => LeadMessageDraft[];
  getHighIntentLeads: () => ScoredLead[];
}

const initialState = {
  leads: mockLeads,
  scoredLeads: [] as ScoredLead[],
  highIntentThreshold: 60,
  drafts: [] as LeadMessageDraft[],
  sentDraftIds: [] as string[],
  replies: [] as LeadReply[],
  performanceBias: 0,
};

export const useLeadAgentStore = create<LeadAgentState>()(
  persist(
    (set, get) => ({
      ...initialState,

      scoreAllLeads: () => {
        const { leads, performanceBias } = get();
        const scored = leads.map((lead) => {
          const base = leadAgentService.scoreLead(lead);
          return { ...base, score: Math.max(0, Math.min(100, base.score + performanceBias)) };
        });
        set({ scoredLeads: scored });
      },

      setHighIntentThreshold: (value) => set({ highIntentThreshold: value }),

      generateDraftForLead: (leadId) => {
        const { scoredLeads, drafts } = get();
        const scored = scoredLeads.find((item) => item.lead.id === leadId);
        if (!scored) return;

        const alreadyExists = drafts.some(
          (draft) => draft.leadId === leadId && draft.status === "pending_approval"
        );
        if (alreadyExists) return;

        const draft = leadAgentService.createMessageDraft(scored);
        set({ drafts: [draft, ...drafts] });
      },

      approveDraft: (draftId) => {
        const { drafts } = get();
        set({
          drafts: drafts.map((draft) =>
            draft.id === draftId ? { ...draft, status: "approved" } : draft
          ),
        });
      },

      rejectDraft: (draftId) => {
        const { drafts } = get();
        set({
          drafts: drafts.map((draft) =>
            draft.id === draftId ? { ...draft, status: "rejected" } : draft
          ),
        });
      },

      markDraftSent: (draftId) => {
        const { drafts, sentDraftIds } = get();
        set({
          drafts: drafts.map((draft) =>
            draft.id === draftId ? { ...draft, status: "sent" } : draft
          ),
          sentDraftIds: sentDraftIds.includes(draftId) ? sentDraftIds : [...sentDraftIds, draftId],
        });
      },

      addReply: (leadId, draftId, replyText) => {
        const sentiment = leadAgentService.analyzeReply(replyText);
        const reply: LeadReply = {
          id: `reply-${Date.now()}-${leadId}`,
          leadId,
          draftId,
          replyText,
          sentiment,
          createdAt: new Date().toISOString(),
        };

        const { replies, performanceBias } = get();
        let nextBias = performanceBias;
        if (sentiment === "positive") nextBias = Math.min(20, performanceBias + 3);
        if (sentiment === "negative") nextBias = Math.max(-20, performanceBias - 4);

        set({
          replies: [reply, ...replies],
          performanceBias: nextBias,
        });
      },

      getLeadById: (leadId) => get().leads.find((lead) => lead.id === leadId),

      getApprovedDrafts: () => get().drafts.filter((draft) => draft.status === "approved"),

      getHighIntentLeads: () => {
        const { scoredLeads, highIntentThreshold } = get();
        return scoredLeads
          .filter((item) => item.score >= highIntentThreshold)
          .sort((a, b) => b.score - a.score);
      },
    }),
    {
      name: "lead-agent-store",
    }
  )
);
