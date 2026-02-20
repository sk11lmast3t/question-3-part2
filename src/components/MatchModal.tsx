import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MatchModalProps {
  isOpen: boolean;
  matchedUser: { name: string; alias?: string; isAnonymous: boolean } | null;
  onClose: () => void;
  onMessage: () => void;
}

export const MatchModal = ({ isOpen, matchedUser, onClose, onMessage }: MatchModalProps) => {
  if (!matchedUser) return null;
  
  const displayName = matchedUser.isAnonymous 
    ? matchedUser.alias || 'Anonymous' 
    : matchedUser.name;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="bg-card rounded-3xl p-8 max-w-sm w-full text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', damping: 10 }}
              className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/20 flex items-center justify-center"
            >
              <Sparkles className="w-10 h-10 text-success" />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold text-gradient-primary mb-2"
            >
              It's a Match!
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground mb-6"
            >
              You and <span className="font-semibold text-foreground">{displayName}</span> have matched!
              Start a conversation to connect.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col gap-3"
            >
              <Button 
                onClick={onMessage} 
                className="btn-gradient-primary w-full"
              >
                Send Message
              </Button>
              <Button 
                variant="ghost" 
                onClick={onClose}
                className="text-muted-foreground"
              >
                Keep Swiping
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
