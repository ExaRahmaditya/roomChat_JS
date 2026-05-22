const prisma = require('../utils/prisma');

const updateProfile = async (req, res, next) => {
  try {
    const { username, avatar } = req.body;
    const userId = req.user.id;

    if (!username) {
      return res.status(400).json({ error: 'Username wajib diisi' });
    }

    // Check if username is already taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        username: username,
        NOT: { id: userId }
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Username sudah digunakan' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { username, avatar },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true
      }
    });

    return res.status(200).json({
      message: 'Profil berhasil diupdate',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

const getOnlineUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { isOnline: true },
      select: {
        id: true,
        username: true,
        avatar: true
      }
    });

    return res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  getOnlineUsers
};
