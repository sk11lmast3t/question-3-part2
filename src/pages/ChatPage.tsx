import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, MessageCircle, Users, Info } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { chatService } from '@/services/chatService';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const ChatPage = () => {
  const navigate = useNavigate();
  const { chats, activeChat, setActiveChat, getChatMessages, sendMessage } = useChatStore();
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChatData = chats.find((c) => c.id === activeChat);
  const messages = activeChat ? getChatMessages(activeChat) : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeChat) return;
    
    await chatService.sendMessage(activeChat, messageInput.trim());
    setMessageInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Chat List View
  if (!activeChat) {
    return (
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40 px-4 py-4">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            <h1 className="text-xl font-bold text-foreground">Messages</h1>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Info className="w-3 h-3" />
              Coming Soon
            </Badge>
          </div>
        </header>

        <div className="max-w-lg mx-auto">
          {chats.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={MessageCircle}
                title="No messages yet"
                description="Start matching with professionals to begin chatting!"
                action={{
                  label: 'Start Discovering',
                  onClick: () => navigate('/discover'),
                }}
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {chats.map((chat, index) => (
                <motion.button
                  key={chat.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setActiveChat(chat.id)}
                  className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0',
                    chat.type === 'community' ? 'bg-accent/20' : 'bg-primary/20'
                  )}>
                    {chat.type === 'community' ? (
                      <Users className="w-6 h-6 text-accent" />
                    ) : (
                      <span className="font-bold text-primary">
                        {chat.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground truncate">{chat.name}</span>
                      {chat.lastMessage && (
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {formatTime(chat.lastMessage.timestamp)}
                        </span>
                      )}
                    </div>
                    {chat.lastMessage && (
                      <p className="text-sm text-muted-foreground truncate">
                        {chat.lastMessage.senderId === 'current' ? 'You: ' : ''}
                        {chat.lastMessage.content}
                      </p>
                    )}
                  </div>
                  {chat.unreadCount > 0 && (
                    <span className="w-6 h-6 bg-accent text-accent-foreground text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                      {chat.unreadCount > 9 ? '9+' : chat.unreadCount}
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Chat Conversation View
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border z-40">
        <div className="flex items-center gap-4 px-4 py-4 max-w-lg mx-auto">
          <button onClick={() => setActiveChat(null)} className="p-2 -ml-2 hover:bg-muted rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
            activeChatData?.type === 'community' ? 'bg-accent/20' : 'bg-primary/20'
          )}>
            {activeChatData?.type === 'community' ? (
              <Users className="w-5 h-5 text-accent" />
            ) : (
              <span className="text-sm font-bold text-primary">
                {activeChatData?.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-foreground truncate">{activeChatData?.name}</h1>
            <p className="text-xs text-muted-foreground">
              {activeChatData?.type === 'community' ? 'Community Chat' : 'Direct Message'}
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 max-w-lg mx-auto w-full">
        <div className="space-y-4">
          {messages.map((message, index) => {
            const isOwn = message.senderId === 'current';
            
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}
              >
                <div
                  className={cn(
                    'max-w-[80%] px-4 py-2 rounded-2xl',
                    isOwn
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-muted text-foreground rounded-bl-md'
                  )}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className={cn(
                    'text-[10px] mt-1',
                    isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  )}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </motion.div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-background border-t border-border p-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Input
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 h-11"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!messageInput.trim()}
            className="btn-gradient-primary h-11 w-11 p-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
