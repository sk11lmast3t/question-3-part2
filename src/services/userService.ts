// API abstraction layer for user-related operations
// All logic must go through these services for easy API integration later

import { useUserStore } from '../store/userStore';

export const userService = {
  // Friend request operations
  sendFriendRequest: async (toUserId: string): Promise<{ success: boolean }> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    useUserStore.getState().sendFriendRequest(toUserId);
    return { success: true };
  },

  acceptFriendRequest: async (requestId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    useUserStore.getState().acceptFriendRequest(requestId);
    return { success: true };
  },

  rejectFriendRequest: async (requestId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    useUserStore.getState().rejectFriendRequest(requestId);
    return { success: true };
  },

  getFriends: async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return useUserStore.getState().friends;
  },

  // Swipe operations
  likeUser: async (userId: string): Promise<{ success: boolean; isMatch: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const matchesBefore = useUserStore.getState().matches.length;
    useUserStore.getState().likeUser(userId);
    const matchesAfter = useUserStore.getState().matches.length;
    return { success: true, isMatch: matchesAfter > matchesBefore };
  },

  skipUser: async (userId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    useUserStore.getState().skipUser(userId);
    return { success: true };
  },

  // Profile operations
  updateProfile: async (updates: Record<string, unknown>): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    useUserStore.getState().updateCurrentUser(updates as any);
    return { success: true };
  },
};
