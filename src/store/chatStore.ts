import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
}

export interface Chat {
  id: string;
  type: 'direct' | 'community';
  participantIds: string[];
  communityId?: string;
  name: string;
  lastMessage?: Message;
  unreadCount: number;
}

interface ChatState {
  chats: Chat[];
  messages: Record<string, Message[]>;
  activeChat: string | null;
  
  // Actions
  getChat: (chatId: string) => Chat | undefined;
  getChatMessages: (chatId: string) => Message[];
  setActiveChat: (chatId: string | null) => void;
  
  // Mutations
  sendMessage: (chatId: string, content: string) => void;
  createDirectChat: (userId: string, userName: string) => Chat;
  markAsRead: (chatId: string) => void;
}

const initialChats: Chat[] = [
  {
    id: 'chat1',
    type: 'direct',
    participantIds: ['current', '1'],
    name: 'Sarah Chen',
    lastMessage: {
      id: 'msg1',
      senderId: '1',
      content: 'Hey! Would love to connect about the React role.',
      timestamp: new Date(Date.now() - 3600000),
    },
    unreadCount: 1,
  },
  {
    id: 'chat2',
    type: 'direct',
    participantIds: ['current', '3'],
    name: 'Marcus Johnson',
    lastMessage: {
      id: 'msg2',
      senderId: 'current',
      content: 'Thanks for connecting! Let me know if you need any help.',
      timestamp: new Date(Date.now() - 86400000),
    },
    unreadCount: 0,
  },
  {
    id: 'chat3',
    type: 'community',
    participantIds: [],
    communityId: 'c1',
    name: 'React Developers Hub',
    lastMessage: {
      id: 'msg3',
      senderId: '1',
      content: 'Has anyone tried the new React 19 features?',
      timestamp: new Date(Date.now() - 7200000),
    },
    unreadCount: 5,
  },
];

const initialMessages: Record<string, Message[]> = {
  chat1: [
    {
      id: 'msg1-1',
      senderId: '1',
      content: 'Hi there! I noticed we matched. I see you have experience with TypeScript.',
      timestamp: new Date(Date.now() - 7200000),
    },
    {
      id: 'msg1-2',
      senderId: 'current',
      content: 'Hey Sarah! Yes, I love working with TypeScript. Have been using it for about 3 years now.',
      timestamp: new Date(Date.now() - 5400000),
    },
    {
      id: 'msg1',
      senderId: '1',
      content: 'Hey! Would love to connect about the React role.',
      timestamp: new Date(Date.now() - 3600000),
    },
  ],
  chat2: [
    {
      id: 'msg2-1',
      senderId: '3',
      content: 'Thanks for the match! Your portfolio looks amazing.',
      timestamp: new Date(Date.now() - 172800000),
    },
    {
      id: 'msg2',
      senderId: 'current',
      content: 'Thanks for connecting! Let me know if you need any help.',
      timestamp: new Date(Date.now() - 86400000),
    },
  ],
  chat3: [
    {
      id: 'msg3-1',
      senderId: '7',
      content: 'Welcome to the React Developers Hub! Feel free to introduce yourself.',
      timestamp: new Date(Date.now() - 86400000),
    },
    {
      id: 'msg3-2',
      senderId: '1',
      content: 'Great community! Looking forward to sharing knowledge.',
      timestamp: new Date(Date.now() - 43200000),
    },
    {
      id: 'msg3',
      senderId: '1',
      content: 'Has anyone tried the new React 19 features?',
      timestamp: new Date(Date.now() - 7200000),
    },
  ],
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chats: initialChats,
      messages: initialMessages,
      activeChat: null,

      getChat: (chatId) => {
        return get().chats.find(c => c.id === chatId);
      },

      getChatMessages: (chatId) => {
        return get().messages[chatId] || [];
      },

      setActiveChat: (chatId) => {
        set({ activeChat: chatId });
        if (chatId) {
          get().markAsRead(chatId);
        }
      },

      sendMessage: (chatId, content) => {
        const newMessage: Message = {
          id: `msg${Date.now()}`,
          senderId: 'current',
          content,
          timestamp: new Date(),
        };

        set((state) => ({
          messages: {
            ...state.messages,
            [chatId]: [...(state.messages[chatId] || []), newMessage],
          },
          chats: state.chats.map(c =>
            c.id === chatId ? { ...c, lastMessage: newMessage } : c
          ),
        }));
      },

      createDirectChat: (userId, userName) => {
        const existingChat = get().chats.find(
          c => c.type === 'direct' && c.participantIds.includes(userId)
        );
        
        if (existingChat) {
          return existingChat;
        }

        const newChat: Chat = {
          id: `chat${Date.now()}`,
          type: 'direct',
          participantIds: ['current', userId],
          name: userName,
          unreadCount: 0,
        };

        set((state) => ({
          chats: [newChat, ...state.chats],
          messages: { ...state.messages, [newChat.id]: [] },
        }));

        return newChat;
      },

      markAsRead: (chatId) => {
        set((state) => ({
          chats: state.chats.map(c =>
            c.id === chatId ? { ...c, unreadCount: 0 } : c
          ),
        }));
      },
    }),
    {
      name: 'skillswipe-chat-store',
    }
  )
);
