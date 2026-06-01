import { NextFunction, Request, Response } from 'express';
import * as jobService from '../services/job.service';
import { CreateJobInput, UpdateJobInput } from '../validators/job.validator';

export const createJobController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const job = await jobService.createJob(req.body as CreateJobInput, req.user!.userId);
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
};

export const getJobByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const job = await jobService.getJobById(String(req.params.id));
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }
    res.status(200).json({ success: true, data: job });
  } catch (err) {
    next(err);
  }
};

export const updateJobController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const job = await jobService.updateJob(String(req.params.id), req.body as UpdateJobInput, req.user!.userId);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }
    res.status(200).json({ success: true, data: job });
  } catch (err) {
    const error = err as { code?: string };
    if (error.code === 'FORBIDDEN') {
      res.status(403).json({ success: false, error: 'Forbidden: not your job posting' });
      return;
    }
    next(err);
  }
};

export const deleteJobController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const job = await jobService.deleteJob(String(req.params.id), req.user!.userId);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job not found' });
      return;
    }
    res.status(200).json({ success: true, data: job });
  } catch (err) {
    const error = err as { code?: string };
    if (error.code === 'FORBIDDEN') {
      res.status(403).json({ success: false, error: 'Forbidden: not your job posting' });
      return;
    }
    next(err);
  }
};

export const getEmployerJobsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const jobs = await jobService.getEmployerJobs(req.user!.userId);
    res.status(200).json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
};
