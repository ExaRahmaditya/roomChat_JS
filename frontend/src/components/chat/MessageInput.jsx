import { useState, useRef, useEffect } from 'react';
import { Send, Smile } from 'lucide-react';

export default function MessageInput({ onSendMessage, onTypingStart, onTypingStop, disabled }) {
  const [message, setMessage] = useState('');
  const typingTimeoutRef = useRef(null);
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || disabled) return;
    
    onSendMessage(message.trim());
    setMessage('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      onTypingStop();
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    
    // Auto-grow textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px';
    }

    if (disabled) return;

    onTypingStart();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      onTypingStop();
    }, 1500);
  };

  // Auto-focus the textarea when not disabled
  useEffect(() => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-gray-900/80 backdrop-blur-sm border-t border-gray-800 flex items-end space-x-2">
      <button 
        type="button"
        disabled={disabled}
        className="p-2.5 text-gray-500 hover:text-gray-300 transition-colors disabled:opacity-30 rounded-lg hover:bg-gray-800"
      >
        <Smile className="w-5 h-5" />
      </button>
      
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleChange}
          disabled={disabled}
          placeholder={disabled ? "Select a room to start chatting" : "Type a message..."}
          className="w-full bg-gray-800/70 text-gray-100 border border-gray-700/50 rounded-2xl pl-4 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 resize-none overflow-hidden max-h-32 min-h-[48px] scrollbar-thin placeholder-gray-600 transition-all text-sm leading-relaxed"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
      </div>

      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-30 disabled:bg-gray-800 disabled:text-gray-600 transition-all flex-shrink-0 hover:shadow-lg hover:shadow-blue-500/20 active:scale-95"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}
