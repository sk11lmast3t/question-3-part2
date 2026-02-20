import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { User, MapPin, Briefcase, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { User as UserType } from '@/mockData/users';

interface SwipeCardProps {
  user: UserType;
  onSwipe: (direction: 'left' | 'right') => void;
  isTop?: boolean;
}

export const SwipeCard = ({ user, onSwipe, isTop = false }: SwipeCardProps) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const skipOpacity = useTransform(x, [-100, 0], [1, 0]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 100) {
      onSwipe('right');
    } else if (info.offset.x < -100) {
      onSwipe('left');
    }
  };

  const displayName = user.isAnonymous ? user.alias || 'Anonymous' : user.name;
  const avatarInitials = displayName.slice(0, 2).toUpperCase();

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ x, rotate, opacity }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
    >
      <div className="card-swipe h-full flex flex-col bg-card">
        {/* Header with avatar */}
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center border-4 border-card">
            <span className="text-3xl font-bold text-primary">{avatarInitials}</span>
          </div>
          
          {/* Like indicator */}
          <motion.div
            className="absolute top-4 right-4 px-4 py-2 bg-success text-success-foreground rounded-lg font-bold text-lg rotate-12 border-4 border-success"
            style={{ opacity: likeOpacity }}
          >
            LIKE
          </motion.div>
          
          {/* Skip indicator */}
          <motion.div
            className="absolute top-4 left-4 px-4 py-2 bg-destructive text-destructive-foreground rounded-lg font-bold text-lg -rotate-12 border-4 border-destructive"
            style={{ opacity: skipOpacity }}
          >
            SKIP
          </motion.div>
          
          {/* Anonymous badge */}
          {user.isAnonymous && (
            <div className="absolute bottom-4 left-4">
              <Badge variant="secondary" className="bg-card/90 backdrop-blur-sm">
                <User className="w-3 h-3 mr-1" />
                Anonymous
              </Badge>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="flex-1 p-6 flex flex-col">
          <h2 className="text-2xl font-bold text-foreground mb-1">{displayName}</h2>
          
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              {user.industry}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {user.experience}
            </span>
            {user.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {user.location}
              </span>
            )}
          </div>
          
          <Badge variant="outline" className="w-fit mb-4 border-primary/30 text-primary">
            {user.status}
          </Badge>
          
          {user.bio && (
            <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
              {user.bio}
            </p>
          )}
          
          {/* Skills */}
          <div className="mt-auto">
            <p className="text-xs font-medium text-muted-foreground mb-2">Skills</p>
            <div className="flex flex-wrap gap-2">
              {user.skills.slice(0, 4).map((skill) => (
                <span key={skill} className="skill-tag text-xs">
                  {skill}
                </span>
              ))}
              {user.skills.length > 4 && (
                <span className="skill-tag text-xs bg-muted text-muted-foreground">
                  +{user.skills.length - 4}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
