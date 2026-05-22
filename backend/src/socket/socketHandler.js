const { verifyToken } = require('../utils/jwtHelper');
const prisma = require('../utils/prisma');

const registerSocketHandler = (io) => {
  // Middleware to authenticate socket connections via JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = verifyToken(token);
      if (!decoded || !decoded.id) {
        return next(new Error('Authentication error: Invalid token'));
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          avatar: true,
        }
      });

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      // Mark user as online in database on successful connection
      await prisma.user.update({
        where: { id: user.id },
        data: { isOnline: true }
      });

      socket.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Verification failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`⚡ User connected: ${socket.user.username} (ID: ${socket.user.id}, Socket: ${socket.id})`);

    // Event: join_room
    socket.on('join_room', async ({ roomId }) => {
      try {
        const rId = parseInt(roomId);
        if (isNaN(rId)) return;

        // Verify if room exists
        const room = await prisma.room.findUnique({ where: { id: rId } });
        if (!room) {
          socket.emit('error', { message: 'Room tidak ditemukan' });
          return;
        }

        // Verify room membership
        const membership = await prisma.roomMember.findUnique({
          where: {
            userId_roomId: {
              userId: socket.user.id,
              roomId: rId
            }
          }
        });

        if (!membership) {
          socket.emit('error', { message: 'Anda bukan anggota room ini' });
          return;
        }

        const roomKey = `room_${rId}`;
        socket.join(roomKey);
        console.log(`🚪 User ${socket.user.username} joined room channel: ${roomKey}`);

        // Broadcast to other users in room that a user has joined
        socket.to(roomKey).emit('user_joined', {
          user: { id: socket.user.id, username: socket.user.username },
          roomId: rId
        });

        // Query and emit updated online users list in the room
        const onlineMembers = await prisma.roomMember.findMany({
          where: {
            roomId: rId,
            user: { isOnline: true }
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        const usersList = onlineMembers.map(m => m.user);
        io.to(roomKey).emit('online_users', {
          roomId: rId,
          users: usersList
        });
      } catch (err) {
        console.error(err);
        socket.emit('error', { message: 'Terjadi kesalahan saat masuk room' });
      }
    });

    // Event: leave_room
    socket.on('leave_room', async ({ roomId }) => {
      try {
        const rId = parseInt(roomId);
        if (isNaN(rId)) return;

        const roomKey = `room_${rId}`;
        socket.leave(roomKey);
        console.log(`🚪 User ${socket.user.username} left room channel: ${roomKey}`);

        // Broadcast to other users in room that user left
        socket.to(roomKey).emit('user_left', {
          user: { id: socket.user.id, username: socket.user.username },
          roomId: rId
        });

        // Query and emit updated online users list in the room
        const onlineMembers = await prisma.roomMember.findMany({
          where: {
            roomId: rId,
            user: {
              id: { not: socket.user.id },
              isOnline: true
            }
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        const usersList = onlineMembers.map(m => m.user);
        socket.to(roomKey).emit('online_users', {
          roomId: rId,
          users: usersList
        });
      } catch (err) {
        console.error(err);
      }
    });

    // Event: send_message
    socket.on('send_message', async ({ roomId, content }) => {
      try {
        const rId = parseInt(roomId);
        if (isNaN(rId) || !content || !content.trim()) return;

        // Verify membership
        const membership = await prisma.roomMember.findUnique({
          where: {
            userId_roomId: {
              userId: socket.user.id,
              roomId: rId
            }
          }
        });

        if (!membership) {
          socket.emit('error', { message: 'Anda bukan anggota room ini' });
          return;
        }

        // Save message to SQLite database
        const savedMessage = await prisma.message.create({
          data: {
            content,
            userId: socket.user.id,
            roomId: rId
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        });

        // Broadcast message to room
        const roomKey = `room_${rId}`;
        io.to(roomKey).emit('receive_message', {
          id: savedMessage.id,
          content: savedMessage.content,
          user: savedMessage.user,
          roomId: rId,
          createdAt: savedMessage.createdAt
        });
      } catch (err) {
        console.error(err);
        socket.emit('error', { message: 'Gagal mengirim pesan' });
      }
    });

    // Event: typing_start
    socket.on('typing_start', ({ roomId }) => {
      const rId = parseInt(roomId);
      if (isNaN(rId)) return;

      socket.to(`room_${rId}`).emit('user_typing', {
        user: { id: socket.user.id, username: socket.user.username },
        roomId: rId
      });
    });

    // Event: typing_stop
    socket.on('typing_stop', ({ roomId }) => {
      const rId = parseInt(roomId);
      if (isNaN(rId)) return;

      socket.to(`room_${rId}`).emit('user_stop_typing', {
        user: { id: socket.user.id, username: socket.user.username },
        roomId: rId
      });
    });

    // Event: disconnect
    socket.on('disconnect', async () => {
      console.log(`🔌 User disconnected: ${socket.user.username} (Socket: ${socket.id})`);
      try {
        // Set isOnline = false in database
        await prisma.user.update({
          where: { id: socket.user.id },
          data: { isOnline: false }
        });

        // Find all rooms this user is in
        const userRooms = await prisma.roomMember.findMany({
          where: { userId: socket.user.id }
        });

        // Notify each room about user's offline status
        for (const memberRecord of userRooms) {
          const rId = memberRecord.roomId;
          const roomKey = `room_${rId}`;

          socket.to(roomKey).emit('user_left', {
            user: { id: socket.user.id, username: socket.user.username },
            roomId: rId
          });

          // Emit updated online users list (excluding disconnected user)
          const onlineMembers = await prisma.roomMember.findMany({
            where: {
              roomId: rId,
              user: {
                id: { not: socket.user.id },
                isOnline: true
              }
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  avatar: true
                }
              }
            }
          });

          const usersList = onlineMembers.map(m => m.user);
          socket.to(roomKey).emit('online_users', {
            roomId: rId,
            users: usersList
          });
        }
      } catch (err) {
        console.error(err);
      }
    });
  });
};

module.exports = registerSocketHandler;
