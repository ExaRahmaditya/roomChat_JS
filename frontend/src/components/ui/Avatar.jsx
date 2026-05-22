import { cn } from '../../utils/cn';
import OnlineIndicator from './OnlineIndicator';

export default function Avatar({ user, size = 'md', showStatus = false, className }) {
  const getInitials = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl'
  };

  // Generate a consistent color based on username
  const getAvatarColor = (name) => {
    if (!name) return 'bg-gray-600';
    const colors = [
      'bg-red-500', 'bg-orange-500', 'bg-amber-500', 
      'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 
      'bg-cyan-500', 'bg-blue-500', 'bg-indigo-500', 
      'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  return (
    <div className={cn("relative inline-block", className)}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user?.username || 'User avatar'}
          className={cn("rounded-full object-cover", sizeClasses[size])}
        />
      ) : (
        <div 
          className={cn(
            "flex items-center justify-center rounded-full text-white font-bold", 
            getAvatarColor(user?.username),
            sizeClasses[size]
          )}
        >
          {getInitials(user?.username)}
        </div>
      )}
      
      {showStatus && user && (
        <div className="absolute bottom-0 right-0 transform translate-x-1/4 translate-y-1/4">
          <OnlineIndicator isOnline={user.isOnline} />
        </div>
      )}
    </div>
  );
}
