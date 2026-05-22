import { cn } from '../../utils/cn';
import Avatar from '../ui/Avatar';

export default function MessageBubble({ message, isOwnMessage }) {
  // Format timestamp (e.g., 14:30)
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(message.createdAt));

  return (
    <div className={cn("flex w-full mt-3 space-x-3 max-w-2xl group", isOwnMessage ? "ml-auto justify-end" : "")}>
      {!isOwnMessage && (
        <div className="flex-shrink-0 mt-auto">
          <Avatar user={message.user} size="sm" />
        </div>
      )}
      
      <div className={cn("flex flex-col", isOwnMessage ? "items-end" : "items-start")}>
        {!isOwnMessage && (
          <span className="text-xs text-gray-400 mb-1 ml-1 font-medium">
            {message.user?.username}
          </span>
        )}
        
        <div 
          className={cn(
            "relative px-4 py-2.5 rounded-2xl text-sm shadow-sm transition-shadow hover:shadow-md",
            isOwnMessage 
              ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-md" 
              : "bg-gray-800/80 text-gray-100 rounded-bl-md border border-gray-700/40"
          )}
        >
          <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
          <div 
            className={cn(
              "text-[10px] mt-1 text-right opacity-50",
              isOwnMessage ? "text-blue-200" : "text-gray-400"
            )}
          >
            {timeStr}
          </div>
        </div>
      </div>
    </div>
  );
}
