import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Sparkles, Check, X, MessageSquare, ExternalLink, Loader2, BrainCircuit } from 'lucide-react';
import { leadAgentService, type Lead } from '@/services/leadAgentService';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export const LeadAgentPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const data = await leadAgentService.getLeads();
      setLeads(data);
    } catch (error) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleProcess = async (id: string) => {
    setProcessingId(id);
    try {
      const updated = await leadAgentService.processLead(id);
      setLeads(prev => prev.map(l => l.id === id ? updated : l));
      toast.success('AI Analysis complete');
    } catch (e) {
      toast.error('Processing failed');
    } finally {
      setProcessingId(null);
    }
  };

  const handleApprove = async (id: string) => {
    await leadAgentService.approveDraft(id);
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: 'approved' } : l));
    toast.success('Draft approved');
  };

  const handleReject = async (id: string) => {
    await leadAgentService.rejectDraft(id);
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: 'rejected' } : l));
    toast.info('Draft rejected');
  };

  const getStatusColor = (status: Lead['status']) => {
    switch (status) {
      case 'approved': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'drafted': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'processing': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Lead Agent</h1>
            <p className="text-muted-foreground">AI-powered qualification & outreach pipeline</p>
          </div>
          <Button onClick={fetchLeads} variant="outline" disabled={loading}>
            <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
            Sync Source
          </Button>
        </div>

        {/* Pipeline Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['New', 'Drafted', 'Approved', 'Sent'].map((stat) => (
            <div key={stat} className="bg-card border border-border rounded-xl p-4">
              <p className="text-sm text-muted-foreground">{stat}</p>
              <p className="text-2xl font-bold text-foreground">
                {leads.filter(l => l.status === stat.toLowerCase()).length}
              </p>
            </div>
          ))}
        </div>

        {/* Leads List */}
        <div className="space-y-4">
          <AnimatePresence>
            {leads.map((lead) => (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-xl p-6 shadow-sm"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Lead Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{lead.name}</h3>
                        <p className="text-sm text-muted-foreground">{lead.title} @ {lead.company}</p>
                      </div>
                      <Badge variant="outline" className={getStatusColor(lead.status)}>
                        {lead.status}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2">{lead.profileSummary}</p>
                    
                    {lead.recentPosts.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                        <MessageSquare className="w-3 h-3" />
                        <span className="italic">"{lead.recentPosts[0].substring(0, 60)}..."</span>
                      </div>
                    )}
                  </div>

                  {/* AI Action Area */}
                  <div className="flex-1 md:border-l border-border md:pl-6 flex flex-col justify-center">
                    {lead.status === 'new' ? (
                      <div className="text-center py-4">
                        <Button 
                          onClick={() => handleProcess(lead.id)} 
                          disabled={!!processingId}
                          className="btn-gradient-primary w-full md:w-auto"
                        >
                          {processingId === lead.id ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          Analyze & Draft
                        </Button>
                      </div>
                    ) : lead.aiResult ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className={cn(
                            "text-xs font-bold px-2 py-1 rounded",
                            lead.aiResult.intentScore > 70 ? "bg-green-500/20 text-green-500" : "bg-yellow-500/20 text-yellow-500"
                          )}>
                            Score: {lead.aiResult.intentScore}
                          </div>
                          <span className="text-xs text-muted-foreground truncate flex-1">
                            {lead.aiResult.reason}
                          </span>
                        </div>

                        <div className="bg-muted/50 p-3 rounded-lg text-sm font-mono text-muted-foreground whitespace-pre-wrap">
                          {lead.aiResult.draft.body}
                        </div>

                        {lead.status === 'drafted' && (
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleApprove(lead.id)}
                            >
                              <Check className="w-4 h-4 mr-2" /> Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="flex-1 border-red-200 text-red-500 hover:bg-red-50"
                              onClick={() => handleReject(lead.id)}
                            >
                              <X className="w-4 h-4 mr-2" /> Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};