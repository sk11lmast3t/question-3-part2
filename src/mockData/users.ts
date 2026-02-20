export interface User {
  id: string;
  name: string;
  alias?: string;
  isAnonymous: boolean;
  avatar?: string;
  skills: string[];
  industry: string;
  experience: string;
  status: string;
  bio?: string;
  location?: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
}

export interface Match {
  id: string;
  users: [string, string];
  createdAt: Date;
}

export const SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Angular',
  'Node.js', 'Python', 'Java', 'Go', 'Rust',
  'AWS', 'Docker', 'Kubernetes', 'DevOps', 'CI/CD',
  'Machine Learning', 'Data Science', 'AI', 'NLP', 'Computer Vision',
  'UI/UX Design', 'Figma', 'Product Design', 'User Research',
  'Project Management', 'Agile', 'Scrum', 'Leadership',
  'Marketing', 'SEO', 'Content Strategy', 'Growth Hacking',
  'Sales', 'Business Development', 'Negotiations',
  'Finance', 'Accounting', 'Investment', 'Crypto/Web3',
];

export const INDUSTRIES = [
  'Technology',
  'Finance & Banking',
  'Healthcare',
  'E-commerce',
  'Education',
  'Media & Entertainment',
  'Manufacturing',
  'Real Estate',
  'Consulting',
  'Non-profit',
  'Government',
  'Startups',
];

export const EXPERIENCE_LEVELS = [
  'Entry Level (0-2 years)',
  'Junior (2-4 years)',
  'Mid-Level (4-7 years)',
  'Senior (7-10 years)',
  'Lead/Principal (10+ years)',
  'Executive',
];

export const STATUS_OPTIONS = [
  'Actively Job Seeking',
  'Open to Opportunities',
  'Learning New Skills',
  'Career Transitioning',
  'Networking',
  'Mentoring Others',
  'Starting a Project',
];

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    isAnonymous: false,
    skills: ['React', 'TypeScript', 'Node.js', 'AWS'],
    industry: 'Technology',
    experience: 'Senior (7-10 years)',
    status: 'Open to Opportunities',
    bio: 'Full-stack developer passionate about building scalable applications. Previously at FAANG, now exploring startup opportunities.',
    location: 'San Francisco, CA',
  },
  {
    id: '2',
    name: 'Anonymous Wolf',
    alias: 'CodeWolf',
    isAnonymous: true,
    skills: ['Python', 'Machine Learning', 'Data Science', 'AI'],
    industry: 'Technology',
    experience: 'Mid-Level (4-7 years)',
    status: 'Career Transitioning',
    bio: 'ML engineer transitioning from traditional software. Love working on cutting-edge AI projects.',
  },
  {
    id: '3',
    name: 'Marcus Johnson',
    isAnonymous: false,
    skills: ['Product Design', 'UI/UX Design', 'Figma', 'User Research'],
    industry: 'Technology',
    experience: 'Senior (7-10 years)',
    status: 'Actively Job Seeking',
    bio: 'Product designer with a passion for creating intuitive user experiences. Portfolio includes work for Fortune 500 companies.',
    location: 'New York, NY',
  },
  {
    id: '4',
    name: 'Anonymous Phoenix',
    alias: 'PhoenixRising',
    isAnonymous: true,
    skills: ['Project Management', 'Agile', 'Scrum', 'Leadership'],
    industry: 'Consulting',
    experience: 'Lead/Principal (10+ years)',
    status: 'Networking',
    bio: 'Experienced PM helping teams deliver complex projects. Certified Scrum Master and PMP.',
  },
  {
    id: '5',
    name: 'Emily Rodriguez',
    isAnonymous: false,
    skills: ['Marketing', 'SEO', 'Content Strategy', 'Growth Hacking'],
    industry: 'E-commerce',
    experience: 'Mid-Level (4-7 years)',
    status: 'Starting a Project',
    bio: 'Growth marketer who has helped 3 startups reach $1M ARR. Looking to connect with founders.',
    location: 'Austin, TX',
  },
  {
    id: '6',
    name: 'David Kim',
    isAnonymous: false,
    skills: ['Java', 'Kubernetes', 'DevOps', 'CI/CD'],
    industry: 'Finance & Banking',
    experience: 'Senior (7-10 years)',
    status: 'Learning New Skills',
    bio: 'Backend engineer specializing in high-frequency trading systems. Currently learning Rust.',
    location: 'Chicago, IL',
  },
  {
    id: '7',
    name: 'Anonymous Owl',
    alias: 'NightOwl',
    isAnonymous: true,
    skills: ['Vue.js', 'TypeScript', 'Node.js', 'Docker'],
    industry: 'Startups',
    experience: 'Junior (2-4 years)',
    status: 'Actively Job Seeking',
    bio: 'Frontend developer eager to join an early-stage startup. Love building products from scratch.',
  },
  {
    id: '8',
    name: 'Jennifer Walsh',
    isAnonymous: false,
    skills: ['Finance', 'Investment', 'Business Development'],
    industry: 'Finance & Banking',
    experience: 'Executive',
    status: 'Mentoring Others',
    bio: 'Former CFO turned startup advisor. Passionate about helping early-stage companies with financial strategy.',
    location: 'Boston, MA',
  },
];

export const mockFriendRequests: FriendRequest[] = [
  {
    id: 'fr1',
    fromUserId: '2',
    toUserId: 'current',
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'fr2',
    fromUserId: '4',
    toUserId: 'current',
    status: 'pending',
    createdAt: new Date(Date.now() - 172800000),
  },
];

export const mockMatches: Match[] = [
  {
    id: 'm1',
    users: ['current', '1'],
    createdAt: new Date(Date.now() - 259200000),
  },
  {
    id: 'm2',
    users: ['current', '3'],
    createdAt: new Date(Date.now() - 432000000),
  },
];
