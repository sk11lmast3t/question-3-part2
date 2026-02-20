import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, MessageCircle, Calendar, ChevronRight } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useCommunityStore } from '@/store/communityStore';
import { EmptyState } from '@/components/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const MatchesPage = () => {
  const navigate = useNavigate();
  const { getMatches, friends } = useUserStore();
  const { getJoinedCommunities } = useCommunityStore();
  
  const matches = getMatches();
  const communities = getJoinedCommunities();

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <h1 className="text-xl font-bold text-foreground text-center">Matches & Connections</h1>
      </header>

      <div className="p-4 max-w-lg mx-auto">
        <Tabs defaultValue="matches" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="matches">Matches</TabsTrigger>
            <TabsTrigger value="friends">Friends</TabsTrigger>
            <TabsTrigger value="communities">Communities</TabsTrigger>
          </TabsList>

          {/* Matches Tab */}
          <TabsContent value="matches">
            {matches.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No matches yet"
                description="Start swiping to find professionals who match with you!"
                action={{
                  label: 'Start Discovering',
                  onClick: () => navigate('/discover'),
                }}
              />
            ) : (
              <div className="space-y-3">
                {matches.map((match, index) => (
                  <motion.div
                    key={match.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate('/chat')}
                    className="card-elevated p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="font-bold text-primary">
                        {(match.isAnonymous ? match.alias : match.name)?.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {match.isAnonymous ? match.alias : match.name}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">{match.industry}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Matched {formatDate(match.matchDate)}
                        </span>
                      </div>
                    </div>
                    <MessageCircle className="w-5 h-5 text-primary" />
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Friends Tab */}
          <TabsContent value="friends">
            {friends.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No friends yet"
                description="Accept friend requests or send requests to connect with professionals."
                action={{
                  label: 'View Requests',
                  onClick: () => navigate('/requests'),
                }}
              />
            ) : (
              <div className="space-y-3">
                {friends.map((friend, index) => (
                  <motion.div
                    key={friend.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate('/chat')}
                    className="card-elevated p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-14 h-14 rounded-full bg-success/20 flex items-center justify-center">
                      <span className="font-bold text-success">
                        {(friend.isAnonymous ? friend.alias : friend.name)?.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground truncate">
                          {friend.isAnonymous ? friend.alias : friend.name}
                        </p>
                        <Badge className="badge-accepted text-xs">Friend</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{friend.industry}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {friend.skills.slice(0, 2).map((skill) => (
                          <span key={skill} className="skill-tag text-xs py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Communities Tab */}
          <TabsContent value="communities">
            {communities.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No communities joined"
                description="Join skill-based communities to connect with like-minded professionals."
                action={{
                  label: 'Explore Communities',
                  onClick: () => navigate('/communities'),
                }}
              />
            ) : (
              <div className="space-y-3">
                {communities.map((community, index) => (
                  <motion.div
                    key={community.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate(`/communities/${community.id}`)}
                    className="card-elevated p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-accent/20 flex items-center justify-center">
                        <Users className="w-7 h-7 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{community.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {community.memberCount.toLocaleString()} members
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    {community.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {community.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="skill-tag text-xs py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
