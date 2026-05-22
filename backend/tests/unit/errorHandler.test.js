const errorHandler = require('../../src/middleware/errorHandler');

describe('errorHandler middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  test('mengembalikan status 500 untuk error tanpa statusCode', () => {
    const err = new Error('Something broke');
    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Something broke',
      code: 'INTERNAL_SERVER_ERROR',
    });
  });

  test('mengembalikan custom statusCode jika ada', () => {
    const err = new Error('Not Found');
    err.statusCode = 404;
    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('mengembalikan custom code jika ada', () => {
    const err = new Error('Validation failed');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    errorHandler(err, req, res, next);

    expect(res.json).toHaveBeenCalledWith({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
    });
  });

  test('mencetak stack trace ke console.error', () => {
    const err = new Error('Debug me');
    errorHandler(err, req, res, next);
    expect(console.error).toHaveBeenCalledWith(err.stack);
  });
});
