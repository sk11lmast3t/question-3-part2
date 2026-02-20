import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, MessageCircle, User, Newspaper, UserPlus, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/store/userStore';
import { useChatStore } from '@/store/chatStore';

const navItems = [
  { path: '/discover', icon: Home, label: 'Discover' },
  { path: '/matches', icon: Users, label: 'Matches' },
  { path: '/requests', icon: UserPlus, label: 'Requests' },
  { path: '/communities', icon: Users, label: 'Communities' },
  { path: '/chat', icon: MessageCircle, label: 'Chat' },
  { path: '/lead-agent', icon: Brain, label: 'Agent' },
  { path: '/news', icon: Newspaper, label: 'News' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export const BottomNavigation = () => {
  const location = useLocation();
  const pendingRequests = useUserStore((state) => 
    state.friendRequests.filter(r => r.toUserId === 'current' && r.status === 'pending').length
  );
  const unreadMessages = useChatStore((state) =>
    state.chats.reduce((acc, chat) => acc + chat.unreadCount, 0)
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border z-50">
      <div className="max-w-lg mx-auto px-2 py-2">
        <div className="flex items-center justify-around">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            const showBadge = 
              (path === '/requests' && pendingRequests > 0) ||
              (path === '/chat' && unreadMessages > 0);
            const badgeCount = path === '/requests' ? pendingRequests : unreadMessages;
            
            return (
              <NavLink
                key={path}
                to={path}
                className={cn('nav-item relative', isActive && 'nav-item-active')}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
                {showBadge && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-accent-foreground text-xs font-bold rounded-full flex items-center justify-center">
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
