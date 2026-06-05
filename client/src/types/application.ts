import type { IJob } from './job';

export interface IApplication {
  _id: string;
  jobId: string | IJob;
  candidateId: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected';
  eligibilityCheckPassed: boolean;
  coverNote?: string;
  appliedAt: string;
  updatedAt: string;
}
