import { NextFunction, Request, Response } from 'express';

export const requireRole =
  (role: 'candidate' | 'employer') =>
  (req: Request, res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      res.status(403).json({ success: false, error: 'Forbidden: wrong role' });
      return;
    }
    next();
  };
