import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Heart, Star, Undo, Search } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { userService } from '@/services/userService';
import { SwipeCard } from '@/components/SwipeCard';
import { MatchModal } from '@/components/MatchModal';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';

export const DiscoverPage = () => {
  const navigate = useNavigate();
  const { discoverUsers, likedUsers, skippedUsers, getNextUser } = useUserStore();
  const [matchedUser, setMatchedUser] = useState<{ name: string; alias?: string; isAnonymous: boolean } | null>(null);
  const [showMatch, setShowMatch] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  // Get available users (not already liked or skipped)
  const availableUsers = discoverUsers.filter(
    (u) => !likedUsers.includes(u.id) && !skippedUsers.includes(u.id)
  );

  const handleSwipe = useCallback(async (direction: 'left' | 'right') => {
    const currentUser = availableUsers[0];
    if (!currentUser) return;

    setSwipeDirection(direction);

    if (direction === 'right') {
      const result = await userService.likeUser(currentUser.id);
      if (result.isMatch) {
        setMatchedUser({
          name: currentUser.name,
          alias: currentUser.alias,
          isAnonymous: currentUser.isAnonymous,
        });
        setShowMatch(true);
      }
    } else {
      await userService.skipUser(currentUser.id);
    }

    setSwipeDirection(null);
  }, [availableUsers]);

  const handleMessage = () => {
    setShowMatch(false);
    navigate('/chat');
  };

  if (availableUsers.length === 0) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <EmptyState
          icon={Search}
          title="No more profiles"
          description="You've seen everyone! Check back later for new professionals to connect with."
          action={{
            label: 'View Matches',
            onClick: () => navigate('/matches'),
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <h1 className="text-xl font-bold text-foreground text-center">Discover</h1>
      </header>

      {/* Card Stack */}
      <div className="relative h-[calc(100vh-200px)] max-w-md mx-auto px-4 pt-4">
        <AnimatePresence>
          {availableUsers.slice(0, 3).map((user, index) => (
            <SwipeCard
              key={user.id}
              user={user}
              isTop={index === 0}
              onSwipe={handleSwipe}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-24 left-0 right-0 flex items-center justify-center gap-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => handleSwipe('left')}
          className="swipe-btn swipe-btn-skip"
          disabled={!!swipeDirection}
        >
          <X className="w-7 h-7" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => handleSwipe('right')}
          className="swipe-btn swipe-btn-like"
          disabled={!!swipeDirection}
        >
          <Heart className="w-7 h-7" />
        </motion.button>
      </div>

      {/* Match Modal */}
      <MatchModal
        isOpen={showMatch}
        matchedUser={matchedUser}
        onClose={() => setShowMatch(false)}
        onMessage={handleMessage}
      />
    </div>
  );
};
