// API abstraction layer for chat operations

import { useChatStore } from '../store/chatStore';
import type { Chat, Message } from '../store/chatStore';

export const chatService = {
  getChats: async (): Promise<Chat[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return useChatStore.getState().chats;
  },

  getChatMessages: async (chatId: string): Promise<Message[]> => {
    await new Promise(resolve => setTimeout(resolve, 150));
    return useChatStore.getState().getChatMessages(chatId);
  },

  sendMessage: async (chatId: string, content: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    useChatStore.getState().sendMessage(chatId, content);
    return { success: true };
  },

  createDirectChat: async (userId: string, userName: string): Promise<Chat> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return useChatStore.getState().createDirectChat(userId, userName);
  },

  markAsRead: async (chatId: string): Promise<{ success: boolean }> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    useChatStore.getState().markAsRead(chatId);
    return { success: true };
  },
};
