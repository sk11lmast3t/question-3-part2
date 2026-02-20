export interface NewsItem {
  id: string;
  author: string;
  authorHandle: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date;
  likes: number;
  reposts: number;
  replies: number;
  isVerified: boolean;
}

export const mockNews: NewsItem[] = [
  {
    id: 'n1',
    author: 'TechCrunch',
    authorHandle: '@TechCrunch',
    content: '🚀 BREAKING: OpenAI announces GPT-5 with groundbreaking reasoning capabilities. The new model shows significant improvements in code generation and complex problem-solving tasks.',
    timestamp: new Date(Date.now() - 1800000),
    likes: 4523,
    reposts: 1234,
    replies: 567,
    isVerified: true,
  },
  {
    id: 'n2',
    author: 'LinkedIn News',
    authorHandle: '@LinkedInNews',
    content: '📊 New report: Remote work is here to stay. 67% of tech companies plan to maintain hybrid or fully remote policies through 2025. Top skills in demand: cloud computing, AI/ML, and cybersecurity.',
    timestamp: new Date(Date.now() - 3600000),
    likes: 2891,
    reposts: 892,
    replies: 234,
    isVerified: true,
  },
  {
    id: 'n3',
    author: 'Y Combinator',
    authorHandle: '@ycombinator',
    content: "Applications for W2025 batch are now open! Looking for ambitious founders building in AI, climate tech, and healthcare. Don't let imposter syndrome stop you - apply today.",
    timestamp: new Date(Date.now() - 7200000),
    likes: 5678,
    reposts: 2345,
    replies: 890,
    isVerified: true,
  },
  {
    id: 'n4',
    author: 'The Pragmatic Engineer',
    authorHandle: '@GergelyOrosz',
    content: 'Thread 🧵: Why the best engineers I know are also great writers.\n\n1. Clear writing = clear thinking\n2. Documentation saves lives (and debugging time)\n3. Async communication is a superpower\n\nMore below...',
    timestamp: new Date(Date.now() - 14400000),
    likes: 8934,
    reposts: 3456,
    replies: 567,
    isVerified: true,
  },
  {
    id: 'n5',
    author: 'Layoffs.fyi',
    authorHandle: '@Layaboratory',
    content: '📈 Good news: Tech hiring is rebounding! Q4 2024 saw 23% more open roles compared to Q3. Companies actively hiring: Anthropic, OpenAI, Stripe, and several well-funded startups.',
    timestamp: new Date(Date.now() - 28800000),
    likes: 6789,
    reposts: 2345,
    replies: 456,
    isVerified: false,
  },
  {
    id: 'n6',
    author: 'Hacker News',
    authorHandle: '@newsycombinator',
    content: 'Show HN: I built an open-source alternative to LinkedIn that respects your privacy. No ads, no data selling, just professional networking done right. Feedback welcome!',
    timestamp: new Date(Date.now() - 43200000),
    likes: 12456,
    reposts: 4567,
    replies: 890,
    isVerified: false,
  },
  {
    id: 'n7',
    author: 'Stack Overflow',
    authorHandle: '@StackOverflow',
    content: '🎉 2024 Developer Survey results are in! Rust remains the most loved language for the 8th year. TypeScript usage grew 15% YoY. Full report available on our blog.',
    timestamp: new Date(Date.now() - 57600000),
    likes: 9876,
    reposts: 3456,
    replies: 678,
    isVerified: true,
  },
  {
    id: 'n8',
    author: 'First Round Review',
    authorHandle: '@firstloung',
    content: "New article: 'The Art of the Cold Email' - How to reach out to anyone and actually get a response. Includes templates from founders who've raised $100M+.",
    timestamp: new Date(Date.now() - 72000000),
    likes: 3456,
    reposts: 1234,
    replies: 234,
    isVerified: true,
  },
];
