import { NextFunction, Request, Response } from 'express';
import * as profileService from '../services/profile.service';
import { UpsertProfileInput } from '../validators/profile.validator';

export const upsertProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await profileService.upsertProfile(req.user!.userId, req.body as UpsertProfileInput);
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};

export const getMyProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await profileService.getProfileByUserId(req.user!.userId);
    if (!profile) {
      res.status(404).json({ success: false, error: 'Profile not found' });
      return;
    }
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};

export const getProfileByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await profileService.getProfileById(String(req.params.id));
    if (!profile) {
      res.status(404).json({ success: false, error: 'Profile not found' });
      return;
    }
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
};
