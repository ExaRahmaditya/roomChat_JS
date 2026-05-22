const userController = require('../../src/controllers/userController');
const prisma = require('../../src/utils/prisma');

jest.mock('../../src/utils/prisma');

describe('userController', () => {
  let req, res, next;

  beforeEach(() => {
    req = { user: { id: 1 }, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('updateProfile', () => {
    test('400 jika username kosong', async () => {
      req.body = { username: '' };
      await userController.updateProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Username wajib diisi' });
    });

    test('400 jika username sudah dipakai user lain', async () => {
      req.body = { username: 'existingUser' };
      prisma.user.findFirst.mockResolvedValue({ id: 2, username: 'existingUser' });

      await userController.updateProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Username sudah digunakan' });
    });

    test('200 update username berhasil', async () => {
      req.body = { username: 'newUsername' };
      prisma.user.findFirst.mockResolvedValue(null);
      const updatedUser = {
        id: 1,
        username: 'newUsername',
        email: 'user@test.com',
        avatar: null,
      };
      prisma.user.update.mockResolvedValue(updatedUser);

      await userController.updateProfile(req, res, next);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { username: 'newUsername', avatar: undefined },
        select: { id: true, username: true, email: true, avatar: true },
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Profil berhasil diupdate',
        user: updatedUser,
      });
    });

    test('200 update avatar berhasil', async () => {
      req.body = { username: 'user1', avatar: 'https://example.com/avatar.png' };
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.update.mockResolvedValue({
        id: 1,
        username: 'user1',
        email: 'user@test.com',
        avatar: 'https://example.com/avatar.png',
      });

      await userController.updateProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getOnlineUsers', () => {
    test('mengembalikan daftar user online', async () => {
      const onlineUsers = [
        { id: 1, username: 'user1', avatar: null },
        { id: 2, username: 'user2', avatar: null },
      ];
      prisma.user.findMany.mockResolvedValue(onlineUsers);

      await userController.getOnlineUsers(req, res, next);

      expect(prisma.user.findMany).toHaveBeenCalledWith({
        where: { isOnline: true },
        select: { id: true, username: true, avatar: true },
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ users: onlineUsers });
    });

    test('mengembalikan array kosong jika tidak ada user online', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      await userController.getOnlineUsers(req, res, next);

      expect(res.json).toHaveBeenCalledWith({ users: [] });
    });
  });
});
