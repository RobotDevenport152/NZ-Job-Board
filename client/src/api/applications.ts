import apiClient from './client';
import type { IApplication } from '../types/application';

export const applyToJob = (jobId: string, coverNote?: string) =>
  apiClient.post<IApplication>('/applications', { jobId, coverNote });

export const getMyApplications = () =>
  apiClient.get<IApplication[]>('/applications/mine');

export const getJobApplications = (jobId: string) =>
  apiClient.get<IApplication[]>(`/applications/job/${jobId}`);
