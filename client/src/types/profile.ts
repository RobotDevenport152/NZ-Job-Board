import { CandidateVisaStatus } from './visa';

export interface IExperience {
  title: string;
  company: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}

export interface IEducation {
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
}

export interface ICandidateProfile {
  _id: string;
  userId: string;
  visaStatus: CandidateVisaStatus;
  visaExpiryDate?: string;
  skills: string[];
  experienceYears: number;
  experience: IExperience[];
  education: IEducation[];
  headline?: string;
  createdAt: string;
  updatedAt: string;
}
