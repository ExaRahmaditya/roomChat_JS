import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSocket } from '../hooks/useSocket';

// Components
import RoomList from '../components/chat/RoomList';
import ChatWindow from '../components/chat/ChatWindow';
import Avatar from '../components/ui/Avatar';

export default function ChatPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();
  
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  
  // Real-time states
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  
  // Mobile responsive states
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // Ref to keep track of the current room ID inside socket listeners
  const currentRoomIdRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleSelectRoom = async (room) => {
    // If leaving a room, emit leave_room
    if (currentRoom && currentRoom.id !== room.id && socket) {
      socket.emit('leave_room', { roomId: currentRoom.id });
    }

    setCurrentRoom(room);
    currentRoomIdRef.current = room.id;
    setMessages([]);
    setIsLoadingMessages(true);
    setTypingUsers([]);
    setShowMobileSidebar(false); // Hide sidebar on mobile when room selected
    
    try {
      // Auto-join room if not already a member
      try {
        await api.post(`/rooms/${room.id}/join`);
      } catch (joinErr) {
        if (joinErr.response?.status !== 400) throw joinErr;
      }

      // Fetch messages history via REST
      const response = await api.get(`/rooms/${room.id}/messages`);
      setMessages(response.data.messages);
      
      // Join room via socket
      if (socket) {
        socket.emit('join_room', { roomId: room.id });
      }
    } catch (error) {
      toast.error('Failed to load room messages');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleSendMessage = (content) => {
    if (!currentRoom || !socket) return;
    
    socket.emit('send_message', {
      roomId: currentRoom.id,
      content
    });
  };

  const handleTypingStart = () => {
    if (socket && currentRoom) {
      socket.emit('typing_start', { roomId: currentRoom.id });
    }
  };

  const handleTypingStop = () => {
    if (socket && currentRoom) {
      socket.emit('typing_stop', { roomId: currentRoom.id });
    }
  };

  // Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    const onReceiveMessage = (message) => {
      if (currentRoomIdRef.current === message.roomId) {
        setMessages((prev) => [...prev, message]);
      } else {
        toast(`New message in room ${message.roomId}`, { icon: '💬' });
      }
    };

    const onOnlineUsers = (data) => {
      setOnlineUsers(data.users);
    };

    const onUserJoined = (data) => {
      toast(`${data.user.username} entered the room`, { icon: '🚪' });
    };
    const onUserLeft = (data) => {
      toast(`${data.user.username} left the room`, { icon: '🚪' });
      setTypingUsers((prev) => prev.filter(u => u.id !== data.user.id));
    };

    const onUserTyping = (data) => {
      setTypingUsers((prev) => {
        if (!prev.find(u => u.id === data.user.id)) {
          return [...prev, data.user];
        }
        return prev;
      });
    };

    const onUserStopTyping = (data) => {
      setTypingUsers((prev) => prev.filter(u => u.id !== data.user.id));
    };

    socket.on('receive_message', onReceiveMessage);
    socket.on('online_users', onOnlineUsers);
    socket.on('user_joined', onUserJoined);
    socket.on('user_left', onUserLeft);
    socket.on('user_typing', onUserTyping);
    socket.on('user_stop_typing', onUserStopTyping);

    return () => {
      socket.off('receive_message', onReceiveMessage);
      socket.off('online_users', onOnlineUsers);
      socket.off('user_joined', onUserJoined);
      socket.off('user_left', onUserLeft);
      socket.off('user_typing', onUserTyping);
      socket.off('user_stop_typing', onUserStopTyping);
    };
  }, [socket]);

  return (
    <div className="flex h-screen bg-[#0f172a] overflow-hidden text-gray-100 relative">
      
      {/* Mobile Top Navigation (only visible on small screens) */}
      <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-gray-900/90 backdrop-blur-md border-b border-gray-800 z-30 flex items-center justify-between px-4">
        {currentRoom ? (
          <button 
            onClick={() => setCurrentRoom(null)}
            className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        ) : (
          <div className="w-6" /> // spacer
        )}
        
        <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 text-lg">
          {currentRoom ? currentRoom.name : 'WES Chat'}
        </span>
        
        <button 
          onClick={() => setShowMobileSidebar(!showMobileSidebar)}
          className="p-2 -mr-2 text-gray-400 hover:text-white transition-colors"
        >
          {showMobileSidebar ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Global Sidebar (Hidden on mobile unless toggled) */}
      <div className={`
        ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0 transition-transform absolute md:relative z-40 h-full
        w-20 bg-gray-950 flex flex-col items-center py-6 border-r border-gray-800 flex-shrink-0
        mt-16 md:mt-0
      `}>
        <div className="flex-1 hidden md:block">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-8 cursor-pointer hover:scale-105 transition-transform">
            <span className="font-extrabold text-xl text-white">W</span>
          </div>
        </div>
        
        <div className="space-y-4 flex flex-col items-center relative">
          <div className="relative">
            <Avatar user={{ ...user, isOnline: isConnected }} size="md" showStatus={true} className="cursor-pointer hover:ring-2 hover:ring-blue-500 rounded-full transition-all" />
            {!isConnected && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-gray-950 rounded-full" title="Socket Disconnected"></span>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className="w-12 h-12 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-colors"
            title="Logout"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Room List Column (Hidden on mobile if a room is active) */}
      <div className={`
        ${currentRoom ? 'hidden md:flex' : 'flex'}
        flex-col flex-1 md:flex-none md:w-72 mt-16 md:mt-0
      `}>
        <RoomList 
          currentRoom={currentRoom} 
          onSelectRoom={handleSelectRoom} 
        />
      </div>

      {/* Main Chat Window (Hidden on mobile if NO room is active) */}
      <div className={`
        ${!currentRoom ? 'hidden md:flex' : 'flex'}
        flex-1 flex-col overflow-hidden mt-16 md:mt-0 relative
      `}>
        {/* Mobile Header Cover to prevent underlying content overlapping transparent areas */}
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-gray-900 pointer-events-none z-0" />
        
        <ChatWindow 
          currentRoom={currentRoom}
          messages={messages}
          isLoadingMessages={isLoadingMessages}
          onSendMessage={handleSendMessage}
          onTypingStart={handleTypingStart}
          onTypingStop={handleTypingStop}
          typingUsers={typingUsers}
          onlineUsers={onlineUsers}
        />
      </div>
      
    </div>
  );
}
