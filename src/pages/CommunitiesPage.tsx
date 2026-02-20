import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Search, ChevronRight } from 'lucide-react';
import { useCommunityStore } from '@/store/communityStore';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const CommunitiesPage = () => {
  const navigate = useNavigate();
  const { getAllCommunities, getJoinedCommunities, isJoined } = useCommunityStore();
  const [searchQuery, setSearchQuery] = useState('');

  const allCommunities = getAllCommunities();
  const joinedCommunities = getJoinedCommunities();

  const filteredCommunities = allCommunities.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const discoverCommunities = filteredCommunities.filter((c) => !isJoined(c.id));

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-foreground">Communities</h1>
          <Button
            size="sm"
            onClick={() => navigate('/communities/create')}
            className="btn-gradient-primary"
          >
            <Plus className="w-4 h-4 mr-1" />
            Create
          </Button>
        </div>
      </header>

      <div className="p-4 max-w-lg mx-auto">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search communities or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        <Tabs defaultValue="joined" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="joined">
              Joined ({joinedCommunities.length})
            </TabsTrigger>
            <TabsTrigger value="discover">Discover</TabsTrigger>
          </TabsList>

          {/* Joined Communities */}
          <TabsContent value="joined">
            {joinedCommunities.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No communities joined"
                description="Join communities to connect with professionals who share your interests."
              />
            ) : (
              <div className="space-y-4">
                {joinedCommunities.map((community, index) => (
                  <motion.div
                    key={community.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate(`/communities/${community.id}`)}
                    className="card-elevated p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center">
                        <Users className="w-7 h-7 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{community.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {community.memberCount.toLocaleString()} members
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {community.description}
                    </p>
                    {community.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {community.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="skill-tag text-xs py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                        {community.skills.length > 3 && (
                          <span className="skill-tag text-xs py-0.5 px-2 bg-muted text-muted-foreground">
                            +{community.skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Discover Communities */}
          <TabsContent value="discover">
            {discoverCommunities.length === 0 ? (
              <EmptyState
                icon={Search}
                title={searchQuery ? 'No communities found' : 'All caught up!'}
                description={
                  searchQuery
                    ? 'Try a different search term or create a new community.'
                    : "You've joined all available communities. Create a new one!"
                }
                action={{
                  label: 'Create Community',
                  onClick: () => navigate('/communities/create'),
                }}
              />
            ) : (
              <div className="space-y-4">
                {discoverCommunities.map((community, index) => (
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
                      <Badge variant="outline" className="text-xs">Join</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {community.description}
                    </p>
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
