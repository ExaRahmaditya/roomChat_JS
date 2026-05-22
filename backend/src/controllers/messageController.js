const prisma = require('../utils/prisma');

const getRoomMessages = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: 'ID room tidak valid' });
    }

    // Check if room exists
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room tidak ditemukan' });
    }

    // Check if user is a member of the room
    const isMember = await prisma.roomMember.findUnique({
      where: {
        userId_roomId: {
          userId: req.user.id,
          roomId: roomId
        }
      }
    });

    if (!isMember) {
      return res.status(403).json({ error: 'Anda tidak memiliki akses ke room ini' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const skip = (page - 1) * limit;

    const total = await prisma.message.count({
      where: { roomId }
    });

    const messages = await prisma.message.findMany({
      where: { roomId },
      skip: skip,
      take: limit,
      orderBy: {
        createdAt: 'desc'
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

    // Format to chronological order (oldest first)
    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      content: msg.content,
      createdAt: msg.createdAt,
      user: msg.user
    })).reverse();

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      messages: formattedMessages,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRoomMessages
};
