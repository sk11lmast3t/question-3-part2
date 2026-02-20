import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Check, X, Clock, Users } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { mockUsers } from '@/mockData/users';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export const FriendRequestsPage = () => {
  const { friendRequests, getFriendRequestStatus } = useUserStore();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Get pending requests where current user is the recipient
  const pendingReceived = friendRequests.filter(
    (r) => r.toUserId === 'current' && r.status === 'pending'
  );

  // Get pending requests sent by current user
  const pendingSent = friendRequests.filter(
    (r) => r.fromUserId === 'current' && r.status === 'pending'
  );

  const getUserById = (userId: string) => {
    return mockUsers.find((u) => u.id === userId);
  };

  const handleAccept = async (requestId: string) => {
    setLoadingId(requestId);
    await userService.acceptFriendRequest(requestId);
    setLoadingId(null);
    toast.success('Friend request accepted!');
  };

  const handleReject = async (requestId: string) => {
    setLoadingId(requestId);
    await userService.rejectFriendRequest(requestId);
    setLoadingId(null);
    toast.info('Friend request declined');
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <h1 className="text-xl font-bold text-foreground text-center">Friend Requests</h1>
      </header>

      <div className="p-4 max-w-lg mx-auto">
        <Tabs defaultValue="received" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="received" className="relative">
              Received
              {pendingReceived.length > 0 && (
                <span className="ml-2 bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                  {pendingReceived.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
          </TabsList>

          {/* Received Requests */}
          <TabsContent value="received">
            {pendingReceived.length === 0 ? (
              <EmptyState
                icon={UserPlus}
                title="No pending requests"
                description="When someone sends you a friend request, it will appear here."
              />
            ) : (
              <div className="space-y-4">
                {pendingReceived.map((request, index) => {
                  const user = getUserById(request.fromUserId);
                  if (!user) return null;

                  const displayName = user.isAnonymous ? user.alias : user.name;

                  return (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="card-elevated p-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <span className="font-bold text-primary">
                            {displayName?.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-foreground truncate">{displayName}</p>
                            {user.isAnonymous && (
                              <Badge variant="secondary" className="text-xs">Anonymous</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">{user.industry}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(request.createdAt)}</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {user.skills.slice(0, 3).map((skill) => (
                              <span key={skill} className="skill-tag text-xs py-0.5 px-2">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-4">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => handleReject(request.id)}
                          disabled={loadingId === request.id}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Decline
                        </Button>
                        <Button
                          className="flex-1 btn-gradient-primary"
                          onClick={() => handleAccept(request.id)}
                          disabled={loadingId === request.id}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Accept
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Sent Requests */}
          <TabsContent value="sent">
            {pendingSent.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No sent requests"
                description="Friend requests you send will appear here while they're pending."
              />
            ) : (
              <div className="space-y-4">
                {pendingSent.map((request, index) => {
                  const user = getUserById(request.toUserId);
                  if (!user) return null;

                  const displayName = user.isAnonymous ? user.alias : user.name;

                  return (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="card-elevated p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-warning/20 flex items-center justify-center flex-shrink-0">
                          <span className="font-bold text-warning">
                            {displayName?.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">{displayName}</p>
                          <p className="text-sm text-muted-foreground">{user.industry}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Clock className="w-3 h-3" />
                            <span>Sent {formatDate(request.createdAt)}</span>
                          </div>
                        </div>
                        <Badge className="badge-pending">Pending</Badge>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
