import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, FriendRequest, Match } from '../mockData/users';
import { mockUsers, mockFriendRequests, mockMatches } from '../mockData/users';

interface UserProfile {
  id: string;
  name: string;
  alias?: string;
  isAnonymous: boolean;
  skills: string[];
  industry: string;
  experience: string;
  status: string;
  bio?: string;
  isOnboarded: boolean;
}

interface UserState {
  currentUser: UserProfile | null;
  discoverUsers: User[];
  friends: User[];
  friendRequests: FriendRequest[];
  matches: Match[];
  likedUsers: string[];
  skippedUsers: string[];
  
  // Actions
  setCurrentUser: (user: UserProfile) => void;
  updateCurrentUser: (updates: Partial<UserProfile>) => void;
  completeOnboarding: (profile: Omit<UserProfile, 'id' | 'isOnboarded'>) => void;
  
  // Swipe actions
  likeUser: (userId: string) => void;
  skipUser: (userId: string) => void;
  getNextUser: () => User | null;
  
  // Friend requests
  sendFriendRequest: (toUserId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  getFriendRequestStatus: (userId: string) => 'none' | 'pending-sent' | 'pending-received' | 'accepted' | 'rejected';
  
  // Matches
  getMatches: () => (User & { matchDate: Date })[];
  
  // Reset
  resetStore: () => void;
}

const initialState = {
  currentUser: null,
  discoverUsers: [...mockUsers],
  friends: [mockUsers[0], mockUsers[2]],
  friendRequests: [...mockFriendRequests],
  matches: [...mockMatches],
  likedUsers: [],
  skippedUsers: [],
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCurrentUser: (user) => set({ currentUser: user }),

      updateCurrentUser: (updates) => set((state) => ({
        currentUser: state.currentUser ? { ...state.currentUser, ...updates } : null,
      })),

      completeOnboarding: (profile) => set({
        currentUser: {
          id: 'current',
          ...profile,
          isOnboarded: true,
        },
      }),

      likeUser: (userId) => {
        const { likedUsers, discoverUsers, matches } = get();
        
        // Check if it's a match (simplified logic - always match for demo)
        const isMatch = Math.random() > 0.5;
        
        if (isMatch) {
          const newMatch: Match = {
            id: `m${Date.now()}`,
            users: ['current', userId],
            createdAt: new Date(),
          };
          set({
            likedUsers: [...likedUsers, userId],
            discoverUsers: discoverUsers.filter(u => u.id !== userId),
            matches: [...matches, newMatch],
          });
        } else {
          set({
            likedUsers: [...likedUsers, userId],
            discoverUsers: discoverUsers.filter(u => u.id !== userId),
          });
        }
      },

      skipUser: (userId) => {
        const { skippedUsers, discoverUsers } = get();
        set({
          skippedUsers: [...skippedUsers, userId],
          discoverUsers: discoverUsers.filter(u => u.id !== userId),
        });
      },

      getNextUser: () => {
        const { discoverUsers, likedUsers, skippedUsers } = get();
        const availableUsers = discoverUsers.filter(
          u => !likedUsers.includes(u.id) && !skippedUsers.includes(u.id)
        );
        return availableUsers[0] || null;
      },

      sendFriendRequest: (toUserId) => {
        const { friendRequests } = get();
        const newRequest: FriendRequest = {
          id: `fr${Date.now()}`,
          fromUserId: 'current',
          toUserId,
          status: 'pending',
          createdAt: new Date(),
        };
        set({ friendRequests: [...friendRequests, newRequest] });
      },

      acceptFriendRequest: (requestId) => {
        const { friendRequests, friends } = get();
        const request = friendRequests.find(r => r.id === requestId);
        
        if (request) {
          const newFriend = mockUsers.find(u => u.id === request.fromUserId);
          set({
            friendRequests: friendRequests.map(r =>
              r.id === requestId ? { ...r, status: 'accepted' as const } : r
            ),
            friends: newFriend ? [...friends, newFriend] : friends,
          });
        }
      },

      rejectFriendRequest: (requestId) => {
        const { friendRequests } = get();
        set({
          friendRequests: friendRequests.map(r =>
            r.id === requestId ? { ...r, status: 'rejected' as const } : r
          ),
        });
      },

      getFriendRequestStatus: (userId) => {
        const { friendRequests, friends } = get();
        
        if (friends.some(f => f.id === userId)) {
          return 'accepted';
        }
        
        const sentRequest = friendRequests.find(
          r => r.fromUserId === 'current' && r.toUserId === userId
        );
        if (sentRequest) {
          return sentRequest.status === 'pending' ? 'pending-sent' : sentRequest.status;
        }
        
        const receivedRequest = friendRequests.find(
          r => r.toUserId === 'current' && r.fromUserId === userId
        );
        if (receivedRequest) {
          return receivedRequest.status === 'pending' ? 'pending-received' : receivedRequest.status;
        }
        
        return 'none';
      },

      getMatches: () => {
        const { matches } = get();
        return matches.map(match => {
          const userId = match.users.find(id => id !== 'current') || '';
          const user = mockUsers.find(u => u.id === userId);
          return user ? { ...user, matchDate: match.createdAt } : null;
        }).filter(Boolean) as (User & { matchDate: Date })[];
      },

      resetStore: () => set(initialState),
    }),
    {
      name: 'skillswipe-user-store',
    }
  )
);
