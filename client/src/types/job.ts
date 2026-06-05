import { VisaEligibility } from './visa';

export interface IJob {
  _id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  remote: boolean;
  skills: string[];
  experienceLevel: 'graduate' | 'junior' | 'mid' | 'senior';
  visaEligibility: VisaEligibility;
  employerId: string;
  status: 'active' | 'closed';
  createdAt: string;
  updatedAt: string;
}
