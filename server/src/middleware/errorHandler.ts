import { NextFunction, Request, Response } from 'express';

interface MongoServerError extends Error {
  code?: number;
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err.name === 'ValidationError') {
    res.status(422).json({ success: false, error: err.message });
    return;
  }

  if ((err as MongoServerError).code === 11000) {
    res.status(409).json({ success: false, error: 'Duplicate entry' });
    return;
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
    return;
  }

  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
};
