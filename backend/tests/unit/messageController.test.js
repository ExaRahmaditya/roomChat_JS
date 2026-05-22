const messageController = require('../../src/controllers/messageController');
const prisma = require('../../src/utils/prisma');

jest.mock('../../src/utils/prisma');

describe('messageController', () => {
  let req, res, next;

  beforeEach(() => {
    req = { user: { id: 1 }, params: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getRoomMessages', () => {
    test('400 jika ID room bukan angka', async () => {
      req.params.id = 'abc';
      await messageController.getRoomMessages(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'ID room tidak valid' });
    });

    test('404 jika room tidak ditemukan', async () => {
      req.params.id = '999';
      prisma.room.findUnique.mockResolvedValue(null);

      await messageController.getRoomMessages(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Room tidak ditemukan' });
    });

    test('403 jika user bukan member', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1 });
      prisma.roomMember.findUnique.mockResolvedValue(null);

      await messageController.getRoomMessages(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Anda tidak memiliki akses ke room ini',
      });
    });

    test('200 mengembalikan messages dengan pagination', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1 });
      prisma.roomMember.findUnique.mockResolvedValue({ id: 10, userId: 1, roomId: 1 });

      const now = new Date();
      const messages = [
        { id: 2, content: 'Second', createdAt: new Date(now.getTime() + 1000), user: { id: 2, username: 'user2', avatar: null } },
        { id: 1, content: 'First', createdAt: now, user: { id: 1, username: 'user1', avatar: null } },
      ];

      prisma.message.count.mockResolvedValue(2);
      prisma.message.findMany.mockResolvedValue(messages);

      await messageController.getRoomMessages(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        messages: [
          { id: 1, content: 'First', createdAt: now, user: { id: 1, username: 'user1', avatar: null } },
          { id: 2, content: 'Second', createdAt: new Date(now.getTime() + 1000), user: { id: 2, username: 'user2', avatar: null } },
        ],
        pagination: {
          page: 1,
          limit: 30,
          total: 2,
          totalPages: 1,
        },
      });
    });

    test('mendukung custom page dan limit', async () => {
      req.params.id = '1';
      req.query = { page: '2', limit: '10' };

      prisma.room.findUnique.mockResolvedValue({ id: 1 });
      prisma.roomMember.findUnique.mockResolvedValue({ id: 10, userId: 1, roomId: 1 });
      prisma.message.count.mockResolvedValue(25);
      prisma.message.findMany.mockResolvedValue([]);

      await messageController.getRoomMessages(req, res, next);

      expect(prisma.message.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 10,
        })
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: { page: 2, limit: 10, total: 25, totalPages: 3 },
        })
      );
    });

    test('mengembalikan array kosong jika tidak ada pesan', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1 });
      prisma.roomMember.findUnique.mockResolvedValue({ id: 10, userId: 1, roomId: 1 });
      prisma.message.count.mockResolvedValue(0);
      prisma.message.findMany.mockResolvedValue([]);

      await messageController.getRoomMessages(req, res, next);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [],
          pagination: { page: 1, limit: 30, total: 0, totalPages: 0 },
        })
      );
    });
  });
});
