import { NextFunction, Request, Response } from 'express';
import * as authService from '../services/auth.service';

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password, role } = req.body as {
      email: string;
      password: string;
      role: 'candidate' | 'employer';
    };
    const data = await authService.register(email, password, role);
    res.status(201).json({ success: true, data });
  } catch (err) {
    const error = err as { code?: string; message: string };
    if (error.code === 'DUPLICATE_EMAIL') {
      res.status(409).json({ success: false, error: 'Email already registered' });
      return;
    }
    next(err);
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const data = await authService.login(email, password);
    res.status(200).json({ success: true, data });
  } catch (err) {
    const error = err as { code?: string; message: string };
    if (error.code === 'INVALID_CREDENTIALS') {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }
    next(err);
  }
};

export const meController = (req: Request, res: Response): void => {
  res.status(200).json({ success: true, data: req.user });
};
