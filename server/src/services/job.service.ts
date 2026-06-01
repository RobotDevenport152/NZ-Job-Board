import { Types } from 'mongoose';
import { Job } from '../models/Job';
import { CreateJobInput, UpdateJobInput } from '../validators/job.validator';

export async function createJob(data: CreateJobInput, employerId: string) {
  return Job.create({ ...data, employerId: new Types.ObjectId(employerId) });
}

export async function getJobById(jobId: string) {
  if (!Types.ObjectId.isValid(jobId)) return null;
  return Job.findById(jobId);
}

export async function updateJob(jobId: string, data: UpdateJobInput, employerId: string) {
  if (!Types.ObjectId.isValid(jobId)) return null;
  const job = await Job.findById(jobId);
  if (!job) return null;
  if (job.employerId.toString() !== employerId) {
    throw Object.assign(new Error('Forbidden'), { code: 'FORBIDDEN' });
  }
  return Job.findByIdAndUpdate(jobId, data, { returnDocument: 'after', runValidators: true });
}

export async function deleteJob(jobId: string, employerId: string) {
  if (!Types.ObjectId.isValid(jobId)) return null;
  const job = await Job.findById(jobId);
  if (!job) return null;
  if (job.employerId.toString() !== employerId) {
    throw Object.assign(new Error('Forbidden'), { code: 'FORBIDDEN' });
  }
  return Job.findByIdAndUpdate(jobId, { status: 'closed' }, { returnDocument: 'after' });
}

export async function getEmployerJobs(employerId: string) {
  return Job.find({ employerId: new Types.ObjectId(employerId) }).sort({ createdAt: -1 });
}
