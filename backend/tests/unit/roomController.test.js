const roomController = require('../../src/controllers/roomController');
const prisma = require('../../src/utils/prisma');

jest.mock('../../src/utils/prisma');

describe('roomController', () => {
  let req, res, next;

  beforeEach(() => {
    req = { user: { id: 1 }, params: {}, body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('getAllRooms', () => {
    test('mengembalikan daftar rooms dengan memberCount', async () => {
      const mockRooms = [
        {
          id: 1,
          name: 'General',
          description: 'Room umum',
          createdBy: 1,
          createdAt: new Date(),
          _count: { members: 5 },
        },
        {
          id: 2,
          name: 'Random',
          description: 'For fun',
          createdBy: 2,
          createdAt: new Date(),
          _count: { members: 3 },
        },
      ];
      prisma.room.findMany.mockResolvedValue(mockRooms);

      await roomController.getAllRooms(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        rooms: [
          { id: 1, name: 'General', description: 'Room umum', createdBy: 1, memberCount: 5, createdAt: mockRooms[0].createdAt },
          { id: 2, name: 'Random', description: 'For fun', createdBy: 2, memberCount: 3, createdAt: mockRooms[1].createdAt },
        ],
      });
    });

    test('mengembalikan array kosong jika tidak ada room', async () => {
      prisma.room.findMany.mockResolvedValue([]);

      await roomController.getAllRooms(req, res, next);

      expect(res.json).toHaveBeenCalledWith({ rooms: [] });
    });
  });

  describe('createRoom', () => {
    test('400 jika nama room kosong', async () => {
      req.body = { name: '' };
      await roomController.createRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Nama room wajib diisi' });
    });

    test('409 jika nama room sudah ada', async () => {
      req.body = { name: 'General' };
      prisma.room.findUnique.mockResolvedValue({ id: 1, name: 'General' });

      await roomController.createRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: 'Nama room sudah digunakan' });
    });

    test('201 membuat room dan auto-join creator', async () => {
      req.body = { name: 'New Room', description: 'Test' };
      prisma.room.findUnique.mockResolvedValue(null);
      const createdRoom = {
        id: 3,
        name: 'New Room',
        description: 'Test',
        createdBy: 1,
        createdAt: new Date(),
      };
      prisma.room.create.mockResolvedValue(createdRoom);

      await roomController.createRoom(req, res, next);

      expect(prisma.room.create).toHaveBeenCalledWith({
        data: {
          name: 'New Room',
          description: 'Test',
          createdBy: 1,
          members: { create: { userId: 1 } },
        },
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Room berhasil dibuat',
        room: {
          id: 3,
          name: 'New Room',
          description: 'Test',
          createdBy: 1,
          createdAt: createdRoom.createdAt,
        },
      });
    });
  });

  describe('getRoomDetail', () => {
    test('400 jika ID bukan angka', async () => {
      req.params.id = 'abc';
      await roomController.getRoomDetail(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'ID room tidak valid' });
    });

    test('404 jika room tidak ditemukan', async () => {
      req.params.id = '999';
      prisma.room.findUnique.mockResolvedValue(null);

      await roomController.getRoomDetail(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Room tidak ditemukan' });
    });

    test('200 mengembalikan detail room dengan members', async () => {
      req.params.id = '1';
      const mockRoom = {
        id: 1,
        name: 'General',
        description: 'Room umum',
        createdBy: 1,
        createdAt: new Date(),
        members: [
          { user: { id: 1, username: 'user1', avatar: null, isOnline: true } },
          { user: { id: 2, username: 'user2', avatar: null, isOnline: false } },
        ],
      };
      prisma.room.findUnique.mockResolvedValue(mockRoom);

      await roomController.getRoomDetail(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        id: 1,
        name: 'General',
        description: 'Room umum',
        createdBy: 1,
        members: [
          { id: 1, username: 'user1', avatar: null, isOnline: true },
          { id: 2, username: 'user2', avatar: null, isOnline: false },
        ],
        createdAt: mockRoom.createdAt,
      });
    });
  });

  describe('joinRoom', () => {
    test('400 jika ID bukan angka', async () => {
      req.params.id = 'abc';
      await roomController.joinRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    test('404 jika room tidak ada', async () => {
      req.params.id = '999';
      prisma.room.findUnique.mockResolvedValue(null);

      await roomController.joinRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    test('400 jika sudah member', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1, name: 'General' });
      prisma.roomMember.findUnique.mockResolvedValue({ id: 10, userId: 1, roomId: 1 });

      await roomController.joinRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Anda sudah bergabung di room ini' });
    });

    test('200 berhasil join room', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1, name: 'General' });
      prisma.roomMember.findUnique.mockResolvedValue(null);
      prisma.roomMember.create.mockResolvedValue({});

      await roomController.joinRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Berhasil bergabung ke room General',
      });
    });
  });

  describe('leaveRoom', () => {
    test('400 jika ID bukan angka', async () => {
      req.params.id = 'abc';
      await roomController.leaveRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    test('404 jika room tidak ada', async () => {
      req.params.id = '999';
      prisma.room.findUnique.mockResolvedValue(null);

      await roomController.leaveRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    test('400 jika bukan member', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1, name: 'General' });
      prisma.roomMember.findUnique.mockResolvedValue(null);

      await roomController.leaveRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Anda belum bergabung di room ini' });
    });

    test('200 berhasil leave room', async () => {
      req.params.id = '1';
      prisma.room.findUnique.mockResolvedValue({ id: 1, name: 'General' });
      prisma.roomMember.findUnique.mockResolvedValue({ id: 10, userId: 1, roomId: 1 });
      prisma.roomMember.delete.mockResolvedValue({});

      await roomController.leaveRoom(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Berhasil keluar dari room General',
      });
    });
  });
});
