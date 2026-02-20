// API abstraction layer for news operations

import { mockNews, type NewsItem } from '../mockData/news';

let newsCache: NewsItem[] = [...mockNews];

export const newsService = {
  getNews: async (): Promise<NewsItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return newsCache;
  },

  refreshNews: async (): Promise<NewsItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    // Simulate adding a new news item at the top
    const newItem: NewsItem = {
      id: `n${Date.now()}`,
      author: 'Tech Daily',
      authorHandle: '@techdaily',
      content: `🔥 Just in: Major tech companies announce new hiring initiatives for ${new Date().getFullYear()}. Focus on AI, cloud, and sustainability roles.`,
      timestamp: new Date(),
      likes: Math.floor(Math.random() * 1000),
      reposts: Math.floor(Math.random() * 500),
      replies: Math.floor(Math.random() * 100),
      isVerified: true,
    };
    
    newsCache = [newItem, ...mockNews.slice(0, 7)];
    return newsCache;
  },

  likeNews: async (newsId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    newsCache = newsCache.map(n => 
      n.id === newsId ? { ...n, likes: n.likes + 1 } : n
    );
    return { success: true };
  },
};
