import { z } from 'zod';
import { VisaEligibility } from '../types/visa';

const salaryRefine = (data: { salaryMin?: number; salaryMax?: number }) => {
  if (data.salaryMin !== undefined && data.salaryMax !== undefined) {
    return data.salaryMax >= data.salaryMin;
  }
  return true;
};

const salaryRefineOpts = {
  message: 'salaryMax must be greater than or equal to salaryMin',
  path: ['salaryMax'],
};

const JobBaseSchema = z.object({
  title:           z.string().min(3).max(120),
  description:     z.string().min(20).max(5000),
  company:         z.string().min(2).max(100),
  location:        z.string().min(2).max(100),
  salaryMin:       z.number().positive().optional(),
  salaryMax:       z.number().positive().optional(),
  remote:          z.boolean().default(false),
  skills:          z.array(z.string()).max(20).default([]),
  experienceLevel: z.enum(['graduate', 'junior', 'mid', 'senior']),
  visaEligibility: z.enum([
    VisaEligibility.NZ_CITIZEN_PR,
    VisaEligibility.WORK_VISA,
    VisaEligibility.SPONSORSHIP,
    VisaEligibility.OPEN,
  ]),
});

export const CreateJobSchema = JobBaseSchema.refine(salaryRefine, salaryRefineOpts);
export const UpdateJobSchema = JobBaseSchema.partial().refine(salaryRefine, salaryRefineOpts);

export type CreateJobInput = z.infer<typeof CreateJobSchema>;
export type UpdateJobInput = z.infer<typeof UpdateJobSchema>;
