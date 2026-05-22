import { cn } from '../../utils/cn';

export default function OnlineIndicator({ isOnline, className }) {
  return (
    <span className="relative flex h-3 w-3">
      {isOnline && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
      )}
      <span 
        className={cn(
          "relative inline-flex rounded-full h-3 w-3 border-2 border-[#1e293b]",
          isOnline ? "bg-green-500" : "bg-gray-500",
          className
        )}
      ></span>
    </span>
  );
}
