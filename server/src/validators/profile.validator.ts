import { z } from 'zod';
import { CandidateVisaStatus } from '../types/visa';

const ExperienceSchema = z.object({
  title:       z.string().min(1).max(120),
  company:     z.string().min(1).max(120),
  startDate:   z.coerce.date(),
  endDate:     z.coerce.date().optional(),
  current:     z.boolean(),
  description: z.string().max(1000).optional(),
});

const EducationSchema = z.object({
  institution:    z.string().min(1).max(200),
  degree:         z.string().min(1).max(100),
  field:          z.string().min(1).max(100),
  graduationYear: z.number().int().min(1950).max(2100),
});

export const UpsertProfileSchema = z.object({
  visaStatus: z.enum([
    CandidateVisaStatus.CITIZEN,
    CandidateVisaStatus.PERMANENT_RESIDENT,
    CandidateVisaStatus.WORK_VISA_OPEN,
    CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC,
    CandidateVisaStatus.STUDENT_VISA,
    CandidateVisaStatus.VISITOR_VISA,
  ]),
  visaExpiryDate: z.coerce
    .date()
    .refine((d) => d > new Date(), { message: 'visaExpiryDate must be a future date' })
    .optional(),
  skills:          z.array(z.string().max(50)).max(30).default([]),
  experienceYears: z.number().int().min(0),
  experience:      z.array(ExperienceSchema).default([]),
  education:       z.array(EducationSchema).default([]),
  headline:        z.string().max(200).optional(),
});

export type UpsertProfileInput = z.infer<typeof UpsertProfileSchema>;
