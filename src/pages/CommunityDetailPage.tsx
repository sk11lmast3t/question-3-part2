import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Users, Settings, Plus, Heart, MessageCircle, Send, X } from 'lucide-react';
import { useCommunityStore } from '@/store/communityStore';
import { useUserStore } from '@/store/userStore';
import { communityService } from '@/services/communityService';
import { EmptyState } from '@/components/EmptyState';
import { SkeletonPost } from '@/components/SkeletonLoaders';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export const CommunityDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCommunity, getCommunityPosts, isJoined, joinCommunity, leaveCommunity, createPost, likePost } = useCommunityStore();
  const currentUser = useUserStore((state) => state.currentUser);
  
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const community = getCommunity(id || '');
  const posts = getCommunityPosts(id || '');
  const joined = isJoined(id || '');
  const isAdmin = community?.adminId === 'current';

  useEffect(() => {
    const loadData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setLoading(false);
    };
    loadData();
  }, [id]);

  if (!community) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <EmptyState
          icon={Users}
          title="Community not found"
          description="This community doesn't exist or has been removed."
          action={{
            label: 'Browse Communities',
            onClick: () => navigate('/communities'),
          }}
        />
      </div>
    );
  }

  const handleJoin = async () => {
    await communityService.joinCommunity(community.id);
    toast.success(`Joined ${community.name}!`);
  };

  const handleLeave = async () => {
    await communityService.leaveCommunity(community.id);
    toast.info(`Left ${community.name}`);
  };

  const handleCreatePost = async () => {
    if (!postContent.trim()) return;
    
    setSubmitting(true);
    await communityService.createPost({
      communityId: community.id,
      authorId: 'current',
      authorName: currentUser?.name || 'Anonymous User',
      authorAlias: currentUser?.alias,
      isAnonymous: currentUser?.isAnonymous || false,
      content: postContent.trim(),
    });
    
    setPostContent('');
    setShowPostModal(false);
    setSubmitting(false);
    toast.success('Post published!');
  };

  const handleLikePost = async (postId: string) => {
    if (likedPosts.has(postId)) return;
    
    await communityService.likePost(postId);
    setLikedPosts((prev) => new Set([...prev, postId]));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40">
        <div className="flex items-center gap-4 px-4 py-4 max-w-lg mx-auto">
          <button onClick={() => navigate('/communities')} className="p-2 -ml-2 hover:bg-muted rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground truncate">{community.name}</h1>
            <p className="text-sm text-muted-foreground">
              {community.memberCount.toLocaleString()} members
            </p>
          </div>
          {isAdmin && (
            <Button size="sm" variant="ghost">
              <Settings className="w-4 h-4" />
            </Button>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto">
        {/* Community Info */}
        <div className="p-4 border-b border-border">
          <p className="text-muted-foreground text-sm mb-4">{community.description}</p>
          
          {community.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {community.skills.map((skill) => (
                <span key={skill} className="skill-tag text-xs">
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            {joined ? (
              <>
                <Button onClick={handleLeave} variant="outline" className="flex-1">
                  Leave Community
                </Button>
                <Button onClick={() => setShowPostModal(true)} className="flex-1 btn-gradient-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Post
                </Button>
              </>
            ) : (
              <Button onClick={handleJoin} className="w-full btn-gradient-primary">
                <Users className="w-4 h-4 mr-2" />
                Join Community
              </Button>
            )}
          </div>
        </div>

        {/* Posts */}
        <div>
          {loading ? (
            <div className="divide-y divide-border">
              {[1, 2, 3].map((i) => (
                <SkeletonPost key={i} />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={MessageCircle}
                title="No posts yet"
                description={joined ? 'Be the first to share something!' : 'Join to see and create posts.'}
                action={
                  joined
                    ? { label: 'Create Post', onClick: () => setShowPostModal(true) }
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {(post.isAnonymous ? post.authorAlias : post.authorName)?.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-foreground text-sm">
                          {post.isAnonymous ? post.authorAlias : post.authorName}
                        </span>
                        {post.isAnonymous && (
                          <Badge variant="secondary" className="text-xs">Anonymous</Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          · {formatTime(post.createdAt)}
                        </span>
                      </div>
                      <p className="text-foreground text-sm whitespace-pre-wrap">{post.content}</p>
                      <div className="flex items-center gap-6 mt-3">
                        <button
                          onClick={() => handleLikePost(post.id)}
                          className={`flex items-center gap-1 text-sm transition-colors ${
                            likedPosts.has(post.id) ? 'text-accent' : 'text-muted-foreground hover:text-accent'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${likedPosts.has(post.id) ? 'fill-current' : ''}`} />
                          <span>{post.likes + (likedPosts.has(post.id) ? 1 : 0)}</span>
                        </button>
                        <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors">
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.comments}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="bg-card w-full max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Create Post</h3>
                <button onClick={() => setShowPostModal(false)} className="p-2 hover:bg-muted rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <Textarea
                placeholder="What's on your mind?"
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                rows={4}
                maxLength={500}
                className="mb-3 resize-none"
              />
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {postContent.length}/500 characters
                </span>
                <Button
                  onClick={handleCreatePost}
                  disabled={!postContent.trim() || submitting}
                  className="btn-gradient-primary"
                >
                  {submitting ? (
                    'Posting...'
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Post
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
