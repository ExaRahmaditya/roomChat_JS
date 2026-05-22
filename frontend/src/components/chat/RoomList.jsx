import { useState, useEffect } from 'react';
import { Plus, Hash, Users, Loader2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { cn } from '../../utils/cn';
import Skeleton from '../ui/Skeleton';

export default function RoomList({ currentRoom, onSelectRoom }) {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.rooms);
    } catch (error) {
      toast.error('Gagal memuat daftar room');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    
    try {
      setIsCreating(true);
      const response = await api.post('/rooms', { name: newRoomName });
      toast.success('Room berhasil dibuat');
      setRooms([...rooms, { ...response.data.room, memberCount: 1 }]);
      setNewRoomName('');
      onSelectRoom(response.data.room);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal membuat room');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="w-full bg-gray-900 border-r border-gray-800 flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 flex items-center">
          <Hash className="w-5 h-5 mr-2 text-blue-400" />
          Rooms
        </h2>
      </div>

      <div className="p-4 border-b border-gray-800">
        <form onSubmit={handleCreateRoom} className="flex gap-2">
          <input
            type="text"
            placeholder="New room name..."
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 text-sm rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500"
          />
          <button
            type="submit"
            disabled={isCreating || !newRoomName.trim()}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
          >
            {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {isLoading ? (
          <div className="space-y-3 p-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center space-x-3 w-full p-2">
                <Skeleton className="w-5 h-5 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="w-4 h-4 rounded-full" />
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center p-4 text-gray-500 text-sm">
            Belum ada room tersedia. Buat sekarang!
          </div>
        ) : (
          rooms.map(room => (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room)}
              className={cn(
                "w-full text-left px-3 py-3 rounded-lg transition-all flex items-center justify-between group",
                currentRoom?.id === room.id 
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-gray-200 border border-transparent"
              )}
            >
              <div className="flex items-center truncate mr-2">
                <Hash className={cn(
                  "w-4 h-4 mr-2 flex-shrink-0",
                  currentRoom?.id === room.id ? "text-blue-400" : "text-gray-500 group-hover:text-gray-400"
                )} />
                <span className="truncate font-medium">{room.name}</span>
              </div>
              <div className="flex items-center text-xs text-gray-500 flex-shrink-0">
                <Users className="w-3 h-3 mr-1" />
                {room.memberCount || 0}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
