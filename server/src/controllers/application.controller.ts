import { NextFunction, Request, Response } from 'express';
import * as applicationService from '../services/application.service';
import { EligibilityError } from '../services/application.service';
import { Job } from '../models/Job';
import { SubmitApplicationInput } from '../validators/application.validator';

export const submitApplicationController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { jobId, coverNote } = req.body as SubmitApplicationInput;
    const application = await applicationService.submitApplication(jobId, req.user!.userId, coverNote);
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    if (err instanceof EligibilityError) {
      res.status(403).json({ success: false, error: err.reason });
      return;
    }
    const error = err as { code?: string };
    if (error.code === 'NOT_FOUND') {
      res.status(404).json({ success: false, error: (err as Error).message });
      return;
    }
    if (error.code === 'NO_PROFILE') {
      res.status(400).json({ success: false, error: (err as Error).message });
      return;
    }
    if (error.code === 'DUPLICATE_APPLICATION') {
      res.status(409).json({ success: false, error: 'Already applied' });
      return;
    }
    next(err);
  }
};

export const getCandidateApplicationsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const applications = await applicationService.getCandidateApplications(req.user!.userId);
    res.status(200).json({ success: true, data: applications });
  } catch (err) {
    next(err);
  }
};

export const getJobApplicationsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const jobId = String(req.params.jobId);
    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }
    if (String(job.employerId) !== req.user!.userId) {
      res.status(403).json({ success: false, error: 'Forbidden: not your job posting' });
      return;
    }
    const applications = await applicationService.getJobApplications(jobId);
    res.status(200).json({ success: true, data: applications });
  } catch (err) {
    next(err);
  }
};
