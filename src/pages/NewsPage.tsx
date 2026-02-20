import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Heart, MessageCircle, Repeat2, CheckCircle } from 'lucide-react';
import { newsService } from '@/services/newsService';
import { SkeletonPost } from '@/components/SkeletonLoaders';
import { Button } from '@/components/ui/button';
import type { NewsItem } from '@/mockData/news';

export const NewsPage = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    setLoading(true);
    const data = await newsService.getNews();
    setNews(data);
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    const data = await newsService.refreshNews();
    setNews(data);
    setRefreshing(false);
  };

  const handleLike = async (id: string) => {
    if (likedItems.has(id)) return;
    await newsService.likeNews(id);
    setLikedItems((prev) => new Set([...prev, id]));
    setNews((prev) => prev.map((n) => (n.id === id ? { ...n, likes: n.likes + 1 } : n)));
  };

  const formatTime = (date: Date) => {
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-foreground">Tech News</h1>
          <Button size="sm" variant="ghost" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </header>

      <div className="max-w-lg mx-auto divide-y divide-border">
        {loading ? (
          [1, 2, 3, 4].map((i) => <SkeletonPost key={i} />)
        ) : (
          news.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className="p-4"
            >
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">{item.author.slice(0, 2)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="font-semibold text-foreground text-sm">{item.author}</span>
                    {item.isVerified && <CheckCircle className="w-4 h-4 text-primary fill-primary" />}
                    <span className="text-muted-foreground text-sm">{item.authorHandle}</span>
                    <span className="text-muted-foreground text-sm">· {formatTime(item.timestamp)}</span>
                  </div>
                  <p className="text-foreground text-sm whitespace-pre-wrap">{item.content}</p>
                  <div className="flex gap-6 mt-3">
                    <button onClick={() => handleLike(item.id)} className={`flex items-center gap-1 text-sm ${likedItems.has(item.id) ? 'text-accent' : 'text-muted-foreground hover:text-accent'}`}>
                      <Heart className={`w-4 h-4 ${likedItems.has(item.id) ? 'fill-current' : ''}`} />
                      <span>{item.likes}</span>
                    </button>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Repeat2 className="w-4 h-4" />{item.reposts}
                    </span>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MessageCircle className="w-4 h-4" />{item.replies}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
