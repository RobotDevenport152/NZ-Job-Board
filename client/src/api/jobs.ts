import apiClient from './client';
import type { IJob } from '../types/job';

export interface SearchParams {
  keyword?: string;
  location?: string;
  visaFilter?: string;
  showAll?: boolean;
  experienceLevel?: string;
  remote?: boolean;
  salaryMin?: number;
  page?: number;
  limit?: number;
}

export interface SearchResponse {
  jobs: IJob[];
  total: number;
  page: number;
  totalPages: number;
  visaFilterApplied: boolean;
}

export type CreateJobInput = Omit<IJob, '_id' | 'employerId' | 'status' | 'createdAt' | 'updatedAt'>;

export const searchJobs = (params: SearchParams) =>
  apiClient.get<SearchResponse>('/jobs/search', { params });

export const getJob = (id: string) =>
  apiClient.get<IJob>(`/jobs/${id}`);

export const createJob = (data: Partial<CreateJobInput>) =>
  apiClient.post<IJob>('/jobs', data);

export const updateJob = (id: string, data: Partial<CreateJobInput>) =>
  apiClient.put<IJob>(`/jobs/${id}`, data);

export const deleteJob = (id: string) =>
  apiClient.delete<IJob>(`/jobs/${id}`);

export const getMyJobs = () =>
  apiClient.get<IJob[]>('/jobs/mine');
