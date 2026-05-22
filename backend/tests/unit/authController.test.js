const authController = require('../../src/controllers/authController');
const prisma = require('../../src/utils/prisma');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../../src/utils/jwtHelper');

jest.mock('../../src/utils/prisma');
jest.mock('../../src/utils/jwtHelper');
jest.mock('bcryptjs');

describe('authController', () => {
  let req, res, next;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  describe('register', () => {
    const validBody = {
      username: 'newuser',
      email: 'new@test.com',
      password: 'password123',
    };

    test('400 jika field kosong', async () => {
      req.body = { username: '', email: '', password: '' };
      await authController.register(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Username, email, dan password wajib diisi',
      });
    });

    test('400 jika email sudah digunakan', async () => {
      req.body = validBody;
      prisma.user.findFirst.mockResolvedValue({ id: 99, email: validBody.email });

      await authController.register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email atau username sudah digunakan',
      });
    });

    test('400 jika username sudah digunakan', async () => {
      req.body = validBody;
      prisma.user.findFirst.mockResolvedValue({ id: 99, username: validBody.username });

      await authController.register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    test('201 jika registrasi berhasil', async () => {
      req.body = validBody;
      prisma.user.findFirst.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue('somesalt');
      bcrypt.hash.mockResolvedValue('hashedpassword');

      const createdUser = {
        id: 1,
        username: validBody.username,
        email: validBody.email,
        avatar: null,
        password: 'hashedpassword',
        createdAt: new Date(),
      };
      prisma.user.create.mockResolvedValue(createdUser);
      generateToken.mockReturnValue('mock-token');

      await authController.register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Registrasi berhasil',
        user: {
          id: 1,
          username: validBody.username,
          email: validBody.email,
          avatar: null,
          createdAt: createdUser.createdAt,
        },
        token: 'mock-token',
      });
    });

    test('pass error ke next jika prisma throw', async () => {
      req.body = validBody;
      const dbError = new Error('DB down');
      prisma.user.findFirst.mockRejectedValue(dbError);

      await authController.register(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
    });
  });

  describe('login', () => {
    const validLogin = { email: 'user@test.com', password: 'password123' };

    test('400 jika field kosong', async () => {
      req.body = { email: '', password: '' };
      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email dan password wajib diisi',
      });
    });

    test('401 jika email tidak ditemukan', async () => {
      req.body = validLogin;
      prisma.user.findUnique.mockResolvedValue(null);

      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email atau password salah',
      });
    });

    test('401 jika password salah', async () => {
      req.body = validLogin;
      prisma.user.findUnique.mockResolvedValue({ id: 1, password: 'hashed' });
      bcrypt.compare.mockResolvedValue(false);

      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    test('200 jika login berhasil', async () => {
      req.body = validLogin;
      const user = {
        id: 1,
        username: 'testuser',
        email: validLogin.email,
        avatar: null,
        password: 'hashed',
        isOnline: false,
      };
      prisma.user.findUnique.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(true);
      prisma.user.update.mockResolvedValue({
        id: 1,
        username: 'testuser',
        email: validLogin.email,
        avatar: null,
      });
      generateToken.mockReturnValue('mock-token');

      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Login berhasil',
        user: {
          id: 1,
          username: 'testuser',
          email: validLogin.email,
          avatar: null,
        },
        token: 'mock-token',
      });
    });
  });

  describe('me', () => {
    test('mengembalikan req.user', async () => {
      const mockUser = { id: 1, username: 'testuser', email: 'test@test.com' };
      req.user = mockUser;

      await authController.me(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockUser);
    });

    test('pass error ke next jika throw', async () => {
      req.user = null;
      const err = new Error('No user');
      jest.spyOn(res, 'status').mockImplementation(() => { throw err; });

      await authController.me(req, res, next);
      expect(next).toHaveBeenCalled();
    });
  });
});
