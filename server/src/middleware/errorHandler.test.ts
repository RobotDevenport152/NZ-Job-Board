import { Request, Response } from 'express';
import { errorHandler } from './errorHandler';

function mockResponse(): Response {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('errorHandler', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('returns 422 for Mongoose ValidationError', () => {
    const res = mockResponse();
    const err = Object.assign(new Error('Path `email` is required'), { name: 'ValidationError' });

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Path `email` is required' });
  });

  it('returns 409 for Mongoose duplicate key error (code 11000)', () => {
    const res = mockResponse();
    const err = Object.assign(new Error('E11000 duplicate key'), { code: 11000 });

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Duplicate entry' });
  });

  it('returns 401 for JsonWebTokenError', () => {
    const res = mockResponse();
    const err = Object.assign(new Error('jwt malformed'), { name: 'JsonWebTokenError' });

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Invalid or expired token' });
  });

  it('returns 401 for TokenExpiredError', () => {
    const res = mockResponse();
    const err = Object.assign(new Error('jwt expired'), { name: 'TokenExpiredError' });

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Invalid or expired token' });
  });

  it('returns 500 and logs unrecognised errors', () => {
    const res = mockResponse();
    const err = new Error('Something exploded');

    errorHandler(err, {} as Request, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Internal server error' });
    expect(consoleErrorSpy).toHaveBeenCalledWith(err);
  });
});
