import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

interface JwtTokenPayload {
  userId: string;
  role: 'candidate' | 'employer';
}

export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as JwtTokenPayload;
    req.user = { userId: payload.userId, role: payload.role };
  } catch {
    // Invalid token — treat as unauthenticated, don't block the request
  }
  next();
};
