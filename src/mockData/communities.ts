export interface Community {
  id: string;
  name: string;
  description: string;
  skills: string[];
  memberCount: number;
  members: string[];
  adminId: string;
  createdAt: Date;
  coverImage?: string;
}

export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  authorAlias?: string;
  isAnonymous: boolean;
  content: string;
  likes: number;
  comments: number;
  createdAt: Date;
}

export const mockCommunities: Community[] = [
  {
    id: 'c1',
    name: 'React Developers Hub',
    description: 'A community for React developers to share knowledge, job opportunities, and connect with peers.',
    skills: ['React', 'JavaScript', 'TypeScript'],
    memberCount: 1234,
    members: ['1', '7', 'current'],
    adminId: '1',
    createdAt: new Date(Date.now() - 2592000000),
  },
  {
    id: 'c2',
    name: 'AI/ML Career Network',
    description: 'Connect with professionals in AI and Machine Learning. Share research, opportunities, and industry insights.',
    skills: ['Machine Learning', 'AI', 'Data Science', 'Python'],
    memberCount: 892,
    members: ['2'],
    adminId: '2',
    createdAt: new Date(Date.now() - 1728000000),
  },
  {
    id: 'c3',
    name: 'Design Leaders Circle',
    description: 'For senior designers and design leaders. Discuss team building, design systems, and career growth.',
    skills: ['UI/UX Design', 'Product Design', 'Figma'],
    memberCount: 567,
    members: ['3'],
    adminId: '3',
    createdAt: new Date(Date.now() - 3456000000),
  },
  {
    id: 'c4',
    name: 'Career Changers Support',
    description: 'A supportive community for professionals transitioning to new careers. Share stories and advice.',
    skills: [],
    memberCount: 2341,
    members: ['2', '4', '5'],
    adminId: '4',
    createdAt: new Date(Date.now() - 5184000000),
  },
  {
    id: 'c5',
    name: 'DevOps & Cloud Engineers',
    description: 'Everything cloud, containers, and infrastructure. AWS, GCP, Azure discussions welcome.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'DevOps', 'CI/CD'],
    memberCount: 1567,
    members: ['6'],
    adminId: '6',
    createdAt: new Date(Date.now() - 4320000000),
  },
];

export const mockPosts: CommunityPost[] = [
  {
    id: 'p1',
    communityId: 'c1',
    authorId: '1',
    authorName: 'Sarah Chen',
    isAnonymous: false,
    content: 'Just published a new article on React Server Components! Would love to hear your thoughts and experiences with RSC in production. Link in bio.',
    likes: 45,
    comments: 12,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'p2',
    communityId: 'c1',
    authorId: '7',
    authorName: 'Anonymous Owl',
    authorAlias: 'NightOwl',
    isAnonymous: true,
    content: 'Looking for React developers interested in a side project. Building a tool to help job seekers track applications. DM if interested!',
    likes: 23,
    comments: 8,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'p3',
    communityId: 'c2',
    authorId: '2',
    authorName: 'Anonymous Wolf',
    authorAlias: 'CodeWolf',
    isAnonymous: true,
    content: 'Anyone else finding it hard to break into ML roles without a PhD? Would love to hear success stories from self-taught ML engineers.',
    likes: 89,
    comments: 34,
    createdAt: new Date(Date.now() - 14400000),
  },
  {
    id: 'p4',
    communityId: 'c4',
    authorId: '5',
    authorName: 'Emily Rodriguez',
    isAnonymous: false,
    content: 'Made the leap from corporate marketing to startup life 6 months ago. Best decision ever! Happy to answer questions about transitioning.',
    likes: 156,
    comments: 45,
    createdAt: new Date(Date.now() - 28800000),
  },
];
