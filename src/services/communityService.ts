// API abstraction layer for community operations

import { useCommunityStore } from '../store/communityStore';
import type { Community, CommunityPost } from '../mockData/communities';

export const communityService = {
  getAllCommunities: async (): Promise<Community[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return useCommunityStore.getState().getAllCommunities();
  },

  getCommunity: async (id: string): Promise<Community | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return useCommunityStore.getState().getCommunity(id);
  },

  createCommunity: async (
    data: Omit<Community, 'id' | 'createdAt' | 'memberCount' | 'members'>
  ): Promise<Community> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return useCommunityStore.getState().createCommunity(data);
  },

  joinCommunity: async (communityId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    useCommunityStore.getState().joinCommunity(communityId);
    return { success: true };
  },

  leaveCommunity: async (communityId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    useCommunityStore.getState().leaveCommunity(communityId);
    return { success: true };
  },

  getCommunityPosts: async (communityId: string): Promise<CommunityPost[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return useCommunityStore.getState().getCommunityPosts(communityId);
  },

  createPost: async (
    data: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'comments'>
  ): Promise<CommunityPost> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return useCommunityStore.getState().createPost(data);
  },

  likePost: async (postId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    useCommunityStore.getState().likePost(postId);
    return { success: true };
  },
};
