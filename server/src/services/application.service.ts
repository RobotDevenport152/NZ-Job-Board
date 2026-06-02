import { Types } from 'mongoose';
import { Application, IApplication } from '../models/Application';
import { Job } from '../models/Job';
import { checkEligibility } from './eligibility.service';
import { getProfileByUserId } from './profile.service';

export class EligibilityError extends Error {
  constructor(public reason: string) {
    super(reason);
    this.name = 'EligibilityError';
  }
}

export async function submitApplication(
  jobId: string,
  candidateUserId: string,
  coverNote?: string
): Promise<IApplication> {
  const job = await Job.findById(Types.ObjectId.isValid(jobId) ? jobId : null);
  if (!job || job.status === 'closed') {
    throw Object.assign(new Error('Job not found or is closed'), { code: 'NOT_FOUND' });
  }

  const profile = await getProfileByUserId(candidateUserId);
  if (!profile) {
    throw Object.assign(new Error('Candidate profile is required before applying'), { code: 'NO_PROFILE' });
  }

  const result = checkEligibility(job.visaEligibility, profile.visaStatus);
  if (!result.eligible) {
    throw new EligibilityError(result.reason!);
  }

  try {
    return await Application.create({
      jobId:                  new Types.ObjectId(jobId),
      candidateId:            new Types.ObjectId(candidateUserId),
      eligibilityCheckPassed: true,
      coverNote,
    });
  } catch (err) {
    const error = err as { code?: number };
    if (error.code === 11000) {
      throw Object.assign(new Error('You have already applied to this job'), { code: 'DUPLICATE_APPLICATION' });
    }
    throw err;
  }
}

export async function getCandidateApplications(candidateUserId: string): Promise<IApplication[]> {
  return Application.find({ candidateId: new Types.ObjectId(candidateUserId) })
    .populate('jobId')
    .sort({ appliedAt: -1 });
}

export async function getJobApplications(jobId: string): Promise<IApplication[]> {
  return Application.find({ jobId: new Types.ObjectId(jobId) })
    .populate('candidateId', 'email')
    .sort({ appliedAt: -1 });
}
