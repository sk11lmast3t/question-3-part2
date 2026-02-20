import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Community, CommunityPost } from '../mockData/communities';
import { mockCommunities, mockPosts } from '../mockData/communities';

interface CommunityState {
  communities: Community[];
  posts: CommunityPost[];
  joinedCommunityIds: string[];
  
  // Actions
  getCommunity: (id: string) => Community | undefined;
  getCommunityPosts: (communityId: string) => CommunityPost[];
  getJoinedCommunities: () => Community[];
  getAllCommunities: () => Community[];
  
  // Mutations
  createCommunity: (community: Omit<Community, 'id' | 'createdAt' | 'memberCount' | 'members'>) => Community;
  joinCommunity: (communityId: string) => void;
  leaveCommunity: (communityId: string) => void;
  isJoined: (communityId: string) => boolean;
  
  // Posts
  createPost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'comments'>) => CommunityPost;
  likePost: (postId: string) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      communities: [...mockCommunities],
      posts: [...mockPosts],
      joinedCommunityIds: ['c1'],

      getCommunity: (id) => {
        return get().communities.find(c => c.id === id);
      },

      getCommunityPosts: (communityId) => {
        return get().posts
          .filter(p => p.communityId === communityId)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      },

      getJoinedCommunities: () => {
        const { communities, joinedCommunityIds } = get();
        return communities.filter(c => joinedCommunityIds.includes(c.id));
      },

      getAllCommunities: () => {
        return get().communities;
      },

      createCommunity: (communityData) => {
        const newCommunity: Community = {
          ...communityData,
          id: `c${Date.now()}`,
          memberCount: 1,
          members: ['current'],
          createdAt: new Date(),
        };
        
        set((state) => ({
          communities: [newCommunity, ...state.communities],
          joinedCommunityIds: [newCommunity.id, ...state.joinedCommunityIds],
        }));
        
        return newCommunity;
      },

      joinCommunity: (communityId) => {
        const { joinedCommunityIds, communities } = get();
        
        if (!joinedCommunityIds.includes(communityId)) {
          set({
            joinedCommunityIds: [...joinedCommunityIds, communityId],
            communities: communities.map(c =>
              c.id === communityId
                ? { ...c, memberCount: c.memberCount + 1, members: [...c.members, 'current'] }
                : c
            ),
          });
        }
      },

      leaveCommunity: (communityId) => {
        const { joinedCommunityIds, communities } = get();
        
        set({
          joinedCommunityIds: joinedCommunityIds.filter(id => id !== communityId),
          communities: communities.map(c =>
            c.id === communityId
              ? { ...c, memberCount: Math.max(0, c.memberCount - 1), members: c.members.filter(m => m !== 'current') }
              : c
          ),
        });
      },

      isJoined: (communityId) => {
        return get().joinedCommunityIds.includes(communityId);
      },

      createPost: (postData) => {
        const newPost: CommunityPost = {
          ...postData,
          id: `p${Date.now()}`,
          likes: 0,
          comments: 0,
          createdAt: new Date(),
        };
        
        set((state) => ({
          posts: [newPost, ...state.posts],
        }));
        
        return newPost;
      },

      likePost: (postId) => {
        set((state) => ({
          posts: state.posts.map(p =>
            p.id === postId ? { ...p, likes: p.likes + 1 } : p
          ),
        }));
      },
    }),
    {
      name: 'skillswipe-community-store',
    }
  )
);
