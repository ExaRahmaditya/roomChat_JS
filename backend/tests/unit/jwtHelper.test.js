const jwt = require('jsonwebtoken');
const { generateToken, verifyToken } = require('../../src/utils/jwtHelper');

const JWT_SECRET = 'super_secret_wes_chat_key_2026';

describe('jwtHelper', () => {
  describe('generateToken', () => {
    test('menghasilkan token dengan payload id yang benar', () => {
      const token = generateToken(42);
      const decoded = jwt.verify(token, JWT_SECRET);
      expect(decoded.id).toBe(42);
    });

    test('token memiliki expiry 7d', () => {
      const token = generateToken(1);
      const decoded = jwt.verify(token, JWT_SECRET);
      const sevenDays = 7 * 24 * 60 * 60;
      expect(decoded.exp - decoded.iat).toBeCloseTo(sevenDays, -1);
    });

    test('token untuk user berbeda menghasilkan token berbeda', () => {
      const t1 = generateToken(1);
      const t2 = generateToken(2);
      expect(t1).not.toBe(t2);
    });
  });

  describe('verifyToken', () => {
    test('mengembalikan decoded payload untuk token valid', () => {
      const token = generateToken(99);
      const decoded = verifyToken(token);
      expect(decoded.id).toBe(99);
    });

    test('melempar error untuk token invalid', () => {
      expect(() => verifyToken('invalid-token')).toThrow();
    });

    test('melempar error untuk token expired', () => {
      const expiredToken = jwt.sign({ id: 1 }, JWT_SECRET, { expiresIn: '0s' });
      expect(() => verifyToken(expiredToken)).toThrow();
    });
  });
});
