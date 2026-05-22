import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { useAuthStore } from '../../store/authStore';
import { Users } from 'lucide-react';
import Skeleton from '../ui/Skeleton';

export default function ChatWindow({ 
  currentRoom, 
  messages, 
  isLoadingMessages, 
  onSendMessage, 
  onTypingStart, 
  onTypingStop,
  typingUsers,
  onlineUsers
}) {
  const { user } = useAuthStore();
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const scrollToBottom = (instant = false) => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: instant ? 'instant' : 'smooth' 
    });
  };

  // Auto-scroll on new messages, but only if user is near bottom
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 200;
    
    if (isNearBottom || messages.length <= 1) {
      scrollToBottom(messages.length <= 1);
    }
  }, [messages]);

  // Scroll to bottom when typing users change
  useEffect(() => {
    if (typingUsers?.length > 0) {
      scrollToBottom();
    }
  }, [typingUsers]);

  // Skeleton loader for messages
  const MessageSkeleton = () => (
    <div className="space-y-6 p-4">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'} space-x-3 max-w-2xl ${i % 2 === 0 ? 'ml-auto' : ''}`}>
          {i % 2 !== 0 && <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />}
          <div className={`space-y-2 ${i % 2 === 0 ? 'items-end' : 'items-start'} flex flex-col`}>
            {i % 2 !== 0 && <Skeleton className="w-16 h-3" />}
            <Skeleton className={`h-10 rounded-2xl ${i % 3 === 0 ? 'w-64' : i % 3 === 1 ? 'w-48' : 'w-36'}`} />
          </div>
        </div>
      ))}
    </div>
  );

  if (!currentRoom) {
    return (
      <div className="flex-1 bg-gray-900/50 flex flex-col items-center justify-center text-gray-500">
        <div className="w-24 h-24 bg-gray-800/80 rounded-full flex items-center justify-center mb-6 border border-gray-700/50 shadow-2xl animate-fade-in">
          <Users className="w-12 h-12 text-gray-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-300 animate-fade-in">No Room Selected</h3>
        <p className="mt-2 text-sm max-w-xs text-center text-gray-500 animate-fade-in">
          Choose a room from the sidebar to start chatting, or create a new one to invite others.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0f172a] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gray-900/80 backdrop-blur-md border-b border-gray-800 flex justify-between items-center z-10">
        <div>
          <h2 className="text-xl font-bold text-gray-100">{currentRoom.name}</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {currentRoom.description || 'Welcome to the room'} 
            <span className="inline-flex items-center ml-2">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
              {onlineUsers.length} online
            </span>
          </p>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-6 scrollbar-thin"
      >
        {isLoadingMessages ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-3 animate-fade-in">
            <div className="w-20 h-20 bg-gray-800/80 rounded-full flex items-center justify-center border border-gray-700/30 shadow-lg">
              <span className="text-3xl">👋</span>
            </div>
            <p className="text-lg font-medium text-gray-400">No messages yet</p>
            <p className="text-sm text-gray-500">Be the first to say hello!</p>
          </div>
        ) : (
          <div className="flex flex-col space-y-1">
            {messages.map((msg, index) => {
              const showDateSeparator = index === 0 || 
                new Date(msg.createdAt).toDateString() !== new Date(messages[index - 1].createdAt).toDateString();
              
              return (
                <div key={msg.id || `temp-${index}`} className="animate-fade-in">
                  {showDateSeparator && (
                    <div className="flex justify-center my-6">
                      <span className="px-4 py-1.5 bg-gray-800/80 text-xs text-gray-400 rounded-full font-medium shadow-sm border border-gray-700/30">
                        {new Date(msg.createdAt).toLocaleDateString('id-ID', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </span>
                    </div>
                  )}
                  <MessageBubble 
                    message={msg} 
                    isOwnMessage={msg.user?.id === user?.id || msg.userId === user?.id} 
                  />
                </div>
              );
            })}
            
            {/* Typing Indicator */}
            {typingUsers && typingUsers.length > 0 && (
              <div className="flex items-center text-sm text-gray-400 mt-4 px-2 animate-fade-in">
                <div className="flex space-x-1 mr-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-typing-dot" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-typing-dot" style={{ animationDelay: '200ms' }} />
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-typing-dot" style={{ animationDelay: '400ms' }} />
                </div>
                <span className="italic">
                  {typingUsers.map(u => u.username).join(', ')} is typing...
                </span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <MessageInput 
        onSendMessage={onSendMessage} 
        onTypingStart={onTypingStart}
        onTypingStop={onTypingStop}
        disabled={!currentRoom}
      />
    </div>
  );
}
