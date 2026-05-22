const authMiddleware = require('../../src/middleware/authMiddleware');
const { verifyToken } = require('../../src/utils/jwtHelper');
const prisma = require('../../src/utils/prisma');

jest.mock('../../src/utils/jwtHelper');
jest.mock('../../src/utils/prisma');

describe('authMiddleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test('401 jika tidak ada Authorization header', async () => {
    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Token tidak ada atau tidak valid',
    });
    expect(next).not.toHaveBeenCalled();
  });

  test('401 jika header tidak Bearer format', async () => {
    req.headers.authorization = 'Basic somehash';
    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('401 jika verifyToken gagal', async () => {
    req.headers.authorization = 'Bearer invalid-token';
    verifyToken.mockImplementation(() => {
      throw new Error('jwt malformed');
    });

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Sesi kedaluwarsa atau token tidak valid',
    });
  });

  test('401 jika decoded token tidak memiliki id', async () => {
    req.headers.authorization = 'Bearer valid-token';
    verifyToken.mockReturnValue({});

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('401 jika user tidak ditemukan di database', async () => {
    req.headers.authorization = 'Bearer valid-token';
    verifyToken.mockReturnValue({ id: 999 });
    prisma.user.findUnique.mockResolvedValue(null);

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Pengguna tidak ditemukan',
    });
  });

  test('men-set req.user dan panggil next jika sukses', async () => {
    req.headers.authorization = 'Bearer valid-token';
    const mockUser = {
      id: 1,
      username: 'testuser',
      email: 'test@test.com',
      avatar: null,
      isOnline: true,
      createdAt: new Date(),
    };
    verifyToken.mockReturnValue({ id: 1 });
    prisma.user.findUnique.mockResolvedValue(mockUser);

    await authMiddleware(req, res, next);

    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
