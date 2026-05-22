const prisma = require('../utils/prisma');

const getAllRooms = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        _count: {
          select: { members: true }
        }
      }
    });

    const formattedRooms = rooms.map(room => ({
      id: room.id,
      name: room.name,
      description: room.description,
      createdBy: room.createdBy,
      memberCount: room._count.members,
      createdAt: room.createdAt
    }));

    return res.status(200).json({ rooms: formattedRooms });
  } catch (error) {
    next(error);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({ error: 'Nama room wajib diisi' });
    }

    // Check if room name already exists
    const existingRoom = await prisma.room.findUnique({
      where: { name }
    });

    if (existingRoom) {
      return res.status(409).json({ error: 'Nama room sudah digunakan' });
    }

    // Create room and automatically join as creator
    const room = await prisma.room.create({
      data: {
        name,
        description,
        createdBy: userId,
        members: {
          create: {
            userId: userId
          }
        }
      }
    });

    return res.status(201).json({
      message: 'Room berhasil dibuat',
      room: {
        id: room.id,
        name: room.name,
        description: room.description,
        createdBy: room.createdBy,
        createdAt: room.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRoomDetail = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: 'ID room tidak valid' });
    }

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                isOnline: true
              }
            }
          }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room tidak ditemukan' });
    }

    const formattedMembers = room.members.map(m => m.user);

    return res.status(200).json({
      id: room.id,
      name: room.name,
      description: room.description,
      createdBy: room.createdBy,
      members: formattedMembers,
      createdAt: room.createdAt
    });
  } catch (error) {
    next(error);
  }
};

const joinRoom = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id);
    const userId = req.user.id;

    if (isNaN(roomId)) {
      return res.status(400).json({ error: 'ID room tidak valid' });
    }

    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room tidak ditemukan' });
    }

    // Check if already a member
    const existingMember = await prisma.roomMember.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId
        }
      }
    });

    if (existingMember) {
      return res.status(400).json({ error: 'Anda sudah bergabung di room ini' });
    }

    await prisma.roomMember.create({
      data: {
        userId,
        roomId
      }
    });

    return res.status(200).json({
      message: `Berhasil bergabung ke room ${room.name}`
    });
  } catch (error) {
    next(error);
  }
};

const leaveRoom = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id);
    const userId = req.user.id;

    if (isNaN(roomId)) {
      return res.status(400).json({ error: 'ID room tidak valid' });
    }

    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room tidak ditemukan' });
    }

    // Check if actually a member
    const existingMember = await prisma.roomMember.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId
        }
      }
    });

    if (!existingMember) {
      return res.status(400).json({ error: 'Anda belum bergabung di room ini' });
    }

    await prisma.roomMember.delete({
      where: {
        userId_roomId: {
          userId,
          roomId
        }
      }
    });

    return res.status(200).json({
      message: `Berhasil keluar dari room ${room.name}`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRooms,
  createRoom,
  getRoomDetail,
  joinRoom,
  leaveRoom
};
